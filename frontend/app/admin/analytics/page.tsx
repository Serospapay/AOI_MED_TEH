"use client";

import { useState } from "react";
import { useAdminAnalytics } from "@/lib/hooks/use-admin-analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/formatters";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const periods = [
  { value: 7, label: "Останні 7 днів" },
  { value: 30, label: "Останні 30 днів" },
  { value: 90, label: "Останні 90 днів" },
];

const statusLabels: Record<string, string> = {
  pending: "Очікує підтвердження",
  confirmed: "Підтверджено",
  processing: "Обробляється",
  shipped: "Відправлено",
  delivered: "Доставлено",
  cancelled: "Скасовано",
};

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<number>(30);
  const { data, isLoading, error } = useAdminAnalytics(period);

  if (error) {
    return (
      <div>
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Аналітика
          </h1>
        </div>
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <p className="text-red-800 font-semibold mb-2 text-lg">Помилка завантаження аналітики</p>
            <p className="text-red-600 text-sm">
              {error instanceof Error ? error.message : "Невідома помилка"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Аналітика
        </h1>
        <Select
          value={String(period)}
          onValueChange={(value) => setPeriod(Number(value))}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Період" />
          </SelectTrigger>
          <SelectContent>
            {periods.map((p) => (
              <SelectItem key={p.value} value={String(p.value)}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading || !data ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-1/3 mb-4" />
                <Skeleton className="h-8 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Оборот</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPrice(data.total_revenue)}</div>
                <p className="text-xs text-gray-500 mt-1">
                  За останні {data.period_days} днів
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Замовлення</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.total_orders}</div>
                <p className="text-xs text-gray-500 mt-1">Усього за період</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">Середній чек</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatPrice(data.average_order_value)}
                </div>
                <p className="text-xs text-gray-500 mt-1">Середня сума замовлення</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Унікальні клієнти
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.unique_customers}</div>
                <p className="text-xs text-gray-500 mt-1">За період</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Динаміка продажів</CardTitle>
              </CardHeader>
              <CardContent>
                {!data.sales_by_day || data.sales_by_day.length === 0 ? (
                  <p className="text-sm text-gray-500">Немає даних за обраний період.</p>
                ) : (
                  <div className="space-y-2">
                    {data.sales_by_day.map((point, index) => {
                      let dateStr: string;
                      try {
                        if (typeof point.date === 'string') {
                          dateStr = point.date;
                        } else if (point.date instanceof Date) {
                          dateStr = point.date.toISOString();
                        } else {
                          dateStr = new Date(point.date).toISOString();
                        }
                      } catch {
                        dateStr = `date-${index}`;
                      }
                      const dateObj = new Date(dateStr);
                      const isValidDate = !isNaN(dateObj.getTime());
                      return (
                      <div key={dateStr || index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {isValidDate ? dateObj.toLocaleDateString("uk-UA") : String(point.date)}
                        </span>
                        <div className="flex-1 mx-4 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{
                              width: `${Math.min(
                                100,
                                ((point.total_revenue || 0) / (data.total_revenue || 1)) * 100 * 1.2,
                              ).toFixed(2)}%`,
                            }}
                          />
                        </div>
                        <span className="text-gray-900 font-medium">
                          {formatPrice(point.total_revenue || 0)}
                        </span>
                      </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Статуси замовлень</CardTitle>
              </CardHeader>
              <CardContent>
                {!data.status_distribution || data.status_distribution.length === 0 ? (
                  <p className="text-sm text-gray-500">Немає замовлень за період.</p>
                ) : (
                  <div className="space-y-2">
                    {data.status_distribution.map((item, index) => (
                      <div key={item.status || `status-${index}`} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {statusLabels[item.status] || item.status || "Невідомий статус"}
                        </span>
                        <div className="flex-1 mx-4 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full bg-primary/70"
                            style={{
                              width: `${Math.min(
                                100,
                                ((item.count || 0) / (data.total_orders || 1)) * 100 * 1.2,
                              ).toFixed(2)}%`,
                            }}
                          />
                        </div>
                        <span className="text-gray-900 font-medium">{item.count || 0}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Топ категорії за оборотом</CardTitle>
              </CardHeader>
              <CardContent>
                {!data.top_categories || data.top_categories.length === 0 ? (
                  <p className="text-sm text-gray-500">Немає даних.</p>
                ) : (
                  <div className="space-y-2">
                    {data.top_categories.map((cat, index) => (
                      <div key={cat.category_id || `cat-${index}`} className="flex items-center justify-between text-sm">
                        <div>
                          <p className="font-medium text-gray-900">{cat.category_name || "Невідома категорія"}</p>
                          <p className="text-xs text-gray-500">
                            {cat.orders_count || 0} замовлень
                          </p>
                        </div>
                        <span className="text-primary font-semibold">
                          {formatPrice(cat.total_revenue || 0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Топ товари за оборотом</CardTitle>
              </CardHeader>
              <CardContent>
                {!data.top_products || data.top_products.length === 0 ? (
                  <p className="text-sm text-gray-500">Немає даних.</p>
                ) : (
                  <div className="space-y-2">
                    {data.top_products.map((prod, index) => (
                      <div key={prod.product_id || `prod-${index}`} className="flex items-center justify-between text-sm">
                        <div>
                          <p className="font-medium text-gray-900">{prod.product_name || "Невідомий товар"}</p>
                          <p className="text-xs text-gray-500">
                            {prod.total_quantity || 0} од. у {prod.orders_count || 0} замовленнях
                          </p>
                        </div>
                        <span className="text-primary font-semibold">
                          {formatPrice(prod.total_revenue || 0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>RFM-сегменти клієнтів</CardTitle>
            </CardHeader>
            <CardContent>
              {!data.rfm_customers || data.rfm_customers.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Поки що недостатньо даних для RFM-аналізу.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="py-2 pr-4">Клієнт</th>
                        <th className="py-2 pr-4">Сегмент</th>
                        <th className="py-2 pr-4">Замовлень</th>
                        <th className="py-2 pr-4">Оборот</th>
                        <th className="py-2 pr-4 text-center">R</th>
                        <th className="py-2 pr-4 text-center">F</th>
                        <th className="py-2 pr-4 text-center">M</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.rfm_customers.map((c, index) => (
                        <tr key={c.user_id || `rfm-${index}`} className="border-b last:border-0">
                          <td className="py-2 pr-4">
                            <div className="font-medium text-gray-900">
                              {c.full_name || c.email || "Невідомий клієнт"}
                            </div>
                            <div className="text-xs text-gray-500">{c.email || ""}</div>
                          </td>
                          <td className="py-2 pr-4">
                            <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-medium">
                              {c.segment || "Невідомий сегмент"}
                            </span>
                          </td>
                          <td className="py-2 pr-4">{c.total_orders || 0}</td>
                          <td className="py-2 pr-4">{formatPrice(c.total_revenue || 0)}</td>
                          <td className="py-2 pr-4 text-center">{c.recency_score || 0}</td>
                          <td className="py-2 pr-4 text-center">{c.frequency_score || 0}</td>
                          <td className="py-2 pr-4 text-center">{c.monetary_score || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}

