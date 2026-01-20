"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/hooks/use-cart";
import { useCreateOrder } from "@/lib/hooks/use-orders";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import { ShippingAddress } from "@/types/order";
import { Check, CreditCard, Truck, ShoppingCart, ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";

type Step = "cart" | "shipping" | "payment" | "confirmation";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: cart, isLoading: cartLoading } = useCart();
  const { token } = useAuthStore();
  const createOrder = useCreateOrder();
  const [currentStep, setCurrentStep] = useState<Step>("cart");
  const [formData, setFormData] = useState<ShippingAddress>({
    full_name: "",
    street: "",
    city: "",
    postal_code: "",
    country: "Україна",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<string>("card");
  const [error, setError] = useState("");

  // Redirect if not authenticated
  if (typeof window !== "undefined" && !token) {
    router.push("/login");
    return null;
  }

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <p>Завантаження...</p>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    router.push("/cart");
    return null;
  }

  const steps: { id: Step; label: string; icon: React.ReactNode }[] = [
    { id: "cart", label: "Кошик", icon: <ShoppingCart className="w-5 h-5" /> },
    { id: "shipping", label: "Доставка", icon: <Truck className="w-5 h-5" /> },
    { id: "payment", label: "Оплата", icon: <CreditCard className="w-5 h-5" /> },
    { id: "confirmation", label: "Підтвердження", icon: <Check className="w-5 h-5" /> },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!formData.full_name || !formData.street || !formData.city || !formData.postal_code) {
      setError("Будь ласка, заповніть всі обов'язкові поля");
      return;
    }
    setCurrentStep("payment");
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const order = await createOrder.mutateAsync(formData, {
        onSuccess: (data) => {
          setCurrentStep("confirmation");
        },
      });
    } catch (err: any) {
      setError(err.response?.data?.message || "Помилка оформлення замовлення");
    }
  };

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
          Оформлення замовлення
          <span className="absolute -bottom-2 left-0 w-40 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </h1>

        {/* Steps Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      index <= currentStepIndex
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-gray-400 border-gray-300"
                    }`}
                  >
                    {step.icon}
                  </div>
                  <span
                    className={`mt-2 text-sm font-medium ${
                      index <= currentStepIndex ? "text-primary" : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 ${
                      index < currentStepIndex ? "bg-primary" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2">
            {currentStep === "cart" && (
              <Card>
                <CardHeader>
                  <CardTitle>Перевірка кошика</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {cart.items.map((item) => (
                      <div key={item.product_id} className="flex gap-4 pb-4 border-b last:border-0">
                        {item.product_image && (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.product_name}</h3>
                          <p className="text-sm text-gray-600">
                            {formatPrice(item.product_price)} × {item.quantity}
                          </p>
                        </div>
                        <p className="font-bold">{formatPrice(item.subtotal)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => setCurrentStep("shipping")}>
                      Продовжити
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {currentStep === "shipping" && (
              <Card>
                <CardHeader>
                  <CardTitle>Адреса доставки</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleShippingSubmit} className="space-y-4">
                    {error && (
                      <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="full_name">Повне ім'я *</Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="street">Вулиця та номер будинку *</Label>
                      <Input
                        id="street"
                        value={formData.street}
                        onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">Місто *</Label>
                        <Input
                          id="city"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="postal_code">Поштовий індекс *</Label>
                        <Input
                          id="postal_code"
                          value={formData.postal_code}
                          onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country">Країна *</Label>
                      <Input
                        id="country"
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Телефон</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setCurrentStep("cart")}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Назад
                      </Button>
                      <Button type="submit">
                        Продовжити
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {currentStep === "payment" && (
              <Card>
                <CardHeader>
                  <CardTitle>Спосіб оплати</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePaymentSubmit} className="space-y-4">
                    {error && (
                      <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
                    )}

                    <div className="space-y-3">
                      <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={paymentMethod === "card"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-primary"
                        />
                        <div>
                          <p className="font-semibold">Онлайн оплата карткою</p>
                          <p className="text-sm text-gray-600">Visa, Mastercard</p>
                        </div>
                      </label>

                      <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="payment"
                          value="cash"
                          checked={paymentMethod === "cash"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-primary"
                        />
                        <div>
                          <p className="font-semibold">Оплата при отриманні</p>
                          <p className="text-sm text-gray-600">Готівкою або карткою</p>
                        </div>
                      </label>
                    </div>

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setCurrentStep("shipping")}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Назад
                      </Button>
                      <Button type="submit" disabled={createOrder.isPending}>
                        {createOrder.isPending ? "Оформлення..." : "Підтвердити замовлення"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {currentStep === "confirmation" && (
              <Card>
                <CardContent className="pt-6 text-center py-12">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Замовлення успішно оформлено!</h2>
                  <p className="text-gray-600 mb-6">
                    Ми надішлемо вам підтвердження на email та оновимо статус замовлення
                  </p>
                  <div className="flex gap-4 justify-center">
                    <Button asChild>
                      <Link href="/orders">Мої замовлення</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/products">Продовжити покупки</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          {currentStep !== "confirmation" && (
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Підсумок замовлення</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {cart.items.map((item) => (
                      <div key={item.product_id} className="flex justify-between text-sm">
                        <span>
                          {item.product_name} × {item.quantity}
                        </span>
                        <span>{formatPrice(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Всього:</span>
                      <span className="text-primary">{formatPrice(cart.total)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
