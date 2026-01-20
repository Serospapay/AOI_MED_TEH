from datetime import datetime
from typing import List, Optional
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger
from app.db.collections import Collections
from app.models.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.schemas.category import category_to_dict, category_from_dict, category_update_to_dict
from app.exceptions.custom import NotFoundError, ConflictError


class CategoryService:
    """Service for category operations."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db[Collections.CATEGORIES]

    async def create(self, category: CategoryCreate) -> CategoryResponse:
        """Create a new category."""
        try:
            # Check if slug already exists
            existing = await self.collection.find_one({"slug": category.slug})
            if existing:
                raise ConflictError(f"Category with slug '{category.slug}' already exists")

            # Validate parent if provided
            if category.parent_id:
                parent = await self.collection.find_one({"_id": ObjectId(category.parent_id)})
                if not parent:
                    raise NotFoundError("Parent category", category.parent_id)

            doc = category_to_dict(category)
            result = await self.collection.insert_one(doc)
            created = await self.collection.find_one({"_id": result.inserted_id})
            return category_from_dict(created)

        except Exception as e:
            logger.error(f"Error creating category: {e}")
            raise

    async def get_by_id(self, category_id: str) -> CategoryResponse:
        """Get category by ID."""
        if not ObjectId.is_valid(category_id):
            raise NotFoundError("Category", category_id)

        doc = await self.collection.find_one({"_id": ObjectId(category_id)})
        if not doc:
            raise NotFoundError("Category", category_id)

        return category_from_dict(doc)

    async def get_by_slug(self, slug: str) -> CategoryResponse:
        """Get category by slug."""
        doc = await self.collection.find_one({"slug": slug})
        if not doc:
            raise NotFoundError("Category", slug)

        return category_from_dict(doc)

    async def get_all(self, parent_id: Optional[str] = None, is_active: Optional[bool] = None) -> List[CategoryResponse]:
        """Get all categories with optional filters."""
        query = {}

        if parent_id:
            if ObjectId.is_valid(parent_id):
                query["parent_id"] = parent_id
            else:
                query["parent_id"] = None
        else:
            query["parent_id"] = None  # Only top-level by default

        if is_active is not None:
            query["is_active"] = is_active

        cursor = self.collection.find(query).sort("name", 1)
        docs = await cursor.to_list(length=None)

        return [category_from_dict(doc) for doc in docs]

    async def update(self, category_id: str, category: CategoryUpdate) -> CategoryResponse:
        """Update a category."""
        if not ObjectId.is_valid(category_id):
            raise NotFoundError("Category", category_id)

        # Check slug uniqueness if provided
        if category.slug:
            existing = await self.collection.find_one(
                {"slug": category.slug, "_id": {"$ne": ObjectId(category_id)}}
            )
            if existing:
                raise ConflictError(f"Category with slug '{category.slug}' already exists")

        # Validate parent if provided
        if category.parent_id:
            if category.parent_id == category_id:
                raise ConflictError("Category cannot be its own parent")
            parent = await self.collection.find_one({"_id": ObjectId(category.parent_id)})
            if not parent:
                raise NotFoundError("Parent category", category.parent_id)

        update_data = category_update_to_dict(category)
        if not update_data:
            return await self.get_by_id(category_id)

        result = await self.collection.update_one(
            {"_id": ObjectId(category_id)}, {"$set": update_data}
        )

        if result.matched_count == 0:
            raise NotFoundError("Category", category_id)

        return await self.get_by_id(category_id)

    async def delete(self, category_id: str) -> bool:
        """Delete a category (soft delete)."""
        if not ObjectId.is_valid(category_id):
            raise NotFoundError("Category", category_id)

        # Check if category has products
        product_count = await self.db[Collections.PRODUCTS].count_documents(
            {"category_id": category_id, "is_active": True}
        )
        if product_count > 0:
            raise ConflictError("Cannot delete category with active products")

        result = await self.collection.update_one(
            {"_id": ObjectId(category_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}},
        )

        if result.matched_count == 0:
            raise NotFoundError("Category", category_id)

        return True
