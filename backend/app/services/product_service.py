from datetime import datetime
from typing import List, Optional, Dict, Any
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger
from app.db.collections import Collections
from app.models.product import ProductCreate, ProductUpdate, ProductResponse, ProductListResponse
from app.schemas.product import product_to_dict, product_from_dict, product_update_to_dict
from app.exceptions.custom import NotFoundError


class ProductService:
    """Service for product operations."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db[Collections.PRODUCTS]

    async def create(self, product: ProductCreate) -> ProductResponse:
        """Create a new product."""
        try:
            # Validate category exists
            category = await self.db[Collections.CATEGORIES].find_one(
                {"_id": ObjectId(product.category_id)}
            )
            if not category:
                raise NotFoundError("Category", product.category_id)

            doc = product_to_dict(product)
            result = await self.collection.insert_one(doc)
            created = await self.collection.find_one({"_id": result.inserted_id})
            return product_from_dict(created)

        except Exception as e:
            logger.error(f"Error creating product: {e}")
            raise

    async def get_by_id(self, product_id: str) -> ProductResponse:
        """Get product by ID."""
        if not ObjectId.is_valid(product_id):
            raise NotFoundError("Product", product_id)

        doc = await self.collection.find_one({"_id": ObjectId(product_id)})
        if not doc:
            raise NotFoundError("Product", product_id)

        return product_from_dict(doc)

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 20,
        category_id: Optional[str] = None,
        search: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        is_active: Optional[bool] = None,
    ) -> ProductListResponse:
        """Get all products with filters and pagination."""
        query: Dict[str, Any] = {}

        if category_id:
            if ObjectId.is_valid(category_id):
                query["category_id"] = category_id
            else:
                raise NotFoundError("Category", category_id)

        if search:
            query["$text"] = {"$search": search}

        if min_price is not None or max_price is not None:
            query["price"] = {}
            if min_price is not None:
                query["price"]["$gte"] = min_price
            if max_price is not None:
                query["price"]["$lte"] = max_price

        if is_active is not None:
            query["is_active"] = is_active

        cursor = self.collection.find(query).skip(skip).limit(limit).sort("created_at", -1)
        docs = await cursor.to_list(length=limit)
        total = await self.collection.count_documents(query)

        items = [product_from_dict(doc) for doc in docs]
        total_pages = (total + limit - 1) // limit if limit > 0 else 0

        return ProductListResponse(
            items=items,
            total=total,
            page=(skip // limit) + 1 if limit > 0 else 1,
            page_size=limit,
            total_pages=total_pages,
        )

    async def update(self, product_id: str, product: ProductUpdate) -> ProductResponse:
        """Update a product."""
        if not ObjectId.is_valid(product_id):
            raise NotFoundError("Product", product_id)

        # Validate category if provided
        if product.category_id:
            category = await self.db[Collections.CATEGORIES].find_one(
                {"_id": ObjectId(product.category_id)}
            )
            if not category:
                raise NotFoundError("Category", product.category_id)

        update_data = product_update_to_dict(product)
        if not update_data:
            return await self.get_by_id(product_id)

        result = await self.collection.update_one(
            {"_id": ObjectId(product_id)}, {"$set": update_data}
        )

        if result.matched_count == 0:
            raise NotFoundError("Product", product_id)

        return await self.get_by_id(product_id)

    async def delete(self, product_id: str) -> bool:
        """Delete a product (soft delete by setting is_active=False)."""
        if not ObjectId.is_valid(product_id):
            raise NotFoundError("Product", product_id)

        result = await self.collection.update_one(
            {"_id": ObjectId(product_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}},
        )

        if result.matched_count == 0:
            raise NotFoundError("Product", product_id)

        return True
