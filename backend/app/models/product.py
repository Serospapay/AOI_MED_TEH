from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, HttpUrl, field_serializer
from bson import ObjectId


class PyObjectId(ObjectId):
    """Custom ObjectId for Pydantic."""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")


class ProductBase(BaseModel):
    """Base product model."""

    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    price: float = Field(..., gt=0)
    category_id: str = Field(..., description="Category ObjectId")
    image_url: Optional[HttpUrl] = None
    stock: int = Field(default=0, ge=0)
    sku: Optional[str] = Field(None, max_length=100)
    brand: Optional[str] = Field(None, max_length=100)
    specifications: Optional[dict] = None
    is_active: bool = Field(default=True)


class ProductCreate(ProductBase):
    """Product creation model."""

    pass


class ProductUpdate(BaseModel):
    """Product update model."""

    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    price: Optional[float] = Field(None, gt=0)
    category_id: Optional[str] = None
    image_url: Optional[HttpUrl] = None
    stock: Optional[int] = Field(None, ge=0)
    sku: Optional[str] = Field(None, max_length=100)
    brand: Optional[str] = Field(None, max_length=100)
    specifications: Optional[dict] = None
    is_active: Optional[bool] = None


class ProductResponse(ProductBase):
    """Product response model."""

    id: str = Field(..., alias="_id")
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}
        from_attributes = True
    
    def model_dump(self, **kwargs):
        """Override to ensure id is always in the output."""
        data = super().model_dump(by_alias=False, **kwargs)
        # Ensure id is present
        if "_id" in data:
            data["id"] = data.pop("_id")
        return data


class ProductListResponse(BaseModel):
    """Product list response with pagination."""

    items: List[ProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
