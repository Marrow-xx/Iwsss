import type { DeliveryMethodId, Region } from "@/lib/delivery";

export type OrderStatus = "PENDING_PAYMENT" | "PAID" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";
export type PaymentStatus = "INITIATED" | "SUCCESS" | "FAILED" | "ABANDONED" | "REFUNDED";
export type PaymentMethod = "mobile_money" | "card";

export interface OrderItem {
  productId: string;
  slug: string;
  variantId?: string;
  name: string;
  variantName?: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  region: Region;
  digitalAddress?: string;
  notes?: string;
}

export interface Payment {
  /** "manual" = recorded by the store owner (cash, MoMo sent directly, etc.) */
  provider: "paystack" | "manual";
  reference: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  channel?: string;
  verifiedAt?: string;
}

export interface Order {
  id: string;
  number: string;
  /** Secret used in the confirmation link so orders can't be guessed */
  accessToken: string;
  email: string;
  phone: string;
  userId?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: "GHS";
  delivery: { method: DeliveryMethodId; label: string; eta: string };
  shippingAddress: ShippingAddress;
  payments: Payment[];
  /** Status changes made in the admin, newest last */
  history?: { at: string; status: OrderStatus; note?: string; by?: string }[];
  /** Set once stock has been taken off for this order */
  stockTaken?: boolean;
  createdAt: string;
  updatedAt: string;
}
