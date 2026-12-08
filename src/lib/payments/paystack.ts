import "server-only";
import crypto from "crypto";
import type { PaymentMethod } from "@/lib/orders/types";

/**
 * Paystack (Ghana): Mobile Money (MTN MoMo, Telecel Cash, AirtelTigo
 * Money) and cards. Docs: https://paystack.com/docs/api/transaction/
 *
 * Needs PAYSTACK_SECRET_KEY. Without it, payments are reported as not
 * configured and nothing is ever marked paid.
 */
const API = "https://api.paystack.co";

export const paystackConfigured = () => !!process.env.PAYSTACK_SECRET_KEY;
export const isTestMode = () => (process.env.PAYSTACK_SECRET_KEY ?? "").startsWith("sk_test_");

function key() {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return k;
}

export async function initializePayment(input: {
  email: string;
  amount: number; // pesewas
  reference: string;
  callbackUrl: string;
  method: PaymentMethod;
  metadata: Record<string, unknown>;
}) {
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: { authorization: `Bearer ${key()}`, "content-type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      amount: String(input.amount),
      currency: "GHS",
      reference: input.reference,
      callback_url: input.callbackUrl,
      channels: [input.method],
      metadata: JSON.stringify(input.metadata),
    }),
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.status) throw new Error(body.message ?? `Paystack error ${res.status}`);
  return { authorizationUrl: body.data.authorization_url as string, reference: body.data.reference as string };
}

export interface VerifiedPayment {
  status: "success" | "failed" | "abandoned" | string;
  amount: number;
  currency: string;
  reference: string;
  channel?: string;
}

export async function verifyPayment(reference: string): Promise<VerifiedPayment> {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { authorization: `Bearer ${key()}` },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.status) throw new Error(body.message ?? `Paystack error ${res.status}`);
  const d = body.data;
  return { status: d.status, amount: Number(d.amount), currency: d.currency, reference: d.reference, channel: d.channel };
}

/** Webhooks are signed with HMAC-SHA512 of the raw body using the secret key. */
export function validWebhookSignature(rawBody: string, signature: string | null) {
  if (!signature || !paystackConfigured()) return false;
  const expected = crypto.createHmac("sha512", key()).update(rawBody).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
