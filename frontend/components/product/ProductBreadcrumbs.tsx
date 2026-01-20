"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ProductBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function ProductBreadcrumbs({ items }: ProductBreadcrumbsProps) {
  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
      <Link
        href="/"
        className="hover:text-primary transition-colors duration-300 flex items-center"
      >
        <Home className="w-4 h-4" />
      </Link>
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-primary transition-colors duration-300 font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span className={cn(
              "text-gray-900 font-semibold",
              index === items.length - 1
            )}>
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
