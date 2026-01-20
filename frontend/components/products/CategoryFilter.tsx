"use client";

import { Category } from "@/types/category";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategoryId: string | undefined;
  onSelect: (categoryId: string | undefined) => void;
}

export function CategoryFilter({ categories, selectedCategoryId, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategoryId === undefined ? "default" : "outline"}
        size="sm"
        onClick={() => onSelect(undefined)}
        className={cn(
          "rounded-full font-medium transition-all duration-300",
          selectedCategoryId === undefined && "bg-gradient-to-r from-primary to-primary/90 text-white shadow-md shadow-primary/30"
        )}
      >
        Всі товари
      </Button>
      {categories.map((category) => (
        <Button
          key={category.id}
          variant={selectedCategoryId === category.id ? "default" : "outline"}
          size="sm"
          onClick={() => onSelect(category.id)}
          className={cn(
            "rounded-full font-medium transition-all duration-300",
            selectedCategoryId === category.id && "bg-gradient-to-r from-primary to-primary/90 text-white shadow-md shadow-primary/30"
          )}
        >
          {category.name}
        </Button>
      ))}
    </div>
  );
}
