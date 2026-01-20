"use client";

import { useState, useEffect } from "react";
import { useProducts } from "@/lib/hooks/use-products";
import { useAddToCart } from "@/lib/hooks/use-cart";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";

export default function WishlistPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const addToCart = useAddToCart();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setWishlistIds(wishlist);
    }
  }, []);

  // Fetch products for wishlist IDs
  const { data: productsData, isLoading } = useProducts({
    page: 1,
    page_size: 100,
  });

  const wishlistProducts = productsData?.items.filter((p) => wishlistIds.includes(p.id)) || [];

  const handleRemoveFromWishlist = (productId: string) => {
    const updated = wishlistIds.filter((id) => id !== productId);
    setWishlistIds(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };

  const handleAddToCart = async (productId: string) => {
    if (!token) {
      router.push("/login?redirect=/wishlist");
      return;
    }

    try {
      await addToCart.mutateAsync({ product_id: productId, quantity: 1 });
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  if (wishlistProducts.length === 0 && !isLoading) {
    return (
      <div className="flex-1 bg-[#fafafa]">
        <Header />
        <div className="container mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
            Обране
            <span className="absolute -bottom-2 left-0 w-16 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
          </h1>
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4 text-lg">Ваш список обраного порожній</p>
              <p className="text-gray-500 mb-6">Додайте товари, які вас цікавлять, до списку обраного</p>
              <Button asChild>
                <Link href="/products">Перейти до каталогу</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#fafafa]">
      <Header />
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight relative">
          Обране
          <span className="absolute -bottom-2 left-0 w-16 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistProducts.map((product) => (
            <Card key={product.id} className="overflow-hidden h-full flex flex-col group relative">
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
                  <Link href={`/products/${product.id}`}>{product.name}</Link>
                </CardTitle>
                {product.description && (
                  <CardDescription className="line-clamp-2 text-sm text-gray-600 mt-1.5 leading-relaxed group-hover:text-gray-700 transition-colors">
                    {product.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="pt-0 relative z-10 space-y-3">
                <div className="flex items-center justify-between">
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
                <div className="flex gap-2">
                  <Button
                    className="flex-1 group-hover:from-primary group-hover:to-primary/90"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addToCart.isPending || product.stock === 0}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    До кошика
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveFromWishlist(product.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
