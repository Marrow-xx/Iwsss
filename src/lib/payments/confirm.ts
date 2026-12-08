import "server-only";
import { findOrderByReference, updateOrder } from "@/lib/orders/repository";
import { verifyPayment } from "./paystack";
import { takeStockOnce } from "@/lib/orders/fulfil";

/**
 * Confirms a payment with Paystack itself (never trusting the browser)
 * and marks the order paid only if the amount and currency match.
 * Safe to call more than once (callback page and webhook both use it).
 */
export async function confirmPayment(reference: string) {
  const order = await findOrderByReference(reference);
  if (!order) return { ok: false as const, reason: "not-found" };
  const payment = order.payments.find((p) => p.reference === reference)!;
  if (payment.status === "SUCCESS") return { ok: true as const, order };

  const v = await verifyPayment(reference);
  const paid = v.status === "success" && v.amount === order.total && v.currency === "GHS";
  const status = paid ? "SUCCESS" : v.status === "abandoned" ? "ABANDONED" : v.status === "failed" ? "FAILED" : "INITIATED";

  const updated = await updateOrder(order.number, (o) => ({
    ...o,
    status: paid && o.status === "PENDING_PAYMENT" ? "PAID" : o.status,
    payments: o.payments.map((p) => (p.reference === reference ? { ...p, status, channel: v.channel, verifiedAt: new Date().toISOString() } : p)),
  }));
  if (paid && updated) await takeStockOnce(updated);
  return { ok: paid, order: updated ?? order, reason: paid ? undefined : `payment-${v.status}` };
}
