import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getCategory, getProducts, type SortKey } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/catalog/types";
import { ShopControls } from "@/components/shop/ShopControls";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const category = sp.category && getCategory(sp.category) ? (sp.category as CategorySlug) : undefined;
  const products = getProducts({ category, search: sp.q, sort: sp.sort as SortKey });
  const cat = category ? getCategory(category) : undefined;

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1600px]">
        <p className="eyebrow mb-4 text-terracotta">{cat?.tagline ?? "Everything in the house"}</p>
        <h1 className="text-display font-serif">
          {sp.q ? <>“{sp.q}”</> : cat ? cat.name : <>The <span className="italic">shop</span></>}
        </h1>
        <p className="mb-10 mt-4 text-sm text-stone">
          {products.length} {products.length === 1 ? "piece" : "pieces"}
          {sp.q && (
            <> · <Link href="/shop" className="link-draw text-espresso">Clear search</Link></>
          )}
        </p>
        <Suspense>
          <ShopControls categories={getCategories()} />
        </Suspense>
        {products.length === 0 ? (
          <p className="py-24 text-center font-serif text-3xl italic text-stone">Nothing here yet. Try another search.</p>
        ) : (
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-3 md:gap-x-8 xl:grid-cols-4">
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} priority={i < 4} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
