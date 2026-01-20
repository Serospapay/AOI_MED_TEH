from datetime import datetime
from typing import List
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger
from app.db.collections import Collections
from app.models.cart import CartBase, CartItemBase, CartResponse, CartUpdate
from app.models.product import ProductResponse
from app.schemas.cart import cart_to_dict, cart_from_dict, cart_update_to_dict
from app.services.product_service import ProductService
from app.exceptions.custom import NotFoundError


class CartService:
    """Service for cart operations."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db[Collections.CARTS]
        self.product_service = ProductService(db)

    async def get_or_create(self, user_id: str) -> CartResponse:
        """Get user's cart or create a new one."""
        if not ObjectId.is_valid(user_id):
            raise NotFoundError("User", user_id)

        doc = await self.collection.find_one({"user_id": ObjectId(user_id)})
        if doc:
            return await self._enrich_cart(doc)

        # Create new cart
        cart = CartBase(user_id=user_id, items=[])
        cart_doc = cart_to_dict(cart)
        result = await self.collection.insert_one(cart_doc)
        created = await self.collection.find_one({"_id": result.inserted_id})
        return await self._enrich_cart(created)

    async def add_item(self, user_id: str, item: CartItemBase) -> CartResponse:
        """Add item to cart."""
        cart = await self.get_or_create(user_id)

        # Validate product
        product = await self.product_service.get_by_id(item.product_id)
        if not product.is_active:
            raise NotFoundError("Product", item.product_id)

        # Check stock
        if product.stock < item.quantity:
            raise ValueError(f"Insufficient stock. Available: {product.stock}")

        # Update or add item
        cart_doc = await self.collection.find_one({"_id": ObjectId(cart.id)})
        items = cart_doc.get("items", [])

        # Check if item already exists
        item_found = False
        for existing_item in items:
            if str(existing_item["product_id"]) == item.product_id:
                existing_item["quantity"] += item.quantity
                item_found = True
                break

        if not item_found:
            items.append({"product_id": ObjectId(item.product_id), "quantity": item.quantity})

        await self.collection.update_one(
            {"_id": ObjectId(cart.id)},
            {"$set": {"items": items, "updated_at": datetime.utcnow()}},
        )

        return await self.get_or_create(user_id)

    async def update_items(self, user_id: str, items: List[CartItemBase]) -> CartResponse:
        """Update cart items."""
        cart = await self.get_or_create(user_id)

        # Validate all products
        product_ids = [item.product_id for item in items]
        for product_id in product_ids:
            product = await self.product_service.get_by_id(product_id)
            if not product.is_active:
                raise NotFoundError("Product", product_id)

        # Check stock for all items
        for item in items:
            product = await self.product_service.get_by_id(item.product_id)
            if product.stock < item.quantity:
                raise ValueError(f"Insufficient stock for {product.name}. Available: {product.stock}")

        update_data = cart_update_to_dict(items)
        await self.collection.update_one(
            {"_id": ObjectId(cart.id)},
            {"$set": update_data},
        )

        return await self.get_or_create(user_id)

    async def remove_item(self, user_id: str, product_id: str) -> CartResponse:
        """Remove item from cart."""
        cart = await self.get_or_create(user_id)
        cart_doc = await self.collection.find_one({"_id": ObjectId(cart.id)})
        items = cart_doc.get("items", [])

        items = [item for item in items if str(item["product_id"]) != product_id]

        await self.collection.update_one(
            {"_id": ObjectId(cart.id)},
            {"$set": {"items": items, "updated_at": datetime.utcnow()}},
        )

        return await self.get_or_create(user_id)

    async def clear(self, user_id: str) -> CartResponse:
        """Clear cart."""
        cart = await self.get_or_create(user_id)
        await self.collection.update_one(
            {"_id": ObjectId(cart.id)},
            {"$set": {"items": [], "updated_at": datetime.utcnow()}},
        )
        return await self.get_or_create(user_id)

    async def _enrich_cart(self, cart_doc: dict) -> CartResponse:
        """Enrich cart with product details."""
        product_ids = [str(item["product_id"]) for item in cart_doc.get("items", [])]
        products = []

        for product_id in product_ids:
            try:
                product = await self.product_service.get_by_id(product_id)
                products.append(product)
            except NotFoundError:
                logger.warning(f"Product {product_id} not found, removing from cart")
                # Remove invalid product from cart
                cart_doc["items"] = [
                    item for item in cart_doc.get("items", [])
                    if str(item["product_id"]) != product_id
                ]
                await self.collection.update_one(
                    {"_id": cart_doc["_id"]},
                    {"$set": {"items": cart_doc["items"], "updated_at": datetime.utcnow()}},
                )

        return cart_from_dict(cart_doc, products)
