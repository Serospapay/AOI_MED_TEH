"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, ShoppingBag, FolderTree, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useAdminProducts } from "@/lib/hooks/use-admin-products";
import { useAdminCategories } from "@/lib/hooks/use-admin-categories";
import { useAdminOrders } from "@/lib/hooks/use-admin-orders";
import { useAdminAnalytics } from "@/lib/hooks/use-admin-analytics";
import { formatPrice } from "@/lib/utils/formatters";

export default function AdminDashboard() {
  const { data: products, isLoading: loadingProducts } = useAdminProducts();
  const { data: categories, isLoading: loadingCategories } = useAdminCategories();
  const { data: orders, isLoading: loadingOrders } = useAdminOrders();
  const { data: analytics, isLoading: loadingAnalytics } = useAdminAnalytics(30);

  const productsCount = products?.length ?? 0;
  const categoriesCount = categories?.length ?? 0;
  const ordersCount = orders?.length ?? 0;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight">
        Панель адміністратора
      </h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="hover:border-primary/30 hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Товари</CardTitle>
            <div className="p-2 bg-primary/10 rounded-lg">
              <Package className="w-5 h-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {loadingProducts ? "-" : productsCount}
            </div>
            <p className="text-xs text-gray-500 mt-1">Всього товарів</p>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Категорії</CardTitle>
            <div className="p-2 bg-primary/10 rounded-lg">
              <FolderTree className="w-5 h-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {loadingCategories ? "-" : categoriesCount}
            </div>
            <p className="text-xs text-gray-500 mt-1">Всього категорій</p>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Замовлення</CardTitle>
            <div className="p-2 bg-primary/10 rounded-lg">
              <ShoppingBag className="w-5 h-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {loadingOrders ? "-" : ordersCount}
            </div>
            <p className="text-xs text-gray-500 mt-1">Всього замовлень</p>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Продажі</CardTitle>
            <div className="p-2 bg-primary/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {loadingAnalytics || !analytics ? "-" : formatPrice(analytics.total_revenue)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Загальна сума за останні {analytics?.period_days ?? 30} днів
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Швидкі дії</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/products/new">
              <Button className="w-full justify-start" variant="outline">
                <Package className="w-4 h-4 mr-2" />
                Додати товар
              </Button>
            </Link>
            <Link href="/admin/categories/new">
              <Button className="w-full justify-start" variant="outline">
                <FolderTree className="w-4 h-4 mr-2" />
                Додати категорію
              </Button>
            </Link>
            <Link href="/admin/orders">
              <Button className="w-full justify-start" variant="outline">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Переглянути замовлення
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
