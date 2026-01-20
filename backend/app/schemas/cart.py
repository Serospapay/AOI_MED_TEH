from datetime import datetime
from typing import Dict, Any, List
from bson import ObjectId
from app.models.cart import CartBase, CartItemBase, CartResponse, CartItem
from app.models.product import ProductResponse


def cart_to_dict(cart: CartBase, **kwargs) -> Dict[str, Any]:
    """Convert CartBase to MongoDB document."""
    data = {
        "user_id": ObjectId(cart.user_id),
        "items": [{"product_id": ObjectId(item.product_id), "quantity": item.quantity} for item in cart.items],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        **kwargs,
    }
    return data


def cart_from_dict(doc: Dict[str, Any], products: List[ProductResponse] = None) -> CartResponse:
    """Convert MongoDB document to CartResponse."""
    doc["_id"] = str(doc["_id"])
    doc["user_id"] = str(doc["user_id"])

    # Convert items with product details
    items = []
    total = 0.0
    item_count = 0

    if products:
        product_map = {p.id: p for p in products}
        for item in doc.get("items", []):
            product_id = str(item["product_id"])
            if product_id in product_map:
                product = product_map[product_id]
                quantity = item["quantity"]
                subtotal = product.price * quantity
                items.append(
                    CartItem(
                        product_id=product_id,
                        quantity=quantity,
                        product_name=product.name,
                        product_price=product.price,
                        product_image=str(product.image_url) if product.image_url else None,
                        subtotal=subtotal,
                    )
                )
                total += subtotal
                item_count += quantity

    doc["items"] = items
    doc["total"] = total
    doc["item_count"] = item_count

    return CartResponse(**doc)


def cart_update_to_dict(items: List[CartItemBase]) -> Dict[str, Any]:
    """Convert cart items to MongoDB update dict."""
    return {
        "items": [{"product_id": ObjectId(item.product_id), "quantity": item.quantity} for item in items],
        "updated_at": datetime.utcnow(),
    }
