"use client";

import { useCart, useRemoveFromCart, useClearCart, useUpdateCartItem } from "@/lib/hooks/use-cart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import Link from "next/link";

function CartSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <Skeleton className="h-24 w-24" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const removeFromCart = useRemoveFromCart();
  const clearCart = useClearCart();
  const updateCartItem = useUpdateCartItem();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Кошик</h1>
          <CartSkeleton />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Кошик</h1>
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <p className="text-gray-600 mb-4">Ваш кошик порожній</p>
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Кошик
          </h1>
          <Button variant="outline" onClick={() => clearCart.mutate()} disabled={clearCart.isPending}>
            Очистити кошик
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <Card key={item.product_id} className="group">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {item.product_image ? (
                      <div className="h-24 w-24 rounded-lg overflow-hidden border-2 border-gray-200/80 group-hover:border-primary/30 transition-colors">
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                        <span className="text-gray-400 text-xs">Немає фото</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <Link href={`/products/${item.product_id}`}>
                        <h3 className="font-semibold mb-1 hover:text-primary transition-colors duration-300 text-gray-900">
                          {item.product_name}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-4 mb-2">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              if (item.quantity > 1) {
                                updateCartItem.mutate({
                                  productId: item.product_id,
                                  quantity: item.quantity - 1,
                                });
                              }
                            }}
                            disabled={updateCartItem.isPending || item.quantity <= 1}
                          >
                            -
                          </Button>
                          <span className="w-12 text-center font-medium">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              updateCartItem.mutate({
                                productId: item.product_id,
                                quantity: item.quantity + 1,
                              });
                            }}
                            disabled={updateCartItem.isPending}
                          >
                            +
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600">
                          {formatPrice(item.product_price)} за шт.
                        </p>
                      </div>
                      <p className="font-bold text-lg text-gray-900">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFromCart.mutate(item.product_id)}
                      disabled={removeFromCart.isPending}
                    >
                      Видалити
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Підсумок замовлення</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Товарів:</span>
                  <span>{cart.item_count}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Всього:</span>
                  <span className="text-primary">{formatPrice(cart.total)}</span>
                </div>
                <Button asChild className="w-full" size="lg">
                  <Link href="/checkout">Оформити замовлення</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/products">Продовжити покупки</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
