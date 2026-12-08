"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog/types";

/** Loads products for a list of slugs from the API, keeping order. */
export function useProductsBySlug(slugs: string[]) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const key = slugs.join(",");
  useEffect(() => {
    if (!key) return setProducts([]);
    const ctrl = new AbortController();
    fetch(`/api/products?slugs=${encodeURIComponent(key)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => setProducts(d.products))
      .catch(() => {});
    return () => ctrl.abort();
  }, [key]);
  return products;
}
