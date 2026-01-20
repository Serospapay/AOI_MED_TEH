"use client";

import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Award, Truck, HeadphonesIcon } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 bg-[#fafafa]">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-900 tracking-tight relative inline-block w-full">
              Про MedTech Future
              <span className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
            </h1>
            
            <div className="prose max-w-none mb-12">
              <p className="text-lg text-gray-700 mb-6">
                MedTech Future — це сучасний інтернет-магазин медичної техніки та обладнання нового покоління. 
                Ми спеціалізуємося на постачанні професійного медичного обладнання для лікувальних закладів, 
                клінік та приватних практик по всій Україні.
              </p>
              
              <h2 className="text-2xl font-bold mt-8 mb-4 relative">
                Наша місія
                <span className="absolute -bottom-1 left-0 w-16 h-0.5 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
              </h2>
              <p className="text-gray-700 mb-6 text-lg leading-relaxed">
                Забезпечити медичні заклади України сучасним, якісним та надійним обладнанням, 
                яке допомагає лікарям рятувати життя та покращувати якість медичної допомоги.
              </p>

              <h2 className="text-2xl font-bold mt-8 mb-4 relative">
                Чому обирають нас
                <span className="absolute -bottom-1 left-0 w-20 h-0.5 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
              </h2>
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Award className="w-8 h-8 text-primary" />
                      <CardTitle>Якість</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">
                      Тільки сертифікована медична техніка від перевірених виробників з відповідністю 
                      міжнародним стандартам якості.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Shield className="w-8 h-8 text-primary" />
                      <CardTitle>Гарантія</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">
                      Офіційна гарантія на всі товари, професійне обслуговування та технічна підтримка 
                      протягом усього терміну експлуатації.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Truck className="w-8 h-8 text-primary" />
                      <CardTitle>Доставка</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">
                      Швидка доставка по всій Україні, можливість самовивозу зі складу, 
                      а також доставка та встановлення обладнання.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <HeadphonesIcon className="w-8 h-8 text-primary" />
                      <CardTitle>Підтримка</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">
                      Професійна консультація, навчання персоналу, технічна підтримка 24/7 
                      та постійний супровід після покупки.
                    </p>
                  </CardContent>
                </Card>
              </div>

              <h2 className="text-2xl font-bold mt-12 mb-4">Контакти</h2>
              <p className="text-gray-700 mb-4">
                Зв'яжіться з нами для отримання додаткової інформації або консультації:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Email: info@medtechfuture.com</li>
                <li>Телефон: +380 (44) 123-45-67</li>
                <li>Адреса: м. Київ, вул. Медична, 1</li>
                <li>Графік роботи: Пн-Пт 9:00-18:00</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
