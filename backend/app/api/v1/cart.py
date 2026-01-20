from fastapi import APIRouter, Depends
from app.api.deps import get_db, get_current_user_id
from app.services.cart_service import CartService
from app.models.cart import CartItemBase, CartResponse, CartUpdate
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/cart", tags=["cart"])


@router.get("", response_model=CartResponse)
async def get_cart(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Get user's cart."""
    service = CartService(db)
    return await service.get_or_create(user_id)


@router.post("/items", response_model=CartResponse)
async def add_cart_item(
    item: CartItemBase,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Add item to cart."""
    service = CartService(db)
    return await service.add_item(user_id, item)


@router.put("", response_model=CartResponse)
async def update_cart(
    cart: CartUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Update cart items."""
    service = CartService(db)
    return await service.update_items(user_id, cart.items)


@router.delete("/items/{product_id}", response_model=CartResponse)
async def remove_cart_item(
    product_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Remove item from cart."""
    service = CartService(db)
    return await service.remove_item(user_id, product_id)


@router.delete("", response_model=CartResponse)
async def clear_cart(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Clear cart."""
    service = CartService(db)
    return await service.clear(user_id)
