from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from bson import ObjectId


class CartItemBase(BaseModel):
    """Base cart item model."""

    product_id: str = Field(..., description="Product ObjectId")
    quantity: int = Field(..., ge=1)


class CartItem(CartItemBase):
    """Cart item with product details."""

    product_name: str
    product_price: float
    product_image: Optional[str] = None
    subtotal: float


class CartBase(BaseModel):
    """Base cart model."""

    user_id: str = Field(..., description="User ObjectId")
    items: List[CartItemBase] = Field(default_factory=list)


class CartResponse(BaseModel):
    """Cart response model."""

    id: str = Field(..., alias="_id")
    user_id: str
    items: List[CartItem]
    total: float
    item_count: int
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class CartUpdate(BaseModel):
    """Cart update model."""

    items: List[CartItemBase]
