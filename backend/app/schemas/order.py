from datetime import datetime
from typing import Dict, Any
from bson import ObjectId
from app.models.order import OrderCreate, OrderUpdate, OrderResponse, OrderStatus
import random
import string


def generate_order_number() -> str:
    """Generate unique order number."""
    timestamp = datetime.utcnow().strftime("%Y%m%d")
    random_part = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"MTF-{timestamp}-{random_part}"


def order_to_dict(order: OrderCreate, **kwargs) -> Dict[str, Any]:
    """Convert OrderCreate to MongoDB document."""
    data = order.model_dump(exclude_none=True)
    data["user_id"] = ObjectId(data["user_id"])
    data["order_number"] = generate_order_number()
    data.update(
        {
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            **kwargs,
        }
    )
    return data


def order_from_dict(doc: Dict[str, Any]) -> OrderResponse:
    """Convert MongoDB document to OrderResponse."""
    doc["_id"] = str(doc["_id"])
    doc["user_id"] = str(doc["user_id"])
    return OrderResponse(**doc)


def order_update_to_dict(order: OrderUpdate) -> Dict[str, Any]:
    """Convert OrderUpdate to MongoDB update dict."""
    data = order.model_dump(exclude_none=True)
    if data:
        data["updated_at"] = datetime.utcnow()
    return data
