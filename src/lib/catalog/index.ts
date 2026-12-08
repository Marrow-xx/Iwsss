/**
 * Catalogue access layer. UI code only talks to these functions.
 * Data comes from PostgreSQL (see ./store.ts).
 */
import "server-only";
import { categories } from "./seed-data";
import { allProducts } from "./store";
import type { CategorySlug, Product } from "./types";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export interface ProductQuery {
  category?: CategorySlug;
  search?: string;
  sort?: SortKey;
  limit?: number;
  brands?: string[];
  inStock?: boolean;
  /** pesewas */
  minPrice?: number;
  maxPrice?: number;
}

/** Products customers can see (hidden ones left out). */
const visible = async () => (await allProducts()).filter((p) => !p.hidden && p.images.length > 0);

export function getCategories() {
  return categories;
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export async function getProducts(q: ProductQuery = {}): Promise<Product[]> {
  let list = await visible();
  if (q.category) list = list.filter((p) => p.category === q.category);
  if (q.search) {
    const term = q.search.trim().toLowerCase();
    list = list.filter((p) =>
      [p.name, p.brand, p.description, p.category, ...p.tags, ...p.variants.map((v) => v.name)]
        .filter(Boolean)
        .some((s) => s!.toLowerCase().includes(term)),
    );
  }
  if (q.brands?.length) list = list.filter((p) => p.brand && q.brands!.includes(p.brand));
  if (q.inStock) list = list.filter((p) => totalStock(p) > 0);
  if (q.minPrice != null) list = list.filter((p) => p.price >= q.minPrice!);
  if (q.maxPrice != null) list = list.filter((p) => p.price <= q.maxPrice!);
  switch (q.sort) {
    case "newest": list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    case "price-asc": list.sort((a, b) => a.price - b.price); break;
    case "price-desc": list.sort((a, b) => b.price - a.price); break;
    default: list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.createdAt.localeCompare(a.createdAt));
  }
  return q.limit ? list.slice(0, q.limit) : list;
}

/** Brands available in a category, with counts, for the filter panel. */
export async function getBrands(category?: CategorySlug) {
  const counts = new Map<string, number>();
  for (const p of await visible()) {
    if ((category && p.category !== category) || !p.brand || p.placeholder) continue;
    counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
}

export async function getPriceBounds(category?: CategorySlug) {
  const prices = (await visible()).filter((p) => !category || p.category === category).map((p) => p.price);
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 };
}

export async function getProduct(slug: string) {
  return (await visible()).find((p) => p.slug === slug);
}

/** Looks products up by slug, keeping the order given. */
export async function getProductsBySlug(slugs: string[]) {
  const all = await visible();
  return slugs.map((s) => all.find((p) => p.slug === s)).filter((p): p is Product => !!p);
}

export async function getNewArrivals(limit = 8) {
  return getProducts({ sort: "newest", limit });
}

export async function getFeatured(category?: CategorySlug) {
  return (await visible()).filter((p) => p.featured && (!category || p.category === category));
}

export function totalStock(p: Product) {
  return p.variants.length ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock;
}

export type { Product, Category, CategorySlug } from "./types";
