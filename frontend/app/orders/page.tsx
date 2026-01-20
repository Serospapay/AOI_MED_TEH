"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOrders } from "@/lib/hooks/use-orders";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDateTime } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import Link from "next/link";

const statusLabels: Record<string, string> = {
  pending: "Очікує підтвердження",
  confirmed: "Підтверджено",
  processing: "Обробляється",
  shipped: "Відправлено",
  delivered: "Доставлено",
  cancelled: "Скасовано",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useOrders(page, 10);

  // Redirect if not authenticated
  if (typeof window !== "undefined" && !token) {
    router.push("/login");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
            Мої замовлення
            <span className="absolute -bottom-2 left-0 w-28 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
          </h1>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-1/4 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="pt-6">
              <p className="text-red-600">Помилка завантаження замовлень</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
            Мої замовлення
            <span className="absolute -bottom-2 left-0 w-28 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
          </h1>
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <p className="text-gray-600 mb-4">У вас немає замовлень</p>
              <Button asChild>
                <Link href="/products">Перейти до каталогу</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8">Мої замовлення</h1>

        <div className="space-y-4">
          {data.items.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="mb-2">Замовлення #{order.order_number}</CardTitle>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status] || statusColors.pending}`}
                  >
                    {statusLabels[order.status] || order.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>
                        {item.product_name} × {item.quantity}
                      </span>
                      <span>{formatPrice(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center border-t pt-4">
                  <div>
                    <p className="text-sm text-gray-600">
                      {order.shipping_address.city}, {order.shipping_address.street}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <Button variant="outline" asChild>
                    <Link href={`/orders/${order.id}`}>Детальніше</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {data.total_pages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Попередня
            </Button>
            <span className="px-4 py-2">
              Сторінка {page} з {data.total_pages}
            </span>
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
              disabled={page === data.total_pages}
            >
              Наступна
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
