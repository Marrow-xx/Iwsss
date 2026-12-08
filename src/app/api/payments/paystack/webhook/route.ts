import { NextResponse, type NextRequest } from "next/server";
import { validWebhookSignature } from "@/lib/payments/paystack";
import { confirmPayment } from "@/lib/payments/confirm";

/**
 * Paystack webhook. Set this URL in the Paystack dashboard:
 *   https://<your-domain>/api/payments/paystack/webhook
 * The signature is checked, then the payment is re-verified with the API.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!validWebhookSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event.event === "charge.success" && event.data?.reference) {
    try {
      await confirmPayment(String(event.data.reference));
    } catch (e) {
      console.error("Webhook confirm failed", e);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
