import Link from "next/link";
import { allProducts } from "@/lib/catalog/store";
import { totalStock } from "@/lib/catalog";
import { listOrders } from "@/lib/orders/repository";
import { formatGHS } from "@/lib/money";
import { Thumb } from "@/components/admin/Thumb";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Overview" };

export default async function AdminHome() {
  const products = await allProducts();
  const orders = await listOrders();
  const paidStatuses = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];
  const paid = orders.filter((o) => paidStatuses.includes(o.status));
  const thirty = Date.now() - 30 * 864e5;
  const revenue30 = paid.filter((o) => new Date(o.createdAt).getTime() > thirty).reduce((n, o) => n + o.total, 0);
  const toPack = orders.filter((o) => o.status === "PAID" || o.status === "PROCESSING");
  const awaiting = orders.filter((o) => o.status === "PENDING_PAYMENT");
  const low = products.filter((p) => !p.hidden && totalStock(p) <= 2).sort((a, b) => totalStock(a) - totalStock(b));

  const stats = [
    { label: "To pack and send", value: toPack.length, href: "/admin/orders?status=to-pack" },
    { label: "Awaiting payment", value: awaiting.length, href: "/admin/orders?status=PENDING_PAYMENT" },
    { label: "Sales, last 30 days", value: formatGHS(revenue30), href: "/admin/orders" },
    { label: "Products on sale", value: products.filter((p) => !p.hidden).length, href: "/admin/products" },
  ];

  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl md:text-6xl">Overview</h1>
        <ButtonLink href="/admin/products/new" arrow>Add a product</ButtonLink>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block h-full bg-cream p-5 transition-colors hover:bg-sand md:p-7">
              <span className="block font-serif text-3xl tabular-nums md:text-4xl">{s.value}</span>
              <span className="eyebrow mt-3 block text-stone">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-serif text-3xl">Latest orders</h2>
          {orders.length === 0 ? <p className="text-stone">No orders yet.</p> : (
            <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.number}`} className="flex items-center justify-between gap-4 py-3 hover:text-terracotta">
                    <span><span className="font-medium">{o.number}</span> <span className="text-sm text-stone">· {o.shippingAddress.fullName}</span></span>
                    <span className="text-sm tabular-nums">{formatGHS(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-4 font-serif text-3xl">Running low</h2>
          {low.length === 0 ? <p className="text-stone">Everything has at least 3 in stock.</p> : (
            <ul className="divide-y divide-espresso/10 border-y border-espresso/10">
              {low.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 py-2 hover:text-terracotta">
                    <Thumb image={p.images[0]} size={36} />
                    <span className="flex-1 truncate">{p.name}</span>
                    <span className={totalStock(p) === 0 ? "text-sm text-burgundy" : "text-sm"}>{totalStock(p) === 0 ? "Sold out" : `${totalStock(p)} left`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
