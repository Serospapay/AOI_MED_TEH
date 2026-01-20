"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRegister, useLogin } from "@/lib/hooks/use-auth";
import { Header } from "@/components/layout/Header";

export default function RegisterPage() {
  const router = useRouter();
  const register = useRegister();
  const login = useLogin();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    phone: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Паролі не співпадають");
      return;
    }

    if (formData.password.length < 8) {
      setError("Пароль має бути мінімум 8 символів");
      return;
    }

    try {
      await register.mutateAsync(
        {
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          phone: formData.phone || undefined,
        },
        {
          onSuccess: async () => {
            // Auto login after registration
            await login.mutateAsync(
              { email: formData.email, password: formData.password },
              {
                onSuccess: () => {
                  router.push("/");
                },
              }
            );
          },
        }
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Помилка реєстрації. Спробуйте ще раз.");
    }
  };

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-20 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-3xl font-bold tracking-tight relative">
              Реєстрація
              <span className="absolute -bottom-2 left-0 w-16 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
            </CardTitle>
            <CardDescription className="text-gray-600 mt-4">Створіть новий обліковий запис</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
              )}
              <div className="space-y-2">
                <Label htmlFor="full_name">Повне ім'я</Label>
                <Input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон (необов'язково)</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Пароль</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Підтвердження пароля</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={register.isPending || login.isPending}>
                {register.isPending || login.isPending ? "Реєстрація..." : "Зареєструватися"}
              </Button>
              <div className="text-center text-sm text-gray-600">
                Вже маєте обліковий запис?{" "}
                <Link href="/login" className="text-primary hover:underline">
                  Увійти
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
