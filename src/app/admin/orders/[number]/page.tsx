import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findOrderByNumber } from "@/lib/orders/repository";
import { statusLabel, statusTone } from "@/lib/orders/labels";
import { formatGHS } from "@/lib/money";
import { cn } from "@/lib/cn";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";

export const metadata = { title: "Order" };
const dt = new Intl.DateTimeFormat("en-GH", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Accra" });

export default async function AdminOrder({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const o = await findOrderByNumber(number);
  if (!o) notFound();
  const a = o.shippingAddress;
  const tel = o.phone.replace(/\s/g, "");

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-8">
        <div>
          <Link href="/admin/orders" className="eyebrow text-stone hover:text-espresso">← All orders</Link>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <h1 className="font-serif text-4xl md:text-5xl">{o.number}</h1>
            <span className={cn("eyebrow rounded-full px-3 py-1.5", statusTone(o.status))}>{statusLabel[o.status]}</span>
          </div>
          <p className="mt-2 text-sm text-stone">Placed {dt.format(new Date(o.createdAt))}{o.userId ? " · customer has an account" : " · guest checkout"}</p>
        </div>

        <section>
          <h2 className="eyebrow mb-4">Items</h2>
          <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
            {o.items.map((i) => (
              <li key={i.productId + i.variantId} className="flex items-center gap-4 py-3">
                <span className="product-tile relative h-16 w-14 shrink-0">
                  <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" unoptimized={i.image.endsWith(".svg")} />
                </span>
                <span className="flex-1">
                  <span className="block">{i.name}</span>
                  <span className="text-sm text-stone">{[i.variantName, `${i.quantity} × ${formatGHS(i.unitPrice)}`].filter(Boolean).join(" · ")}</span>
                </span>
                <span className="tabular-nums">{formatGHS(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-4 max-w-xs space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatGHS(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>{o.delivery.label}</dt><dd className="tabular-nums">{o.deliveryFee ? formatGHS(o.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-espresso/15 pt-2 font-serif text-xl"><dt>Total</dt><dd className="tabular-nums">{formatGHS(o.total)}</dd></div>
          </dl>
        </section>

        <section className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="eyebrow mb-3">Deliver to</h2>
            <p className="leading-relaxed">
              {a.fullName}<br />{a.line1}{a.line2 && <><br />{a.line2}</>}<br />{a.city}, {a.region}
              {a.digitalAddress && <><br />GPS {a.digitalAddress}</>}
            </p>
            {a.notes && <p className="mt-3 border-l-2 border-terracotta pl-3 text-sm">“{a.notes}”</p>}
          </div>
          <div>
            <h2 className="eyebrow mb-3">Contact</h2>
            <p className="space-y-1">
              <a href={`tel:${tel}`} className="link-draw block">{o.phone}</a>
              <a href={`https://wa.me/${tel.replace(/^0/, "233").replace(/^\+/, "")}`} target="_blank" rel="noreferrer" className="link-draw block">WhatsApp</a>
              <a href={`mailto:${o.email}`} className="link-draw block break-all">{o.email}</a>
            </p>
          </div>
        </section>

        <section>
          <h2 className="eyebrow mb-3">Payments</h2>
          <ul className="space-y-2 text-sm">
            {o.payments.map((p) => (
              <li key={p.reference} className="flex flex-wrap justify-between gap-2 border-b border-espresso/10 pb-2">
                <span>{p.provider === "manual" ? "Recorded by hand" : `Paystack · ${p.method === "card" ? "Card" : "Mobile Money"}`} <span className="text-stone">· {p.reference}</span></span>
                <span className={p.status === "SUCCESS" ? "text-olive" : p.status === "FAILED" ? "text-burgundy" : "text-stone"}>{p.status.toLowerCase()} · {formatGHS(p.amount)}</span>
              </li>
            ))}
          </ul>
        </section>

        {o.history?.length ? (
          <section>
            <h2 className="eyebrow mb-3">History</h2>
            <ol className="space-y-2 border-l border-espresso/15 pl-5 text-sm">
              {o.history.slice().reverse().map((h, i) => (
                <li key={i}>
                  <span className="font-medium">{statusLabel[h.status]}</span> <span className="text-stone">· {dt.format(new Date(h.at))}</span>
                  {h.note && <span className="block text-stone">{h.note}</span>}
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>
      <aside className="lg:col-span-4">
        <div className="bg-cream p-6 lg:sticky lg:top-28">
          <h2 className="eyebrow mb-5">Update order</h2>
          <OrderStatusForm key={o.status + (o.history?.length ?? 0)} number={o.number} status={o.status} />
          <p className="mt-4 text-xs text-stone">The customer sees the new status on their order page and in their account.</p>
        </div>
      </aside>
    </div>
  );
}
