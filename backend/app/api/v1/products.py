from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.api.deps import get_db
from app.services.product_service import ProductService
from app.models.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
)
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/products", tags=["products"])


@router.post("", response_model=ProductResponse, status_code=201)
async def create_product(
    product: ProductCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Create a new product."""
    service = ProductService(db)
    return await service.create(product)


@router.get("", response_model=ProductListResponse, response_model_by_alias=False)
async def get_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    is_active: Optional[bool] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get all products with filters and pagination."""
    service = ProductService(db)
    skip = (page - 1) * page_size
    return await service.get_all(
        skip=skip,
        limit=page_size,
        category_id=category_id,
        search=search,
        min_price=min_price,
        max_price=max_price,
        is_active=is_active,
    )


@router.get("/{product_id}", response_model=ProductResponse, response_model_by_alias=False)
async def get_product(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get product by ID."""
    service = ProductService(db)
    return await service.get_by_id(product_id)


@router.patch("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    product: ProductUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update a product."""
    service = ProductService(db)
    return await service.update(product_id, product)


@router.delete("/{product_id}", status_code=204)
async def delete_product(
    product_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Delete a product (soft delete)."""
    service = ProductService(db)
    await service.delete(product_id)
    return None
