"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Category } from "@/types/category";
import { X, Filter } from "lucide-react";

interface ProductFiltersProps {
  categories: Category[];
  selectedCategory: string | undefined;
  onCategoryChange: (categoryId: string | undefined) => void;
  minPrice: number | undefined;
  maxPrice: number | undefined;
  onPriceChange: (min: number | undefined, max: number | undefined) => void;
  inStockOnly: boolean;
  onInStockChange: (inStock: boolean) => void;
  onReset: () => void;
}

export function ProductFilters({
  categories,
  selectedCategory,
  onCategoryChange,
  minPrice,
  maxPrice,
  onPriceChange,
  inStockOnly,
  onInStockChange,
  onReset,
}: ProductFiltersProps) {
  const [localMinPrice, setLocalMinPrice] = useState<string>(minPrice?.toString() || "");
  const [localMaxPrice, setLocalMaxPrice] = useState<string>(maxPrice?.toString() || "");

  const hasActiveFilters =
    selectedCategory || minPrice !== undefined || maxPrice !== undefined || inStockOnly;

  const handleMinPriceChange = (value: string) => {
    setLocalMinPrice(value);
    const numValue = value === "" ? undefined : parseFloat(value);
    onPriceChange(numValue, maxPrice);
  };

  const handleMaxPriceChange = (value: string) => {
    setLocalMaxPrice(value);
    const numValue = value === "" ? undefined : parseFloat(value);
    onPriceChange(minPrice, numValue);
  };

  return (
    <Card className="sticky top-24">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2 relative">
            <Filter className="w-5 h-5 text-primary" />
            Фільтри
            <span className="absolute -bottom-1 left-8 w-12 h-0.5 bg-gradient-to-r from-primary to-primary/50 rounded-full"></span>
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onReset} className="h-8 text-gray-600">
              <X className="w-4 h-4 mr-1" />
              Скинути
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Category Filter */}
        <div className="space-y-2">
          <Label htmlFor="category">Категорія</Label>
          <Select
            value={selectedCategory || "all"}
            onValueChange={(value) => onCategoryChange(value === "all" ? undefined : value)}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Всі категорії" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі категорії</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Price Range */}
        <div className="space-y-2">
          <Label>Ціна, грн</Label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="min-price" className="text-xs text-gray-600">
                Від
              </Label>
              <Input
                id="min-price"
                type="number"
                placeholder="0"
                value={localMinPrice}
                onChange={(e) => handleMinPriceChange(e.target.value)}
                min="0"
                step="100"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="max-price" className="text-xs text-gray-600">
                До
              </Label>
              <Input
                id="max-price"
                type="number"
                placeholder="Без обмежень"
                value={localMaxPrice}
                onChange={(e) => handleMaxPriceChange(e.target.value)}
                min="0"
                step="100"
              />
            </div>
          </div>
        </div>

        {/* In Stock Filter */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="in-stock"
              checked={inStockOnly}
              onChange={(e) => onInStockChange(e.target.checked)}
              className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
            />
            <Label htmlFor="in-stock" className="text-sm font-normal cursor-pointer">
              Тільки в наявності
            </Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
