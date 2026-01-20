"use client";

import { useProducts } from "@/lib/hooks/use-products";
import { useCategories } from "@/lib/hooks/use-categories";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ProductSearch } from "@/components/products/ProductSearch";
import { useState } from "react";
import { useRouter } from "next/navigation";

function ProductCardSkeleton() {
  return (
    <Card>
      <Skeleton className="h-56 w-full" />
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-24" />
      </CardContent>
    </Card>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];
  const { data: productsData, isLoading: productsLoading } = useProducts({
    page: 1,
    page_size: 8,
  });
  const products = productsData?.items || [];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 bg-[#fafafa]">
        {/* Hero Section - Search */}
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
              Медична техніка
              <br />
              <span className="text-primary">та обладнання</span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Професійне медичне обладнання для сучасних лікувальних закладів
            </p>
            <div className="flex gap-3 max-w-2xl mx-auto">
              <div className="flex-1">
                <ProductSearch
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Пошук товарів..."
                />
              </div>
              <Button size="lg" onClick={handleSearch} className="px-8">
                <Search className="w-5 h-5 mr-2" />
                Знайти
              </Button>
            </div>
          </div>

          {/* Categories Quick Access */}
          {categories.length > 0 && (
            <div className="mb-20">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                  Категорії
                </h2>
                <Button variant="ghost" asChild className="text-gray-700 hover:text-primary">
                  <Link href="/products">
                    Всі категорії
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {categories.slice(0, 8).map((category, index) => (
                  <Link key={category.id} href={`/products?category_id=${category.id}`} className="flex-shrink-0">
                    <Card className="cursor-pointer w-64 hover:border-primary/40 hover:shadow-md transition-all">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg font-semibold text-gray-900 hover:text-primary transition-colors">
                          {category.name}
                        </CardTitle>
                        {category.description && (
                          <CardDescription className="line-clamp-2 text-sm text-gray-600 mt-1">
                            {category.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Featured Products */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                Популярні товари
              </h2>
              <Button variant="ghost" asChild className="text-gray-700 hover:text-primary">
                <Link href="/products">
                  Всі товари
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>

            {productsLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <Link key={product.id} href={`/products/${product.id}`}>
                    <Card className="overflow-hidden h-full flex flex-col hover:border-primary/30 hover:shadow-md transition-all">
                      {product.image_url && (
                        <div className="h-56 bg-gray-50 overflow-hidden flex items-center justify-center p-4 border-b border-gray-100">
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      )}
                      <CardHeader className="flex-1 pb-3">
                        <CardTitle className="line-clamp-2 text-base font-semibold leading-snug text-gray-900 hover:text-primary transition-colors">
                          {product.name}
                        </CardTitle>
                        {product.description && (
                          <CardDescription className="line-clamp-2 text-sm text-gray-600 mt-1.5 leading-relaxed">
                            {product.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-2xl font-bold text-primary tracking-tight">
                            {formatPrice(product.price)}
                          </span>
                          {product.stock > 0 ? (
                            <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-300 px-2.5 py-1 rounded-full">
                              В наявності
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-red-700 bg-red-50 border border-red-300 px-2.5 py-1 rounded-full">
                              Немає
                            </span>
                          )}
                        </div>
                        <Button className="w-full" variant="default" size="sm">
                          Детальніше
                        </Button>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">Товари не знайдено</p>
                <Button asChild>
                  <Link href="/products">Перейти до каталогу</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
