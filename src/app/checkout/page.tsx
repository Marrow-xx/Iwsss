import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { isTestMode, paystackConfigured } from "@/lib/payments/paystack";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return <CheckoutForm paymentsLive={paystackConfigured()} testMode={isTestMode()} />;
}
