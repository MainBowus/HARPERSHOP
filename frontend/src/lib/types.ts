import type { Category } from './format';

export interface Profile {
  id: number;
  username: string;
  email: string;
  role: 'player' | 'admin';
  balance: number;
  minecraft: { uuid: string; username: string; linked_at: string } | null;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  category: Category;
  stock: number | null;
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
}

export interface Order {
  id: number;
  product: string | null;
  quantity: number;
  total_price: number;
  status: string;
  delivery_status: string | null;
  created_at: string;
}

export interface WalletTx {
  id: number;
  type: string;
  amount: number;
  balance_after: number;
  description: string | null;
  created_at: string;
}

export interface Payment {
  id: number;
  amount: number;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  qr_image_url: string | null;
  expires_at: string;
  paid_at: string | null;
}
