"use client";

import { useParams, useRouter } from "next/navigation";
import { useOrder } from "@/lib/hooks/use-orders";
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

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const { data: order, isLoading, error } = useOrder(orderId);
  const { token } = useAuthStore();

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
          <Skeleton className="h-8 w-64 mb-8" />
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-1/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="pt-6">
              <p className="text-red-600">Замовлення не знайдено</p>
              <Button asChild className="mt-4">
                <Link href="/orders">Повернутися до замовлень</Link>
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
        <div className="mb-8">
          <Button variant="outline" asChild>
            <Link href="/orders">← Повернутися до замовлень</Link>
          </Button>
        </div>
        <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
          Деталі замовлення
          <span className="absolute -bottom-2 left-0 w-36 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </h1>

        {/* Order Status Timeline */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Статус замовлення</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              {[
                { status: "pending", label: "Очікує підтвердження" },
                { status: "confirmed", label: "Підтверджено" },
                { status: "processing", label: "Обробляється" },
                { status: "shipped", label: "Відправлено" },
                { status: "delivered", label: "Доставлено" },
              ].map((step, index, array) => {
                const stepStatuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];
                const currentIndex = stepStatuses.indexOf(order.status);
                const isCompleted = index <= currentIndex;
                const isCurrent = index === currentIndex;

                return (
                  <div key={step.status} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                          isCompleted
                            ? "bg-primary text-white border-primary"
                            : "bg-white text-gray-400 border-gray-300"
                        } ${isCurrent ? "ring-2 ring-primary ring-offset-2" : ""}`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </div>
                      <span
                        className={`mt-2 text-xs text-center ${
                          isCompleted ? "text-primary font-semibold" : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {index < array.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-2 ${
                          isCompleted ? "bg-primary" : "bg-gray-300"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Замовлення #{order.order_number}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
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
                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-sm text-gray-600">
                          {formatPrice(item.price)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Всього:</span>
                    <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent font-bold text-xl">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Адреса доставки</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{order.shipping_address.full_name}</p>
                  <p className="text-gray-600">{order.shipping_address.street}</p>
                  <p className="text-gray-600">
                    {order.shipping_address.city}, {order.shipping_address.postal_code}
                  </p>
                  <p className="text-gray-600">{order.shipping_address.country}</p>
                  {order.shipping_address.phone && (
                    <p className="text-gray-600">Телефон: {order.shipping_address.phone}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Примітки</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
