from datetime import datetime
from typing import Optional, Dict, Any
from bson import ObjectId
from app.models.user import UserCreate, UserUpdate, UserResponse
from app.core.security import get_password_hash


def user_to_dict(user: UserCreate, **kwargs) -> Dict[str, Any]:
    """Convert UserCreate to MongoDB document."""
    data = user.model_dump(exclude={"password"})
    data["hashed_password"] = get_password_hash(user.password)
    data.update(
        {
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            **kwargs,
        }
    )
    return data


def user_from_dict(doc: Dict[str, Any]) -> UserResponse:
    """Convert MongoDB document to UserResponse."""
    doc["_id"] = str(doc["_id"])
    # Remove password from response
    doc.pop("hashed_password", None)
    doc.pop("password", None)
    return UserResponse(**doc)


def user_update_to_dict(user: UserUpdate) -> Dict[str, Any]:
    """Convert UserUpdate to MongoDB update dict."""
    data = user.model_dump(exclude_none=True)
    if data:
        data["updated_at"] = datetime.utcnow()
    return data
