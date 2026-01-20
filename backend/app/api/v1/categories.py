from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from app.api.deps import get_db
from app.services.category_service import CategoryService
from app.models.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
)
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/categories", tags=["categories"])


@router.post("", response_model=CategoryResponse, status_code=201)
async def create_category(
    category: CategoryCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Create a new category."""
    service = CategoryService(db)
    return await service.create(category)


@router.get("", response_model=List[CategoryResponse], response_model_by_alias=False)
async def get_categories(
    parent_id: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get all categories with optional filters."""
    service = CategoryService(db)
    return await service.get_all(parent_id=parent_id, is_active=is_active)


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get category by ID."""
    service = CategoryService(db)
    return await service.get_by_id(category_id)


@router.get("/slug/{slug}", response_model=CategoryResponse)
async def get_category_by_slug(
    slug: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get category by slug."""
    service = CategoryService(db)
    return await service.get_by_slug(slug)


@router.patch("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    category: CategoryUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update a category."""
    service = CategoryService(db)
    return await service.update(category_id, category)


@router.delete("/{category_id}", status_code=204)
async def delete_category(
    category_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Delete a category (soft delete)."""
    service = CategoryService(db)
    await service.delete(category_id)
    return None
