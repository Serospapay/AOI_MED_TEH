"use client";

import { useState, useMemo, useEffect } from "react";
import { useProducts } from "@/lib/hooks/use-products";
import { useCategories } from "@/lib/hooks/use-categories";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/formatters";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ErrorDisplay } from "@/components/common/ErrorDisplay";
import { useQueryClient } from "@tanstack/react-query";
import { ProductSearch } from "@/components/products/ProductSearch";
import { ProductFilters } from "@/components/products/ProductFilters";
import { CategoryFilter } from "@/components/products/CategoryFilter";
import { ProductFilters as ProductFiltersType } from "@/types/product";

function ProductSkeleton() {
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

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<ProductFiltersType>({
    page: 1,
    page_size: 20,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [inStockOnly, setInStockOnly] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  // Update filters when search or other filters change
  const activeFilters = useMemo(() => {
    const active: ProductFiltersType = {
      page: 1,
      page_size: 20,
    };

    if (debouncedSearchQuery.trim()) {
      active.search = debouncedSearchQuery.trim();
    }

    if (selectedCategory) {
      active.category_id = selectedCategory;
    }

    if (minPrice !== undefined) {
      active.min_price = minPrice;
    }

    if (maxPrice !== undefined) {
      active.max_price = maxPrice;
    }

    // Note: is_active filter is handled separately, inStockOnly should filter by stock > 0
    // This will be handled on backend if needed, for now we filter client-side

    return active;
  }, [debouncedSearchQuery, selectedCategory, minPrice, maxPrice, inStockOnly]);

  const { data, isLoading, error } = useProducts(activeFilters);

  const handleRetry = () => {
    queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory(undefined);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setInStockOnly(false);
  };

  return (
      <div className="flex-1 bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-10">
          <h1 className="text-4xl font-bold mb-8 text-gray-900 tracking-tight">
            Каталог продуктів
          </h1>

        {/* Search and Filters Section */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="max-w-2xl">
            <ProductSearch value={searchQuery} onChange={setSearchQuery} />
          </div>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <CategoryFilter
              categories={categories}
              selectedCategoryId={selectedCategory}
              onSelect={setSelectedCategory}
            />
          )}

          {/* Advanced Filters */}
          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <ProductFilters
                categories={categories}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onPriceChange={(min, max) => {
                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                inStockOnly={inStockOnly}
                onInStockChange={setInStockOnly}
                onReset={handleResetFilters}
              />
            </div>

            {/* Products Grid */}
            <div className="lg:col-span-3">

              {isLoading && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ProductSkeleton key={i} />
                  ))}
                </div>
              )}

              {error && <ErrorDisplay error={error} onRetry={handleRetry} title="Помилка завантаження продуктів" />}

              {data && (
                <>
                  {/* Results Count */}
                  {(() => {
                    const filteredItems = data.items.filter(
                      (product) => !inStockOnly || product.stock > 0
                    );
                    return (
                      <div className="mb-4 text-sm text-gray-600">
                        Знайдено товарів: {filteredItems.length}
                        {inStockOnly && filteredItems.length !== data.total && (
                          <span className="text-gray-500 ml-2">
                            (з {data.total} загалом)
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items
                .filter((product) => !inStockOnly || product.stock > 0)
                .map((product) => (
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
                        <Button asChild className="w-full" variant="default" size="sm">
                          <span>Детальніше</span>
                        </Button>
                      </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
                  {data.items.length === 0 && (
                    <div className="text-center py-12 col-span-full">
                      <p className="text-gray-600 mb-4">Продуктів не знайдено</p>
                      <Button variant="outline" onClick={handleResetFilters}>
                        Скинути фільтри
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
