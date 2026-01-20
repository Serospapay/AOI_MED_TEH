export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category_id: string;
  image_url?: string;
  stock: number;
  sku?: string;
  brand?: string;
  specifications?: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ProductFilters {
  page?: number;
  page_size?: number;
  category_id?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  is_active?: boolean;
}

export interface ProductCreate {
  name: string;
  description: string;
  price: number;
  category_id: string;
  image_url?: string;
  stock: number;
  sku?: string;
  brand?: string;
  specifications?: Record<string, any>;
}

export interface ProductUpdate {
  name?: string;
  description?: string;
  price?: number;
  category_id?: string;
  image_url?: string;
  stock?: number;
  sku?: string;
  brand?: string;
  specifications?: Record<string, any>;
  is_active?: boolean;
}
