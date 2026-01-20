from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from bson import ObjectId


class CategoryBase(BaseModel):
    """Base category model."""

    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=100, pattern="^[a-z0-9-]+$")
    description: Optional[str] = None
    image_url: Optional[str] = None
    parent_id: Optional[str] = Field(None, description="Parent category ObjectId")
    is_active: bool = Field(default=True)


class CategoryCreate(CategoryBase):
    """Category creation model."""

    pass


class CategoryUpdate(BaseModel):
    """Category update model."""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    slug: Optional[str] = Field(None, min_length=1, max_length=100, pattern="^[a-z0-9-]+$")
    description: Optional[str] = None
    image_url: Optional[str] = None
    parent_id: Optional[str] = None
    is_active: Optional[bool] = None


class CategoryResponse(CategoryBase):
    """Category response model."""

    id: str = Field(..., alias="_id")
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}


class CategoryWithProducts(CategoryResponse):
    """Category with nested products."""

    products: List["ProductResponse"] = []
