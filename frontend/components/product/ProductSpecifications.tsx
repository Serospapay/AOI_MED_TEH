"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface ProductSpecificationsProps {
  specifications?: Record<string, any>;
}

export function ProductSpecifications({ specifications }: ProductSpecificationsProps) {
  if (!specifications || Object.keys(specifications).length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight relative">
          Технічні характеристики
          <span className="absolute -bottom-2 left-0 w-40 h-1 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="space-y-0">
          {Object.entries(specifications).map(([key, value], index) => (
            <div 
              key={key} 
              className={cn(
                "flex justify-between items-center py-4 border-b border-gray-200/60 last:border-0",
                index % 2 === 0 && "bg-gray-50/30 -mx-6 px-6"
              )}
            >
              <dt className="font-semibold text-gray-900 pr-4 flex-1">{key}</dt>
              <dd className="text-gray-700 text-right flex-1">{String(value)}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
