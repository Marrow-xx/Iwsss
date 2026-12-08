import type { OrderStatus } from "./types";

export const statusLabel: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Packing",
  SHIPPED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const statusTone = (s: OrderStatus) =>
  s === "PENDING_PAYMENT" ? "bg-sand" : s === "CANCELLED" || s === "REFUNDED" ? "bg-burgundy/10 text-burgundy" : s === "DELIVERED" ? "bg-espresso/10" : "bg-olive/15 text-olive";
