"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateCategory } from "@/lib/hooks/use-admin-categories";
import { useAdminCategories } from "@/lib/hooks/use-admin-categories";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewCategoryPage() {
  const router = useRouter();
  const createCategory = useCreateCategory();
  const { data: categories } = useAdminCategories();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    parent_id: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCategory.mutateAsync({
        ...formData,
        parent_id: formData.parent_id || undefined,
      });
      router.push("/admin/categories");
    } catch (error) {
      console.error("Error creating category:", error);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/categories">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Назад
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight relative">
          Нова категорія
          <span className="absolute -bottom-2 left-0 w-36 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Інформація про категорію</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Назва *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                required
                placeholder="nazva-kategorii"
              />
              <p className="text-xs text-gray-500">URL-дружній ідентифікатор (латиниця, дефіси)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Опис</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent_id">Батьківська категорія</Label>
              <Select
                value={formData.parent_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, parent_id: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Без батьківської категорії" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Без батьківської категорії</SelectItem>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={createCategory.isPending}>
                {createCategory.isPending ? "Створення..." : "Створити категорію"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/admin/categories">Скасувати</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
