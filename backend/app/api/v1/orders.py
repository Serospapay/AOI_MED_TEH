from typing import Optional
from fastapi import APIRouter, Depends, Query
from app.api.deps import get_db, get_current_user_id
from app.services.order_service import OrderService
from app.models.order import OrderResponse, OrderListResponse, OrderStatus, ShippingAddress
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderResponse, status_code=201)
async def create_order(
    shipping_address: ShippingAddress,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Create order from user's cart."""
    service = OrderService(db)
    return await service.create_from_cart(user_id, shipping_address.model_dump())


@router.get("", response_model=OrderListResponse)
async def get_my_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get current user's orders."""
    service = OrderService(db)
    skip = (page - 1) * page_size
    return await service.get_by_user(user_id, skip=skip, limit=page_size)


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get order by ID (user can only see their own orders)."""
    service = OrderService(db)
    order = await service.get_by_id(order_id)
    if order.user_id != user_id:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order",
        )
    return order
