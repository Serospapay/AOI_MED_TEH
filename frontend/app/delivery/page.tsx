"use client";

import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, CreditCard, Package, Clock } from "lucide-react";

export default function DeliveryPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 bg-[#fafafa]">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-900 tracking-tight relative inline-block w-full">
              Доставка та оплата
              <span className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
            </h1>
            
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Truck className="w-8 h-8 text-primary" />
                    <CardTitle>Доставка</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Доставка по Україні</h3>
                    <p className="text-gray-700 mb-2">
                      Доставка здійснюється перевізниками "Нова Пошта" та "Укрпошта" по всій території України.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Вартість доставки: від 100 грн (залежить від ваги та габаритів)</li>
                      <li>Термін доставки: 1-3 робочих дні</li>
                      <li>Відстеження замовлення: через трек-номер</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">Самовивіз</h3>
                    <p className="text-gray-700 mb-2">
                      Можливий самовивіз з нашого складу в м. Київ.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Адреса: м. Київ, вул. Медична, 1</li>
                      <li>Графік: Пн-Пт 9:00-18:00</li>
                      <li>Безкоштовно</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Доставка та встановлення</h3>
                    <p className="text-gray-700 mb-2">
                      Для великогабаритного обладнання можлива доставка та встановлення нашим спеціалістом.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Вартість: за домовленістю</li>
                      <li>Термін: 3-7 робочих днів</li>
                      <li>Навчання персоналу: включено</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-8 h-8 text-primary" />
                    <CardTitle>Оплата</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Онлайн оплата</h3>
                    <p className="text-gray-700 mb-2">
                      Безпечна оплата банківською карткою через платіжну систему.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Visa, Mastercard</li>
                      <li>Миттєве підтвердження</li>
                      <li>Безпечні транзакції</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Оплата при отриманні</h3>
                    <p className="text-gray-700 mb-2">
                      Оплата готівкою або карткою при отриманні товару.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Доступно для доставки "Нова Пошта"</li>
                      <li>Додаткова комісія: 2%</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Рахунок для юридичних осіб</h3>
                    <p className="text-gray-700 mb-2">
                      Для медичних закладів та організацій можлива оплата за рахунком.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Оплата після отримання рахунку</li>
                      <li>Термін оплати: до 5 робочих днів</li>
                      <li>Знижки для оптових покупок</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Package className="w-8 h-8 text-primary" />
                    <CardTitle>Повернення та обмін</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">
                    Ви маєте право повернути товар протягом 14 днів з моменту покупки, якщо:
                  </p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Товар не використовувався та зберігає товарний вигляд</li>
                    <li>Збережено всі комплектуючі та упаковку</li>
                    <li>Є документи про покупку</li>
                  </ul>
                  <p className="text-gray-700 mt-4">
                    Повернення коштів здійснюється протягом 5 робочих днів.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8 text-primary" />
                    <CardTitle>Графік роботи</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="text-gray-700 space-y-2">
                    <li><strong>Понеділок - П'ятниця:</strong> 9:00 - 18:00</li>
                    <li><strong>Субота:</strong> 10:00 - 16:00</li>
                    <li><strong>Неділя:</strong> Вихідний</li>
                  </ul>
                  <p className="text-gray-700 mt-4">
                    Онлайн замовлення приймаються цілодобово.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
