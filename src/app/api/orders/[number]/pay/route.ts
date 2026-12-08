import { NextResponse, type NextRequest } from "next/server";
import crypto from "crypto";
import { findOrderByNumber, updateOrder } from "@/lib/orders/repository";
import { initializePayment, paystackConfigured } from "@/lib/payments/paystack";

/** POST /api/orders/:number/pay { t } starts a fresh payment for an unpaid order. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const { t } = await req.json().catch(() => ({}));
  const order = await findOrderByNumber(number);
  if (!order || order.accessToken !== t) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status !== "PENDING_PAYMENT") return NextResponse.json({ error: "This order doesn't need payment." }, { status: 409 });
  if (!paystackConfigured()) return NextResponse.json({ error: "Online payment isn't switched on yet." }, { status: 503 });

  const method = order.payments.at(-1)?.method ?? "mobile_money";
  const reference = `${number}-${crypto.randomBytes(4).toString("hex")}`;
  await updateOrder(number, (o) => ({ ...o, payments: [...o.payments, { provider: "paystack", reference, method, status: "INITIATED", amount: o.total }] }));
  try {
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
    const { authorizationUrl } = await initializePayment({
      email: order.email, amount: order.total, reference, method,
      callbackUrl: `${origin}/checkout/complete?order=${number}&t=${order.accessToken}`,
      metadata: { order_number: number },
    });
    return NextResponse.json({ redirect: authorizationUrl });
  } catch {
    return NextResponse.json({ error: "We couldn't reach the payment provider. Please try again shortly." }, { status: 502 });
  }
}
