import Link from "next/link";
import { listOrders } from "@/lib/orders/repository";
import { statusLabel, statusTone } from "@/lib/orders/labels";
import type { OrderStatus } from "@/lib/orders/types";
import { formatGHS } from "@/lib/money";
import { cn } from "@/lib/cn";

export const metadata = { title: "Orders" };
const dateFmt = new Intl.DateTimeFormat("en-GH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Accra" });

const filters: { id: string; label: string; match: (s: OrderStatus) => boolean }[] = [
  { id: "", label: "All", match: () => true },
  { id: "to-pack", label: "To pack", match: (s) => s === "PAID" || s === "PROCESSING" },
  { id: "PENDING_PAYMENT", label: "Awaiting payment", match: (s) => s === "PENDING_PAYMENT" },
  { id: "SHIPPED", label: "On its way", match: (s) => s === "SHIPPED" },
  { id: "DELIVERED", label: "Delivered", match: (s) => s === "DELIVERED" },
  { id: "CANCELLED", label: "Cancelled", match: (s) => s === "CANCELLED" || s === "REFUNDED" },
];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "", q = "" } = await searchParams;
  const f = filters.find((x) => x.id === status) ?? filters[0];
  const term = q.trim().toLowerCase();
  const all = await listOrders();
  const orders = all.filter((o) => f.match(o.status)).filter((o) => !term || [o.number, o.email, o.phone, o.shippingAddress.fullName].some((s) => s.toLowerCase().includes(term)));

  return (
    <div>
      <h1 className="font-serif text-5xl md:text-6xl">Orders</h1>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {filters.map((x) => {
          const n = all.filter((o) => x.match(o.status)).length;
          return (
            <Link key={x.id} href={x.id ? `/admin/orders?status=${x.id}` : "/admin/orders"} className={cn("eyebrow rounded-full border px-4 py-2", f.id === x.id ? "border-espresso bg-espresso text-ivory" : "border-espresso/20 hover:border-espresso")}>
              {x.label} <span className="opacity-60">{n}</span>
            </Link>
          );
        })}
        <form className="ml-auto flex w-full gap-2 sm:w-auto" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Order, name, phone or email" className="min-w-0 flex-1 border border-espresso/20 bg-ivory px-4 py-2.5 sm:w-72" />
        </form>
      </div>
      {orders.length === 0 ? (
        <p className="mt-12 text-stone">No orders here.</p>
      ) : (
        <ul className="mt-6 divide-y divide-espresso/10 border-y border-espresso/10">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.number}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 hover:bg-cream/60 md:grid-cols-[150px_1fr_150px_140px_110px] md:px-2">
                <span className="font-medium">{o.number}</span>
                <span className="text-right tabular-nums md:order-last">{formatGHS(o.total)}</span>
                <span className="truncate text-sm text-stone md:text-base md:text-espresso">{o.shippingAddress.fullName} · {o.shippingAddress.city}</span>
                <span className="text-right text-sm text-stone md:text-left">{dateFmt.format(new Date(o.createdAt))}</span>
                <span><span className={cn("eyebrow rounded-full px-3 py-1 text-[10px]", statusTone(o.status))}>{statusLabel[o.status]}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
