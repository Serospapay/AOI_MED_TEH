"use client";

import { useProducts } from "@/lib/hooks/use-products";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/formatters";
import Link from "next/link";

interface RelatedProductsProps {
  categoryId: string;
  currentProductId: string;
}

export function RelatedProducts({ categoryId, currentProductId }: RelatedProductsProps) {
  const { data, isLoading } = useProducts({
    category_id: categoryId,
    page: 1,
    page_size: 4,
  });

  // Filter out current product
  const relatedProducts = data?.items.filter((p) => p.id !== currentProductId).slice(0, 3) || [];

  if (isLoading) {
    return (
      <div className="mt-12 pt-12 border-t">
        <h2 className="text-2xl font-bold mb-6">Схожі товари</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-48 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <div className="mt-12 pt-12 border-t border-gray-200/60">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 tracking-tight relative">
        Схожі товари
        <span className="absolute -bottom-2 left-0 w-24 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {relatedProducts.map((product) => (
          <Link key={product.id} href={`/products/${product.id}`}>
            <Card className="overflow-hidden h-full flex flex-col group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"></div>
              {product.image_url && (
                <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-50 overflow-hidden relative z-10">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              )}
              <CardHeader className="flex-1 pb-3 relative z-10">
                <CardTitle className="line-clamp-2 text-base font-semibold group-hover:text-primary transition-colors duration-300 leading-snug text-gray-900">
                  {product.name}
                </CardTitle>
                {product.description && (
                  <CardDescription className="line-clamp-2 text-sm text-gray-600 mt-1.5 leading-relaxed group-hover:text-gray-700 transition-colors">
                    {product.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="pt-0 relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent tracking-tight">
                    {formatPrice(product.price)}
                  </span>
                  {product.stock > 0 ? (
                    <span className="text-xs font-semibold text-green-700 bg-gradient-to-br from-green-50 to-green-100/80 border border-green-200/60 px-2.5 py-1 rounded-full shadow-sm">
                      В наявності
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-red-700 bg-gradient-to-br from-red-50 to-red-100/80 border border-red-200/60 px-2.5 py-1 rounded-full shadow-sm">
                      Немає
                    </span>
                  )}
                </div>
                <Button asChild className="w-full group-hover:from-primary group-hover:to-primary/90" variant="outline" size="sm">
                  <span>Детальніше</span>
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
