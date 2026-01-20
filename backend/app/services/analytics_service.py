from collections import defaultdict
from datetime import datetime, timedelta
from typing import List

from bson import ObjectId
from loguru import logger
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.db.collections import Collections
from app.models.analytics import (
    AnalyticsOverview,
    CategorySalesItem,
    ProductSalesItem,
    RfmCustomer,
    SalesPoint,
    StatusDistributionItem,
)


class AnalyticsService:
    """Сервіс для аналітики продажів та поведінки користувачів."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.orders = db[Collections.ORDERS]
        self.products = db[Collections.PRODUCTS]
        self.categories = db[Collections.CATEGORIES]
        self.users = db[Collections.USERS]

    async def get_overview(self, period_days: int = 30) -> AnalyticsOverview:
        """Повертає зведену аналітику за останні `period_days` днів."""

        now = datetime.utcnow()
        from_date = now - timedelta(days=period_days)

        # --- 1. Отримуємо всі замовлення за період ---
        orders_cursor = self.orders.find({"created_at": {"$gte": from_date}})
        orders: List[dict] = await orders_cursor.to_list(length=None)

        total_revenue = 0.0
        total_orders = len(orders)
        sales_by_day_map: dict[str, dict[str, float | int]] = {}
        status_counts: defaultdict[str, int] = defaultdict(int)
        customer_stats: dict[str, dict] = {}

        for order in orders:
            total_revenue += float(order.get("total", 0) or 0)

            # Sales by day (по даті без часу)
            created_at: datetime = order.get("created_at", now)
            day_key = created_at.strftime("%Y-%m-%d")
            if day_key not in sales_by_day_map:
                sales_by_day_map[day_key] = {
                    "date": datetime(created_at.year, created_at.month, created_at.day),
                    "total_revenue": 0.0,
                    "orders_count": 0,
                }
            sales_by_day_map[day_key]["total_revenue"] += float(order.get("total", 0) or 0)
            sales_by_day_map[day_key]["orders_count"] += 1

            # Status distribution
            status = order.get("status", "unknown")
            status_counts[str(status)] += 1

            # Customer stats for RFM
            user_id = str(order.get("user_id"))
            if not user_id:
                continue

            stats = customer_stats.setdefault(
                user_id,
                {
                    "total_orders": 0,
                    "total_revenue": 0.0,
                    "last_order_date": datetime.min,
                },
            )
            stats["total_orders"] += 1
            stats["total_revenue"] += float(order.get("total", 0) or 0)
            if created_at > stats["last_order_date"]:
                stats["last_order_date"] = created_at

        average_order_value = total_revenue / total_orders if total_orders > 0 else 0.0

        sales_by_day = [
            SalesPoint(
                date=value["date"],  # type: ignore[arg-type]
                total_revenue=value["total_revenue"],  # type: ignore[arg-type]
                orders_count=value["orders_count"],  # type: ignore[arg-type]
            )
            for value in sorted(sales_by_day_map.values(), key=lambda v: v["date"])
        ]

        status_distribution = [
            StatusDistributionItem(status=status, count=count)
            for status, count in status_counts.items()
        ]

        # --- 2. Продажі по категоріях та товарах (на основі items у замовленнях) ---
        category_sales: defaultdict[str, dict] = defaultdict(
            lambda: {"total_revenue": 0.0, "orders_count": 0}
        )
        product_sales: defaultdict[str, dict] = defaultdict(
            lambda: {"total_revenue": 0.0, "orders_count": 0, "total_quantity": 0}
        )

        product_to_category: dict[str, str] = {}

        for order in orders:
            seen_products_in_order: set[str] = set()
            for item in order.get("items", []):
                product_id = str(item.get("product_id"))
                subtotal = float(item.get("subtotal", 0) or 0)
                quantity = int(item.get("quantity", 0) or 0)

                if not product_id:
                    continue

                p_stats = product_sales[product_id]
                p_stats["total_revenue"] += subtotal
                p_stats["total_quantity"] += quantity
                if product_id not in seen_products_in_order:
                    p_stats["orders_count"] += 1
                    seen_products_in_order.add(product_id)

        if product_sales:
            # Завантажуємо потрібні продукти з БД
            product_ids = [ObjectId(pid) for pid in product_sales.keys() if ObjectId.is_valid(pid)]
            prod_cursor = self.products.find({"_id": {"$in": product_ids}})
            products = await prod_cursor.to_list(length=None)
            for prod in products:
                pid = str(prod["_id"])
                product_to_category[pid] = str(prod.get("category_id"))

            # Завантажуємо категорії
            category_ids = [
                ObjectId(cid)
                for cid in set(product_to_category.values())
                if ObjectId.is_valid(cid)
            ]
            cat_cursor = self.categories.find({"_id": {"$in": category_ids}})
            categories = await cat_cursor.to_list(length=None)
            category_names = {str(cat["_id"]): cat.get("name", "") for cat in categories}

            # Агрегація по категоріях
            for product_id, stats in product_sales.items():
                category_id = product_to_category.get(product_id)
                if not category_id:
                    continue
                c_stats = category_sales[category_id]
                c_stats["total_revenue"] += stats["total_revenue"]
                c_stats["orders_count"] += stats["orders_count"]

            top_products = [
                ProductSalesItem(
                    product_id=pid,
                    product_name=next(
                        (p["name"] for p in products if str(p["_id"]) == pid), "Невідомий товар"
                    ),
                    total_revenue=stats["total_revenue"],
                    orders_count=stats["orders_count"],
                    total_quantity=stats["total_quantity"],
                )
                for pid, stats in product_sales.items()
            ]
            top_products.sort(key=lambda p: p.total_revenue, reverse=True)
            top_products = top_products[:10]

            top_categories = [
                CategorySalesItem(
                    category_id=cid,
                    category_name=category_names.get(cid, "Невідома категорія"),
                    total_revenue=stats["total_revenue"],
                    orders_count=stats["orders_count"],
                )
                for cid, stats in category_sales.items()
            ]
            top_categories.sort(key=lambda c: c.total_revenue, reverse=True)
        else:
            top_products = []
            top_categories = []

        # --- 3. RFM-аналіз по користувачах ---
        unique_customer_ids = list(customer_stats.keys())
        unique_customers = len(unique_customer_ids)

        users_map = {}
        if unique_customer_ids:
            user_object_ids = [
                ObjectId(uid) for uid in unique_customer_ids if ObjectId.is_valid(uid)
            ]
            user_cursor = self.users.find({"_id": {"$in": user_object_ids}})
            users = await user_cursor.to_list(length=None)
            users_map = {str(u["_id"]): u for u in users}

        rfm_customers: List[RfmCustomer] = []
        for user_id, stats in customer_stats.items():
            user_doc = users_map.get(user_id)
            if not user_doc:
                continue

            last_order_date: datetime = stats["last_order_date"]
            recency_days = max((now - last_order_date).days, 0)
            total_orders = stats["total_orders"]
            monetary = stats["total_revenue"]

            # Прості пороги для RFM (для демо та пояснення в роботі)
            recency_score = 3 if recency_days <= 30 else 2 if recency_days <= 90 else 1
            frequency_score = 3 if total_orders >= 5 else 2 if total_orders >= 2 else 1
            monetary_score = 3 if monetary >= 500000 else 2 if monetary >= 200000 else 1

            if recency_score >= 3 and frequency_score >= 3 and monetary_score >= 2:
                segment = "Найцінніші клієнти"
            elif recency_score >= 2 and frequency_score >= 2:
                segment = "Лояльні"
            elif recency_score == 1 and frequency_score >= 2:
                segment = "Ризик втрати"
            else:
                segment = "Нові / епізодичні"

            rfm_customers.append(
                RfmCustomer(
                    user_id=user_id,
                    email=user_doc.get("email", ""),
                    full_name=user_doc.get("full_name"),
                    total_orders=total_orders,
                    total_revenue=monetary,
                    last_order_date=last_order_date,
                    recency_days=recency_days,
                    recency_score=recency_score,
                    frequency_score=frequency_score,
                    monetary_score=monetary_score,
                    segment=segment,
                )
            )

        # Топ-20 клієнтів за витратами
        rfm_customers.sort(key=lambda c: c.total_revenue, reverse=True)
        rfm_customers = rfm_customers[:20]

        return AnalyticsOverview(
            period_days=period_days,
            total_revenue=total_revenue,
            total_orders=total_orders,
            average_order_value=average_order_value,
            unique_customers=unique_customers,
            sales_by_day=sales_by_day,
            status_distribution=status_distribution,
            top_categories=top_categories,
            top_products=top_products,
            rfm_customers=rfm_customers,
        )

