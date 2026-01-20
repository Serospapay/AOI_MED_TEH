from datetime import datetime
from typing import Optional, Dict, Any
from bson import ObjectId
from app.models.product import ProductCreate, ProductUpdate, ProductResponse


def product_to_dict(product: ProductCreate, **kwargs) -> Dict[str, Any]:
    """Convert ProductCreate to MongoDB document."""
    data = product.model_dump(exclude_none=True)
    
    # Convert HttpUrl to string for MongoDB
    if "image_url" in data and data["image_url"] is not None:
        data["image_url"] = str(data["image_url"])
    
    data.update(
        {
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            **kwargs,
        }
    )
    return data


def product_from_dict(doc: Dict[str, Any]) -> ProductResponse:
    """Convert MongoDB document to ProductResponse."""
    # Create a copy to avoid modifying the original
    data = dict(doc)
    
    # Convert _id ObjectId to string - keep as _id for Pydantic alias
    if "_id" in data:
        if isinstance(data["_id"], ObjectId):
            data["_id"] = str(data["_id"])
        elif not isinstance(data["_id"], str):
            data["_id"] = str(data["_id"])
    
    # Convert category_id ObjectId to string if present
    if "category_id" in data and data["category_id"]:
        if isinstance(data["category_id"], ObjectId):
            data["category_id"] = str(data["category_id"])
    
    # Ensure image_url is string
    if "image_url" in data and data["image_url"]:
        if not isinstance(data["image_url"], str):
            data["image_url"] = str(data["image_url"])
    
    # Create ProductResponse with _id (alias will map to id)
    return ProductResponse(**data)


def product_update_to_dict(product: ProductUpdate) -> Dict[str, Any]:
    """Convert ProductUpdate to MongoDB update dict."""
    data = product.model_dump(exclude_none=True)
    
    # Convert HttpUrl to string for MongoDB
    if "image_url" in data and data["image_url"] is not None:
        data["image_url"] = str(data["image_url"])
    
    if data:
        data["updated_at"] = datetime.utcnow()
    return data
