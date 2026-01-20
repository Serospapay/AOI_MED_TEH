"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLogin } from "@/lib/hooks/use-auth";
import { Header } from "@/components/layout/Header";

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await login.mutateAsync(
        { email, password },
        {
          onSuccess: () => {
            router.push("/");
          },
        }
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Помилка входу. Перевірте дані.");
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");

    try {
      await login.mutateAsync(
        { email: demoEmail, password: demoPassword },
        {
          onSuccess: () => {
            router.push("/");
          },
        }
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Помилка входу. Перевірте дані.");
    }
  };

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-20 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-3xl font-bold tracking-tight relative">
              Вхід
              <span className="absolute -bottom-2 left-0 w-12 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
            </CardTitle>
            <CardDescription className="text-gray-600 mt-4">Увійдіть до свого облікового запису</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Пароль</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={login.isPending}>
                {login.isPending ? "Вхід..." : "Увійти"}
              </Button>
              <div className="text-center text-sm text-gray-600">
                Немає облікового запису?{" "}
                <Link href="/register" className="text-primary hover:underline">
                  Зареєструватися
                </Link>
              </div>
            </form>

            {/* Demo Accounts Section */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center mb-3">Демо-облікові записи для тестування:</p>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full text-left justify-start"
                  onClick={() => handleDemoLogin("demo@medtech.com", "demo123")}
                  disabled={login.isPending}
                >
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Демо-користувач</span>
                    <span className="text-xs text-gray-500">demo@medtech.com / demo123</span>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full text-left justify-start"
                  onClick={() => handleDemoLogin("admin@medtech.com", "admin123")}
                  disabled={login.isPending}
                >
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Адміністратор</span>
                    <span className="text-xs text-gray-500">admin@medtech.com / admin123</span>
                  </div>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
