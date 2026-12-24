export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "pending" | "verified" | "rejected" | "suspended";
export type SubscriptionStatus = "pending" | "active" | "expired" | "cancelled";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready"
  | "completed"
  | "cancelled";
export type PaymentStatus = "pending" | "confirmed" | "failed";
export type NotificationType = "general" | "promo" | "order" | "loyalty";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  nim: string | null;
  ktm_url: string | null;
  rejected_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  location_id: string | null;
  is_active: boolean;
  rating: number;
  total_reviews: number;
  qris_url: string | null;
  qris_valid: boolean;
  qris_merchant: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  icon_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  notes: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  store_id: string;
  total_amount: number;
  status: OrderStatus;
  payment_proof: string | null;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
}

export interface SellerSubscription {
  id: string;
  user_id: string;
  plan_name: string;
  price: number;
  started_at: string | null;
  expires_at: string | null;
  payment_proof: string | null;
  status: SubscriptionStatus;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  store_id: string;
  order_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface LoyaltyPoint {
  id: string;
  user_id: string;
  points: number;
  description: string;
  order_id: string | null;
  created_at: string;
}
