from datetime import datetime
from typing import Optional, Dict, Any
from bson import ObjectId
from app.models.category import CategoryCreate, CategoryUpdate, CategoryResponse


def category_to_dict(category: CategoryCreate, **kwargs) -> Dict[str, Any]:
    """Convert CategoryCreate to MongoDB document."""
    data = category.model_dump(exclude_none=True)
    data.update(
        {
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            **kwargs,
        }
    )
    return data


def category_from_dict(doc: Dict[str, Any]) -> CategoryResponse:
    """Convert MongoDB document to CategoryResponse."""
    doc["_id"] = str(doc["_id"])
    return CategoryResponse(**doc)


def category_update_to_dict(category: CategoryUpdate) -> Dict[str, Any]:
    """Convert CategoryUpdate to MongoDB update dict."""
    data = category.model_dump(exclude_none=True)
    if data:
        data["updated_at"] = datetime.utcnow()
    return data
