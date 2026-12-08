import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, getCategories, getCategory, getProducts, type SortKey } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/catalog/types";
import { ShopControls } from "@/components/shop/ShopControls";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";

export const metadata: Metadata = { title: "Shop" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const many = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const num = (v?: string) => (v && !Number.isNaN(+v) ? +v : undefined);

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const catParam = one(sp.category);
  const category = catParam && getCategory(catParam) ? (catParam as CategorySlug) : undefined;
  const q = one(sp.q);
  const products = await getProducts({
    category,
    search: q,
    sort: one(sp.sort) as SortKey,
    brands: many(sp.brand),
    inStock: one(sp.stock) === "1",
    minPrice: num(one(sp.min)),
    maxPrice: num(one(sp.max)),
  });
  const cat = category ? getCategory(category) : undefined;
  const filterKey = JSON.stringify(sp);

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1600px]">
        <p className="eyebrow mb-4 text-terracotta">{cat?.tagline ?? "Everything in the house"}</p>
        <h1 className="text-display font-serif">
          {q ? <>“{q}”</> : cat ? cat.name : <>The <span className="italic">shop</span></>}
        </h1>
        <p className="mb-10 mt-4 text-sm text-stone">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
          {q && (<> · <Link href="/shop" className="link-draw text-espresso">Clear search</Link></>)}
        </p>
        <Suspense>
          <ShopControls categories={getCategories()} brands={await getBrands(category)} />
        </Suspense>
        <ShopGrid products={products} filterKey={filterKey} />
        <RecentlyViewed className="mt-32" />
      </div>
    </div>
  );
}
