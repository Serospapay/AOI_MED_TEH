from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger
from app.db.collections import Collections
from app.models.order import OrderCreate, OrderUpdate, OrderResponse, OrderListResponse, OrderStatus, OrderStatusUpdate
from app.schemas.order import order_to_dict, order_from_dict, order_update_to_dict
from app.services.cart_service import CartService
from app.exceptions.custom import NotFoundError


class OrderService:
    """Service for order operations."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db[Collections.ORDERS]
        self.cart_service = CartService(db)

    async def create_from_cart(self, user_id: str, shipping_address: dict) -> OrderResponse:
        """Create order from user's cart."""
        # Get cart
        cart = await self.cart_service.get_or_create(user_id)

        if not cart.items:
            raise ValueError("Cart is empty")

        # Create order items from cart
        order_items = []
        total = 0.0

        for item in cart.items:
            order_items.append(
                {
                    "product_id": item.product_id,
                    "product_name": item.product_name,
                    "quantity": item.quantity,
                    "price": item.product_price,
                    "subtotal": item.subtotal,
                }
            )
            total += item.subtotal

        # Create order
        order_data = OrderCreate(
            user_id=user_id,
            items=order_items,
            shipping_address=shipping_address,
            total=total,
            status=OrderStatus.PENDING,
        )

        doc = order_to_dict(order_data)
        result = await self.collection.insert_one(doc)
        created = await self.collection.find_one({"_id": result.inserted_id})

        # Clear cart after order creation
        await self.cart_service.clear(user_id)

        return order_from_dict(created)

    async def get_by_id(self, order_id: str) -> OrderResponse:
        """Get order by ID."""
        if not ObjectId.is_valid(order_id):
            raise NotFoundError("Order", order_id)

        doc = await self.collection.find_one({"_id": ObjectId(order_id)})
        if not doc:
            raise NotFoundError("Order", order_id)

        return order_from_dict(doc)

    async def get_by_user(
        self, user_id: str, skip: int = 0, limit: int = 20
    ) -> OrderListResponse:
        """Get user's orders."""
        if not ObjectId.is_valid(user_id):
            raise NotFoundError("User", user_id)

        query = {"user_id": ObjectId(user_id)}
        cursor = self.collection.find(query).skip(skip).limit(limit).sort("created_at", -1)
        docs = await cursor.to_list(length=limit)
        total = await self.collection.count_documents(query)

        items = [order_from_dict(doc) for doc in docs]
        total_pages = (total + limit - 1) // limit if limit > 0 else 0

        return OrderListResponse(
            items=items,
            total=total,
            page=(skip // limit) + 1 if limit > 0 else 1,
            page_size=limit,
            total_pages=total_pages,
        )

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 20,
        status: Optional[OrderStatus] = None,
    ) -> OrderListResponse:
        """Get all orders with optional status filter (internal helper)."""
        query = {}
        if status:
            # In DB status зберігається як рядок
            query["status"] = status.value

        cursor = self.collection.find(query).skip(skip).limit(limit).sort("created_at", -1)
        docs = await cursor.to_list(length=limit)
        total = await self.collection.count_documents(query)

        items = [order_from_dict(doc) for doc in docs]
        total_pages = (total + limit - 1) // limit if limit > 0 else 0

        return OrderListResponse(
            items=items,
            total=total,
            page=(skip // limit) + 1 if limit > 0 else 1,
            page_size=limit,
            total_pages=total_pages,
        )

    async def get_all_orders(
        self,
        status: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[OrderResponse]:
        """
        Public метод для адмін-панелі:
        повертає список замовлень (без обгортки пагінації).
        """
        status_enum: Optional[OrderStatus] = None
        if status:
            try:
                status_enum = OrderStatus(status)
            except ValueError:
                logger.warning(f"Unknown order status filter received: {status}")

        result = await self.get_all(skip=skip, limit=limit, status=status_enum)
        return result.items

    async def get_order_by_id(self, order_id: str) -> Optional[OrderResponse]:
        """Public метод для отримання замовлення по id для адміна."""
        try:
            return await self.get_by_id(order_id)
        except NotFoundError:
            return None

    async def update_order_status(self, order_id: str, status: OrderStatus) -> Optional[OrderResponse]:
        """Окремий метод для оновлення лише статусу замовлення (адмін)."""
        order_update = OrderUpdate(status=status)
        try:
            return await self.update(order_id, order_update)
        except NotFoundError:
            return None

    async def update(self, order_id: str, order: OrderUpdate) -> OrderResponse:
        """Update order status."""
        if not ObjectId.is_valid(order_id):
            raise NotFoundError("Order", order_id)

        update_data = order_update_to_dict(order)
        if not update_data:
            return await self.get_by_id(order_id)

        result = await self.collection.update_one(
            {"_id": ObjectId(order_id)}, {"$set": update_data}
        )

        if result.matched_count == 0:
            raise NotFoundError("Order", order_id)

        return await self.get_by_id(order_id)
