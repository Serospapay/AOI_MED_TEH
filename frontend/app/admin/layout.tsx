"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import Link from "next/link";
import { Package, FolderTree, ShoppingBag, Users, LogOut, Home, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, token } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    if (user && !user.is_admin) {
      router.push("/");
    }
  }, [token, user, router]);

  if (!token || !user?.is_admin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen sticky top-0">
          <div className="p-6">
            <Link href="/" className="text-2xl font-bold text-gray-900 mb-8 block hover:text-primary transition-colors">
              MedTech Admin
            </Link>
            <nav className="space-y-2">
              <Link
                href="/admin"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <Home className="w-5 h-5" />
                Головна
              </Link>
              <Link
                href="/admin/products"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <Package className="w-5 h-5" />
                Товари
              </Link>
              <Link
                href="/admin/categories"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <FolderTree className="w-5 h-5" />
                Категорії
              </Link>
              <Link
                href="/admin/orders"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                Замовлення
              </Link>
              <Link
                href="/admin/analytics"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <BarChart3 className="w-5 h-5" />
                Аналітика
              </Link>
              <div className="pt-4 border-t">
                <Button variant="ghost" asChild className="w-full justify-start">
                  <Link href="/logout">
                    <LogOut className="w-5 h-5 mr-3" />
                    Вийти
                  </Link>
                </Button>
              </div>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
