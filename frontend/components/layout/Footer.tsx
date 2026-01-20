"use client";

import Link from "next/link";
import { useCategories } from "@/lib/hooks/use-categories";

export function Footer() {
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto border-t border-gray-800">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-xl font-bold mb-4">MedTech Future</h3>
            <p className="text-sm">
              Медична техніка та обладнання нового покоління для професійного використання.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Каталог</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white">
                  Всі продукти
                </Link>
              </li>
              {categories.slice(0, 3).map((category) => (
                <li key={category.id}>
                  <Link href={`/products?category_id=${category.id}`} className="hover:text-white">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Інформація</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">
                  Про нас
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-white">
                  Доставка та оплата
                </Link>
              </li>
              <li>
                <Link href="/contacts" className="hover:text-white">
                  Контакти
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Користувач</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/login" className="hover:text-white">
                  Вхід
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white">
                  Реєстрація
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white">
                  Мої замовлення
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} MedTech Future. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
}
