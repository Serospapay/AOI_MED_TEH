"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorDisplayProps {
  error: Error | unknown;
  onRetry?: () => void;
  title?: string;
}

export function ErrorDisplay({ error, onRetry, title = "Помилка завантаження" }: ErrorDisplayProps) {
  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
      ? error
      : "Невідома помилка";

  return (
    <div className="text-center py-12">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-800 font-semibold mb-2 text-lg">{title}</p>
        <p className="text-red-600 text-sm mb-4">{errorMessage}</p>
        <div className="text-xs text-gray-600 space-y-2 text-left bg-white p-3 rounded border">
          <p className="font-semibold">Перевірте:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Чи запущений backend сервер (http://localhost:8000)</li>
            <li>Чи заповнена база даних (запустіть seed-db.bat)</li>
            <li>Відкрийте консоль браузера (F12) для деталей</li>
            <li>Перевірте чи працює API: http://localhost:8000/api/v1/products</li>
          </ul>
        </div>
        {onRetry && (
          <Button variant="outline" className="mt-4" onClick={onRetry}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Спробувати ще раз
          </Button>
        )}
      </div>
    </div>
  );
}
