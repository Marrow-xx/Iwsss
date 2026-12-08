import { NextResponse, type NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { regions } from "@/lib/delivery";
import { priceCart, PricingError } from "@/lib/orders/pricing";
import { createOrder, newOrderNumber, newToken, updateOrder } from "@/lib/orders/repository";
import type { Order } from "@/lib/orders/types";
import { initializePayment, paystackConfigured } from "@/lib/payments/paystack";
import { currentUser } from "@/lib/auth/session";

const ghPhone = z.string().trim().regex(/^(\+?233|0)[235]\d{8}$/, "Enter a Ghana phone number, e.g. 024 123 4567");

const schema = z.object({
  lines: z.array(z.object({ productId: z.string(), variantId: z.string().optional(), quantity: z.number().int().min(1).max(50) })).min(1).max(50),
  contact: z.object({ email: z.string().trim().email("Enter a valid email"), phone: ghPhone }),
  address: z.object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    phone: ghPhone,
    line1: z.string().trim().min(3, "Enter your street or area").max(120),
    line2: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2, "Enter your town or city").max(60),
    region: z.enum(regions),
    digitalAddress: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{2}-?\d{3,4}-?\d{3,4}$/, "GhanaPost GPS looks like GA-123-4567").optional(),
    notes: z.string().trim().max(300).optional(),
  }),
  delivery: z.enum(["standard", "express", "pickup"]),
  paymentMethod: z.enum(["mobile_money", "card"]),
});

/** POST /api/checkout: validates, re-prices on the server, saves the order, starts payment. */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: parsed.error.flatten().fieldErrors, issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 400 });
  }
  const input = parsed.data;

  let priced;
  try {
    priced = await priceCart(input.lines, input.address.region, input.delivery);
  } catch (e) {
    if (e instanceof PricingError) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }

  const user = await currentUser();
  const now = new Date().toISOString();
  const number = newOrderNumber();
  const reference = `${number}-${crypto.randomBytes(4).toString("hex")}`;
  const order: Order = {
    id: crypto.randomUUID(),
    number,
    accessToken: newToken(),
    email: input.contact.email,
    phone: input.contact.phone,
    userId: user?.id,
    status: "PENDING_PAYMENT",
    items: priced.items,
    subtotal: priced.subtotal,
    deliveryFee: priced.deliveryFee,
    total: priced.total,
    currency: "GHS",
    delivery: priced.delivery,
    shippingAddress: { ...input.address, digitalAddress: input.address.digitalAddress || undefined },
    payments: [{ provider: "paystack", reference, method: input.paymentMethod, status: "INITIATED", amount: priced.total }],
    createdAt: now,
    updatedAt: now,
  };
  await createOrder(order);
  const orderUrl = `/order/${number}?t=${order.accessToken}`;

  if (!paystackConfigured()) {
    // Never pretend a payment happened. The order is saved as awaiting payment.
    return NextResponse.json({ orderUrl, payment: "not-configured" }, { status: 201 });
  }

  try {
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
    const { authorizationUrl } = await initializePayment({
      email: order.email,
      amount: order.total,
      reference,
      method: input.paymentMethod,
      callbackUrl: `${origin}/checkout/complete?order=${number}&t=${order.accessToken}`,
      metadata: { order_number: number },
    });
    return NextResponse.json({ orderUrl, redirect: authorizationUrl }, { status: 201 });
  } catch (e) {
    await updateOrder(number, (o) => ({ ...o, payments: o.payments.map((p) => ({ ...p, status: "FAILED" })) }));
    console.error("Paystack initialize failed", e);
    return NextResponse.json({ orderUrl, payment: "error", error: "We couldn't reach the payment provider. Your order is saved; please try paying again shortly." }, { status: 502 });
  }
}
