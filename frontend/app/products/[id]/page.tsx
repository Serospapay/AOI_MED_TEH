"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useProduct, useProducts } from "@/lib/hooks/use-products";
import { useAddToCart } from "@/lib/hooks/use-cart";
import { useCategory } from "@/lib/hooks/use-categories";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/formatters";
import { Header } from "@/components/layout/Header";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { ProductSpecifications } from "@/components/product/ProductSpecifications";
import { ProductBreadcrumbs } from "@/components/product/ProductBreadcrumbs";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import { ShoppingCart, Heart, Share2, Check, AlertCircle, Truck, Shield, RotateCcw } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import Link from "next/link";

function ProductDetailSkeleton() {
  return (
    <div className="flex-1 bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = (params?.id as string) || "";
  
  // Redirect if no ID
  if (!productId) {
    router.push("/products");
    return null;
  }
  
  const { data: product, isLoading, error } = useProduct(productId);
  const { data: category } = useCategory(product?.category_id || "");
  const addToCart = useAddToCart();
  const { token } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    if (product?.id) {
      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setIsInWishlist(wishlist.includes(product.id));
    }
  }, [product?.id]);

  const handleAddToCart = async () => {
    if (!token) {
      router.push("/login?redirect=/products/" + productId);
      return;
    }

    setIsAdding(true);
    setMessage(null);

    try {
      await addToCart.mutateAsync(
        { product_id: productId, quantity },
        {
          onSuccess: () => {
            setMessage({ type: "success", text: "Товар додано до кошика!" });
            setTimeout(() => setMessage(null), 3000);
          },
        }
      );
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Помилка додавання до кошика",
      });
      setTimeout(() => setMessage(null), 5000);
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="flex-1 bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Продукт не знайдено</h2>
              <p className="text-gray-600 mb-6">Спробуйте вибрати інший товар з каталогу</p>
              <Button asChild>
                <Link href="/products">Перейти до каталогу</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const images = product.image_url ? [product.image_url] : [];
  const isInStock = product.stock > 0;
  const maxQuantity = Math.min(product.stock, 10);

  return (
    <div className="flex-1 bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <ProductBreadcrumbs
          items={[
            { label: "Каталог", href: "/products" },
            ...(category ? [{ label: category.name, href: `/products?category_id=${category.id}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Images */}
          <div>
            <ProductImageGallery images={images} productName={product.name} />
          </div>

          {/* Right Column - Product Info */}
          <div className="space-y-6">
            {/* Brand & SKU */}
            <div className="space-y-2">
              {product.brand && (
                <p className="text-sm text-gray-600 font-medium">{product.brand}</p>
              )}
              {product.sku && (
                <p className="text-xs text-gray-500">Артикул: {product.sku}</p>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight tracking-tight">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-4 pt-2">
              <span className="text-4xl font-bold text-gray-900 tracking-tight">
                {formatPrice(product.price)}
              </span>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2.5 pt-1">
              {isInStock ? (
                <>
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                  <span className="text-green-700 font-semibold text-sm">
                    В наявності ({product.stock} шт.)
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                  <span className="text-red-700 font-semibold text-sm">Немає в наявності</span>
                </>
              )}
            </div>

            {/* Description */}
            <div className="prose max-w-none pt-2">
              <p className="text-gray-600 leading-relaxed whitespace-pre-line text-base">
                {product.description}
              </p>
            </div>

            {/* Quantity Selector */}
            {isInStock && (
              <div className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-200/60 shadow-sm">
                <label className="font-semibold text-gray-900 whitespace-nowrap">Кількість:</label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    -
                  </Button>
                  <span className="w-16 text-center font-semibold text-gray-900">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    disabled={quantity >= maxQuantity}
                  >
                    +
                  </Button>
                </div>
                <span className="text-sm text-gray-500 ml-auto whitespace-nowrap">
                  Макс. {maxQuantity} шт.
                </span>
              </div>
            )}

            {/* Message */}
            {message && (
              <div
                className={`p-4 rounded-lg flex items-center gap-2 ${
                  message.type === "success"
                    ? "bg-green-50 text-green-800 border border-green-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {message.type === "success" ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={!isInStock || isAdding || addToCart.isPending}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {!isInStock
                  ? "Немає в наявності"
                  : isAdding || addToCart.isPending
                  ? "Додавання..."
                  : "Додати до кошика"}
              </Button>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: product.name,
                        text: product.description,
                        url: window.location.href,
                      }).catch(() => {});
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      setMessage({ type: "success", text: "Посилання скопійовано!" });
                      setTimeout(() => setMessage(null), 2000);
                    }
                  }}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Поділитися
                </Button>
                <Button
                  variant={isInWishlist ? "default" : "outline"}
                  className="w-full"
                  onClick={() => {
                    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
                    const wasInWishlist = wishlist.includes(product.id);
                    
                    if (wasInWishlist) {
                      const updated = wishlist.filter((id: string) => id !== product.id);
                      localStorage.setItem("wishlist", JSON.stringify(updated));
                      setIsInWishlist(false);
                      setMessage({ type: "success", text: "Видалено з обраного" });
                    } else {
                      wishlist.push(product.id);
                      localStorage.setItem("wishlist", JSON.stringify(wishlist));
                      setIsInWishlist(true);
                      setMessage({ type: "success", text: "Додано в обране" });
                    }
                    setTimeout(() => setMessage(null), 2000);
                  }}
                >
                  <Heart className={`w-4 h-4 mr-2 ${isInWishlist ? "fill-current" : ""}`} />
                  {isInWishlist ? "В обраному" : "В обране"}
                </Button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-gray-200/60">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Truck className="w-5 h-5 text-primary flex-shrink-0" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Швидка доставка</p>
                  <p className="text-xs text-gray-500 mt-0.5">1-3 дні по Україні</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Shield className="w-5 h-5 text-primary flex-shrink-0" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Гарантія</p>
                  <p className="text-xs text-gray-500 mt-0.5">Офіційна гарантія</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <RotateCcw className="w-5 h-5 text-primary flex-shrink-0" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Повернення</p>
                  <p className="text-xs text-gray-500 mt-0.5">14 днів на повернення</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications */}
        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="mt-12">
            <ProductSpecifications specifications={product.specifications} />
          </div>
        )}

        {/* Related Products Section */}
        {product.category_id && (
          <RelatedProducts categoryId={product.category_id} currentProductId={product.id} />
        )}
      </div>
    </div>
  );
}
