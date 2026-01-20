"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useGetMe, useUpdateProfile } from "@/lib/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/layout/Header";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const { data: user, isLoading } = useGetMe();
  const updateProfile = useUpdateProfile();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    try {
      await updateProfile.mutateAsync({
        full_name: formData.full_name,
        phone: formData.phone || undefined,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Помилка оновлення профілю");
    }
  };

  if (!token) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex-1 bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-10">
          <p>Завантаження...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-10">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight relative">
            Мій профіль
            <span className="absolute -bottom-2 left-0 w-24 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
          </h1>
        </div>

        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Особиста інформація</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>
                )}
                {success && (
                  <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
                    Профіль успішно оновлено!
                  </div>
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500">Email не можна змінити</p>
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
                  <Button type="submit" disabled={updateProfile.isPending}>
                    <Save className="w-4 h-4 mr-2" />
                    {updateProfile.isPending ? "Збереження..." : "Зберегти зміни"}
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/orders">Мої замовлення</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
