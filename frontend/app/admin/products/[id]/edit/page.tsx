"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProduct } from "@/lib/hooks/use-products";
import { useUpdateProduct } from "@/lib/hooks/use-admin-products";
import { useCategories } from "@/lib/hooks/use-categories";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductUpdate } from "@/types/product";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const { data: product, isLoading } = useProduct(productId);
  const updateProduct = useUpdateProduct();
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const [formData, setFormData] = useState<ProductUpdate>({});
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category_id: product.category_id,
        stock: product.stock,
        image_url: product.image_url,
        sku: product.sku,
        brand: product.brand,
        is_active: product.is_active,
      });
      if (product.specifications) {
        setSpecs(
          Object.entries(product.specifications).map(([key, value]) => ({
            key,
            value: String(value),
          }))
        );
      }
    }
  }, [product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const specifications = specs.reduce((acc, spec) => {
        if (spec.key && spec.value) {
          acc[spec.key] = spec.value;
        }
        return acc;
      }, {} as Record<string, string>);

      await updateProduct.mutateAsync({
        id: productId,
        product: {
          ...formData,
          price: formData.price ? Number(formData.price) : undefined,
          stock: formData.stock ? Number(formData.stock) : undefined,
          specifications: Object.keys(specifications).length > 0 ? specifications : undefined,
        },
      });
      router.push("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);
    }
  };

  if (isLoading) {
    return <div>Завантаження...</div>;
  }

  if (!product) {
    return <div>Товар не знайдено</div>;
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Назад
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight relative">
          Редагувати товар
          <span className="absolute -bottom-2 left-0 w-40 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Інформація про товар</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Назва *</Label>
                <Input
                  id="name"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category_id">Категорія *</Label>
                <Select
                  value={formData.category_id || ""}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Виберіть категорію" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Ціна, грн *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price || 0}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Кількість на складі *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock || 0}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  value={formData.sku || ""}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Бренд</Label>
                <Input
                  id="brand"
                  value={formData.brand || ""}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="image_url">URL зображення</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={formData.image_url || ""}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Опис *</Label>
                <Textarea
                  id="description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active ?? true}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <Label htmlFor="is_active" className="cursor-pointer">
                    Активний товар
                  </Label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label>Технічні характеристики</Label>
              {specs.map((spec, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Назва"
                    value={spec.key}
                    onChange={(e) => {
                      const newSpecs = [...specs];
                      newSpecs[index].key = e.target.value;
                      setSpecs(newSpecs);
                    }}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Значення"
                      value={spec.value}
                      onChange={(e) => {
                        const newSpecs = [...specs];
                        newSpecs[index].value = e.target.value;
                        setSpecs(newSpecs);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSpecs(specs.filter((_, i) => i !== index))}
                    >
                      Видалити
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={() => setSpecs([...specs, { key: "", value: "" }])}
              >
                Додати характеристику
              </Button>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={updateProduct.isPending}>
                {updateProduct.isPending ? "Збереження..." : "Зберегти зміни"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/admin/products">Скасувати</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
