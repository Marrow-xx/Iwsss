import { redirect } from "next/navigation";
import { findOrderByNumber } from "@/lib/orders/repository";
import { confirmPayment } from "@/lib/payments/confirm";
import { paystackConfigured } from "@/lib/payments/paystack";

export const dynamic = "force-dynamic";

/**
 * Paystack sends the customer back here. We ask Paystack directly
 * whether the payment succeeded, then show the order page.
 */
export default async function CheckoutComplete({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const reference = sp.reference ?? sp.trxref;
  const order = sp.order ? await findOrderByNumber(sp.order) : undefined;
  if (!order || order.accessToken !== sp.t) redirect("/");
  if (reference && paystackConfigured() && order.payments.some((p) => p.reference === reference)) {
    try {
      await confirmPayment(reference);
    } catch (e) {
      console.error("Payment verification failed", e);
    }
  }
  redirect(`/order/${order.number}?t=${order.accessToken}`);
}
