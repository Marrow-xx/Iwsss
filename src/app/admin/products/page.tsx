import Link from "next/link";
import { allProducts } from "@/lib/catalog/store";
import { getCategories, totalStock } from "@/lib/catalog";
import { formatGHS } from "@/lib/money";
import { cn } from "@/lib/cn";
import { Thumb } from "@/components/admin/Thumb";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; show?: string }> }) {
  const { q = "", category = "", show = "" } = await searchParams;
  const cats = getCategories();
  const term = q.trim().toLowerCase();
  const list = (await allProducts())
    .filter((p) => !category || p.category === category)
    .filter((p) => !term || [p.name, p.brand, ...p.tags].filter(Boolean).some((s) => s!.toLowerCase().includes(term)))
    .filter((p) => (show === "hidden" ? p.hidden : show === "low" ? totalStock(p) <= 2 : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl md:text-6xl">Products</h1>
        <ButtonLink href="/admin/products/new" arrow>Add a product</ButtonLink>
      </div>
      <form className="mt-8 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Search by name, brand or tag" className="min-w-0 flex-1 border border-espresso/20 bg-ivory px-4 py-3" />
        <select name="category" defaultValue={category} className="border border-espresso/20 bg-ivory px-4 py-3">
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select name="show" defaultValue={show} className="border border-espresso/20 bg-ivory px-4 py-3">
          <option value="">All</option>
          <option value="low">Low stock (2 or fewer)</option>
          <option value="hidden">Hidden</option>
        </select>
        <button className="eyebrow bg-espresso px-6 py-3 text-ivory">Filter</button>
      </form>
      <p className="mt-6 text-sm text-stone">{list.length} products</p>
      <ul className="mt-3 divide-y divide-espresso/10 border-y border-espresso/10">
        {list.map((p) => {
          const stock = totalStock(p);
          return (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 py-3 hover:bg-cream/60 md:px-2">
                <Thumb image={p.images[0]} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block truncate text-sm text-stone">{[p.brand, cats.find((c) => c.slug === p.category)?.name, p.variants.length ? `${p.variants.length} options` : ""].filter(Boolean).join(" · ")}</span>
                </span>
                {p.hidden && <span className="eyebrow hidden rounded-full bg-sand px-3 py-1 sm:inline">Hidden</span>}
                <span className={cn("w-20 text-right text-sm", stock === 0 ? "text-burgundy" : stock <= 2 ? "text-terracotta" : "text-stone")}>{stock === 0 ? "Sold out" : `${stock} in stock`}</span>
                <span className="w-24 text-right tabular-nums">{formatGHS(p.price)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
