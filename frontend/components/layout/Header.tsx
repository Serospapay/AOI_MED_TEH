"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { Menu, X, ShoppingCart, Heart } from "lucide-react";

export function Header() {
  const { user, token } = useAuthStore();
  const { cart } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch - only use token after mount
  const isAuthenticated = mounted && token;

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm backdrop-blur-sm bg-white/95">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-gray-900 tracking-tight hover:text-primary transition-colors">
            MedTech Future
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/products" className="text-sm text-gray-700 hover:text-primary font-medium transition-colors">
              Каталог
            </Link>
            {!mounted ? (
              // Placeholder during SSR to prevent hydration mismatch
              <>
                <div className="w-5 h-5" />
                <div className="w-5 h-5" />
              </>
            ) : isAuthenticated ? (
              <>
                <Link href="/wishlist" className="text-gray-600 hover:text-primary relative transition-colors">
                  <Heart className="w-5 h-5" />
                </Link>
                <Link href="/cart" className="text-gray-600 hover:text-gray-900 relative transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  {cart && cart.item_count > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
                <Link href="/orders" className="text-sm text-gray-700 hover:text-primary font-medium transition-colors">
                  Замовлення
                </Link>
                {user?.is_admin && (
                  <Link href="/admin" className="text-sm text-gray-700 hover:text-primary font-medium transition-colors">
                    Адмін
                  </Link>
                )}
                <Link href="/profile" className="text-sm text-gray-700 hover:text-primary font-medium transition-colors">
                  {user?.full_name || user?.email}
                </Link>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/logout">Вийти</Link>
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Увійти</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Реєстрація</Link>
                </Button>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Перемкнути меню"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 space-y-3 border-t pt-4">
            <Link
              href="/products"
              className="block text-gray-700 hover:text-primary py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Каталог
            </Link>
            {!mounted ? null : isAuthenticated ? (
              <>
                <Link
                  href="/wishlist"
                  className="block text-gray-700 hover:text-primary py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Обране
                </Link>
                <Link
                  href="/cart"
                  className="block text-gray-700 hover:text-primary py-2 relative"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Кошик
                  {cart && cart.item_count > 0 && (
                    <span className="ml-2 bg-primary text-white text-xs rounded-full px-2 py-0.5">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
                <Link
                  href="/orders"
                  className="block text-gray-700 hover:text-primary py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Замовлення
                </Link>
                <div className="pt-2 border-t">
                  <p className="text-sm text-gray-600 mb-2">{user?.full_name || user?.email}</p>
                  <Button variant="outline" size="sm" asChild className="w-full">
                    <Link href="/logout" onClick={() => setMobileMenuOpen(false)}>
                      Вийти
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-2 pt-2 border-t">
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Увійти
                  </Link>
                </Button>
                <Button size="sm" asChild className="w-full">
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    Реєстрація
                  </Link>
                </Button>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
