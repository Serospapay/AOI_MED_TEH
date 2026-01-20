import { Product } from "./product";

export interface CartItem {
  product_id: string;
  quantity: number;
  product_name: string;
  product_price: number;
  product_image?: string;
  subtotal: number;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
  total: number;
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface CartItemInput {
  product_id: string;
  quantity: number;
}
