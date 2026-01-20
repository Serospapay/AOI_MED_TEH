from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class SalesPoint(BaseModel):
    """Продажі в конкретний день."""

    date: datetime
    total_revenue: float = Field(..., ge=0)
    orders_count: int = Field(..., ge=0)


class StatusDistributionItem(BaseModel):
    """Кількість замовлень у кожному статусі."""

    status: str
    count: int = Field(..., ge=0)


class CategorySalesItem(BaseModel):
    """Продажі по категоріях."""

    category_id: str
    category_name: str
    total_revenue: float = Field(..., ge=0)
    orders_count: int = Field(..., ge=0)


class ProductSalesItem(BaseModel):
    """Продажі по товарах."""

    product_id: str
    product_name: str
    total_revenue: float = Field(..., ge=0)
    orders_count: int = Field(..., ge=0)
    total_quantity: int = Field(..., ge=0)


class RfmCustomer(BaseModel):
    """RFM-метрики по користувачу."""

    user_id: str
    email: str
    full_name: Optional[str] = None
    total_orders: int = Field(..., ge=0)
    total_revenue: float = Field(..., ge=0)
    last_order_date: datetime
    recency_days: int = Field(..., ge=0)
    recency_score: int = Field(..., ge=1, le=3)
    frequency_score: int = Field(..., ge=1, le=3)
    monetary_score: int = Field(..., ge=1, le=3)
    segment: str


class AnalyticsOverview(BaseModel):
    """Зведена аналітика для адмін-дешборду."""

    period_days: int = Field(..., ge=1)
    total_revenue: float = Field(..., ge=0)
    total_orders: int = Field(..., ge=0)
    average_order_value: float = Field(..., ge=0)
    unique_customers: int = Field(..., ge=0)

    sales_by_day: List[SalesPoint]
    status_distribution: List[StatusDistributionItem]
    top_categories: List[CategorySalesItem]
    top_products: List[ProductSalesItem]
    rfm_customers: List[RfmCustomer]

