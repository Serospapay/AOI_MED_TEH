from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from bson import ObjectId
from enum import Enum


class OrderStatus(str, Enum):
    """Order status enum."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class OrderItem(BaseModel):
    """Order item model."""

    product_id: str
    product_name: str
    quantity: int = Field(..., ge=1)
    price: float = Field(..., gt=0)
    subtotal: float


class ShippingAddress(BaseModel):
    """Shipping address model."""

    full_name: str = Field(..., min_length=1)
    street: str = Field(..., min_length=1)
    city: str = Field(..., min_length=1)
    postal_code: str = Field(..., min_length=1)
    country: str = Field(..., min_length=1)
    phone: Optional[str] = None


class OrderBase(BaseModel):
    """Base order model."""

    user_id: str = Field(..., description="User ObjectId")
    items: List[OrderItem]
    shipping_address: ShippingAddress
    total: float = Field(..., gt=0)
    status: OrderStatus = Field(default=OrderStatus.PENDING)
    notes: Optional[str] = None


class OrderCreate(OrderBase):
    """Order creation model."""

    pass


class OrderUpdate(BaseModel):
    """Order update model."""

    status: Optional[OrderStatus] = None
    notes: Optional[str] = None


class OrderResponse(OrderBase):
    """Order response model."""

    id: str = Field(..., alias="_id")
    order_number: str
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class OrderListResponse(BaseModel):
    """Order list response with pagination."""

    items: List[OrderResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class OrderStatusUpdate(BaseModel):
    """Order status update model."""

    status: OrderStatus
