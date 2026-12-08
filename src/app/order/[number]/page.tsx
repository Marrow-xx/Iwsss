import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { findOrderByNumber } from "@/lib/orders/repository";
import type { OrderStatus } from "@/lib/orders/types";
import { formatGHS } from "@/lib/money";
import { paystackConfigured } from "@/lib/payments/paystack";
import { SplitText } from "@/components/motion/SplitText";
import { PayAgain } from "@/components/checkout/PayAgain";
import { ButtonLink } from "@/components/ui/Button";
import { currentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

const steps: { key: OrderStatus; label: string }[] = [
  { key: "PENDING_PAYMENT", label: "Placed" },
  { key: "PAID", label: "Paid" },
  { key: "PROCESSING", label: "Packing" },
  { key: "SHIPPED", label: "On its way" },
  { key: "DELIVERED", label: "Delivered" },
];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ number }, { t }] = await Promise.all([params, searchParams]);
  const order = await findOrderByNumber(number);
  if (!order) notFound();
  // The secret link works for anyone; otherwise the owner (or the store owner) must be signed in.
  if (order.accessToken !== t) {
    const user = await currentUser();
    const allowed = user && ((order.userId && order.userId === user.id) || user.role === "ADMIN");
    if (!allowed) notFound();
  }

  const paid = order.status !== "PENDING_PAYMENT" && order.status !== "CANCELLED";
  const last = order.payments.at(-1);
  const stepIndex = Math.max(0, steps.findIndex((s) => s.key === order.status));
  const a = order.shippingAddress;

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1200px]">
        <p className="eyebrow mb-4 text-terracotta">Order {order.number}</p>
        {paid ? (
          <SplitText as="h1" trigger="load" text={"Thank you.\nIt's on its way soon"} className="text-headline font-serif" lineClasses={[undefined, "italic"]} />
        ) : (
          <SplitText as="h1" trigger="load" text={"Order saved,\nawaiting payment"} className="text-headline font-serif" lineClasses={[undefined, "italic"]} />
        )}

        <div className="mt-8 max-w-xl text-charcoal">
          {paid && <p>We've received your payment of <strong>{formatGHS(order.total)}</strong>. A receipt is on its way to {order.email}.</p>}
          {!paid && last?.status === "FAILED" && <p>Your last payment attempt didn't go through. Nothing was charged. You can try again below.</p>}
          {!paid && last?.status === "ABANDONED" && <p>The payment was cancelled before it finished. Nothing was charged.</p>}
          {!paid && last?.status === "INITIATED" && paystackConfigured() && <p>We haven't received confirmation of your payment yet. If you approved it on your phone, this page will update shortly; refresh in a minute.</p>}
          {!paid && !paystackConfigured() && <p>Online payment isn't switched on yet, so nothing has been charged. Your order is saved and we'll contact you on {order.phone} to arrange payment.</p>}
          <p className="mt-3 text-sm text-stone">Keep this page's link to check your order later.</p>
        </div>
        {!paid && paystackConfigured() && <div className="mt-8"><PayAgain number={order.number} token={order.accessToken} /></div>}

        {/* Progress */}
        <ol className="mt-14 grid grid-cols-5 gap-2" aria-label="Order progress">
          {steps.map((s, i) => {
            const done = paid ? i <= stepIndex : i === 0;
            return (
              <li key={s.key} className="text-center">
                <span className={`block h-1 ${done ? "bg-espresso" : "bg-espresso/15"}`} />
                <span className={`eyebrow mt-3 block ${done ? "text-espresso" : "text-stone"}`}>{s.label}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <ul className="divide-y divide-espresso/10 border-y border-espresso/10 lg:col-span-7">
            {order.items.map((i) => (
              <li key={`${i.productId}${i.variantId}`} className="flex items-center gap-5 py-5">
                <span className="product-tile relative h-24 w-20 shrink-0">
                  <Image src={i.image} alt="" fill sizes="80px" className="object-contain p-2" unoptimized={i.image.endsWith(".svg")} />
                </span>
                <span className="flex-1">
                  <span className="block font-serif text-xl">{i.name}</span>
                  <span className="text-sm text-stone">{i.variantName ? `${i.variantName} · ` : ""}Qty {i.quantity}</span>
                </span>
                <span className="tabular-nums">{formatGHS(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-8 lg:col-span-5">
            <dl className="space-y-3 bg-cream p-6 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatGHS(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>{order.delivery.label}</dt><dd>{order.deliveryFee ? formatGHS(order.deliveryFee) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-espresso/15 pt-3 font-serif text-2xl"><dt>Total</dt><dd>{formatGHS(order.total)}</dd></div>
              <div className="flex justify-between text-stone"><dt>Payment</dt><dd>{last?.method === "card" ? "Card" : "Mobile Money"} · {paid ? "Paid" : "Not paid"}</dd></div>
            </dl>
            <div className="text-sm leading-relaxed">
              <p className="eyebrow mb-3">{order.delivery.method === "pickup" ? "Pick up" : "Delivering to"}</p>
              <p>{a.fullName}<br />{a.line1}{a.line2 ? <><br />{a.line2}</> : null}<br />{a.city}, {a.region}{a.digitalAddress ? <><br />{a.digitalAddress}</> : null}<br />{a.phone}</p>
              <p className="mt-3 text-stone">Estimated: {order.delivery.eta}</p>
            </div>
          </div>
        </div>
        <ButtonLink href="/shop" variant="outline" className="mt-16">Continue shopping</ButtonLink>
      </div>
    </div>
  );
}
