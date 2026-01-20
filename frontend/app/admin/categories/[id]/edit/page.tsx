"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCategory } from "@/lib/hooks/use-categories";
import { useUpdateCategory, useAdminCategories } from "@/lib/hooks/use-admin-categories";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const categoryId = params.id as string;
  const { data: category, isLoading } = useCategory(categoryId);
  const updateCategory = useUpdateCategory();
  const { data: categories } = useAdminCategories();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    parent_id: "",
  });

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        parent_id: category.parent_id || "",
      });
    }
  }, [category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCategory.mutateAsync({
        id: categoryId,
        category: {
          ...formData,
          parent_id: formData.parent_id || undefined,
        },
      });
      router.push("/admin/categories");
    } catch (error) {
      console.error("Error updating category:", error);
    }
  };

  if (isLoading) {
    return <div>Завантаження...</div>;
  }

  if (!category) {
    return <div>Категорія не знайдена</div>;
  }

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
          Редагувати категорію
          <span className="absolute -bottom-2 left-0 w-44 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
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
              />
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
                  {categories?.filter(cat => cat.id !== categoryId).map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={updateCategory.isPending}>
                {updateCategory.isPending ? "Збереження..." : "Зберегти зміни"}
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
