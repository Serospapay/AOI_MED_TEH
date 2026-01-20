from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from app.api.deps import get_db, get_admin_user
from app.models.user import UserResponse
from app.models.product import ProductCreate, ProductUpdate, ProductResponse
from app.models.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.models.order import OrderResponse, OrderStatusUpdate
from app.models.analytics import AnalyticsOverview
from app.services.product_service import ProductService
from app.services.category_service import CategoryService
from app.services.order_service import OrderService
from app.services.analytics_service import AnalyticsService
from app.exceptions.custom import NotFoundError
from app.db.collections import Collections
from app.schemas.category import category_from_dict
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId

router = APIRouter(prefix="/admin", tags=["admin"])

# ========== PRODUCTS ==========

@router.get("/products", response_model=List[ProductResponse], response_model_by_alias=False)
async def get_all_products(
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get all products (admin only)."""
    service = ProductService(db)
    # Get all products without pagination for admin
    result = await service.get_all(skip=0, limit=1000)
    return result.items

@router.post("/products", response_model=ProductResponse, status_code=201, response_model_by_alias=False)
async def create_product(
    product: ProductCreate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Create a new product (admin only)."""
    service = ProductService(db)
    return await service.create(product)


@router.get("/products/{product_id}", response_model=ProductResponse, response_model_by_alias=False)
async def get_product(
    product_id: str,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get a product by ID (admin only)."""
    service = ProductService(db)
    try:
        return await service.get_by_id(product_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Product not found")


@router.put("/products/{product_id}", response_model=ProductResponse, response_model_by_alias=False)
async def update_product(
    product_id: str,
    product: ProductUpdate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update a product (admin only)."""
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=404, detail="Product not found")
    
    service = ProductService(db)
    try:
        result = await service.update(product_id, product)
        return result
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Product not found")


@router.delete("/products/{product_id}", status_code=204)
async def delete_product(
    product_id: str,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Delete a product (admin only)."""
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=404, detail="Product not found")
    
    service = ProductService(db)
    try:
        await service.delete(product_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Product not found")


# ========== CATEGORIES ==========

@router.get("/categories", response_model=List[CategoryResponse], response_model_by_alias=False)
async def get_all_categories(
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get all categories (admin only)."""
    # Get all categories without filters for admin
    collection = db[Collections.CATEGORIES]
    cursor = collection.find({}).sort("name", 1)
    docs = await cursor.to_list(length=None)
    return [category_from_dict(doc) for doc in docs]

@router.post("/categories", response_model=CategoryResponse, status_code=201, response_model_by_alias=False)
async def create_category(
    category: CategoryCreate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Create a new category (admin only)."""
    service = CategoryService(db)
    return await service.create(category)


@router.put("/categories/{category_id}", response_model=CategoryResponse, response_model_by_alias=False)
async def update_category(
    category_id: str,
    category: CategoryUpdate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update a category (admin only)."""
    if not ObjectId.is_valid(category_id):
        raise HTTPException(status_code=404, detail="Category not found")
    
    service = CategoryService(db)
    try:
        result = await service.update(category_id, category)
        return result
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Category not found")


@router.delete("/categories/{category_id}", status_code=204)
async def delete_category(
    category_id: str,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Delete a category (admin only)."""
    if not ObjectId.is_valid(category_id):
        raise HTTPException(status_code=404, detail="Category not found")
    
    service = CategoryService(db)
    try:
        await service.delete(category_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Category not found")


# ========== ORDERS ==========

@router.get("/orders", response_model=List[OrderResponse], response_model_by_alias=False)
async def get_all_orders(
    status: Optional[str] = None,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get all orders (admin only)."""
    service = OrderService(db)
    return await service.get_all_orders(status)


@router.get("/orders/{order_id}", response_model=OrderResponse, response_model_by_alias=False)
async def get_order(
    order_id: str,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get order by ID (admin only)."""
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=404, detail="Order not found")
    
    service = OrderService(db)
    order = await service.get_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.patch("/orders/{order_id}/status", response_model=OrderResponse, response_model_by_alias=False)
async def update_order_status(
    order_id: str,
    status_update: OrderStatusUpdate,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update order status (admin only)."""
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=404, detail="Order not found")
    
    service = OrderService(db)
    order = await service.update_order_status(order_id, status_update.status)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


# ========== ANALYTICS ==========


@router.get(
    "/analytics/overview",
    response_model=AnalyticsOverview,
    response_model_by_alias=False,
)
async def get_analytics_overview(
    days: int = 30,
    current_user: UserResponse = Depends(get_admin_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Зведена аналітика для адмін-дешборду.

    Повертає:
    - загальний оборот, кількість замовлень, середній чек, кількість унікальних клієнтів
    - продажі по днях
    - розподіл статусів
    - топ категорії та товари
    - RFM-сегменти клієнтів
    """
    if days < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="days must be >= 1"
        )

    service = AnalyticsService(db)
    return await service.get_overview(period_days=days)

