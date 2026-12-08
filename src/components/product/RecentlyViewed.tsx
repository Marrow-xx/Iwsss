"use client";
import { useEffect, useState } from "react";
import { useRecent } from "@/lib/cart/recent";
import { useProductsBySlug } from "@/lib/useProductsBySlug";
import { ProductCard } from "./ProductCard";

/** Shows what this visitor looked at recently. Hidden until there is something to show. */
export function RecentlyViewed({ exclude, className }: { exclude?: string; className?: string }) {
  const all = useRecent((s) => s.slugs);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const slugs = mounted ? all.filter((s) => s !== exclude).slice(0, 4) : [];
  const products = useProductsBySlug(slugs);
  if (!products?.length) return null;
  return (
    <section className={className} aria-labelledby="recent-title">
      <h2 id="recent-title" className="text-headline mb-10 font-serif">Recently <span className="italic">viewed</span></h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8">
        {products.map((p) => (<li key={p.id}><ProductCard product={p} /></li>))}
      </ul>
    </section>
  );
}

export function TrackView({ slug }: { slug: string }) {
  const push = useRecent((s) => s.push);
  useEffect(() => push(slug), [slug, push]);
  return null;
}
