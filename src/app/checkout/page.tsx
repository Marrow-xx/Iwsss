import type { Metadata } from "next";
import { CheckoutForm, type CheckoutPrefill } from "@/components/checkout/CheckoutForm";
import { isTestMode, paystackConfigured } from "@/lib/payments/paystack";
import { currentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await currentUser();
  const prefill: CheckoutPrefill | undefined = user
    ? {
        name: user.name,
        email: user.email,
        phone: user.phone,
        addresses: [...user.addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)).map(({ isDefault: _d, ...a }) => (void _d, a)),
      }
    : undefined;
  return <CheckoutForm paymentsLive={paystackConfigured()} testMode={isTestMode()} prefill={prefill} />;
}
