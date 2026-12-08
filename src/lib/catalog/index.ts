/**
 * Catalogue access layer. UI code only talks to these functions.
 * Today they read the seed data; in phase 8 they switch to Prisma
 * queries with the same signatures, so no component changes.
 */
import { categories, products } from "./seed-data";
import type { CategorySlug, Product } from "./types";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export interface ProductQuery {
  category?: CategorySlug;
  search?: string;
  sort?: SortKey;
  limit?: number;
}

export function getCategories() {
  return categories;
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getProducts(q: ProductQuery = {}): Product[] {
  let list = products.slice();
  if (q.category) list = list.filter((p) => p.category === q.category);
  if (q.search) {
    const term = q.search.trim().toLowerCase();
    list = list.filter((p) =>
      [p.name, p.brand, p.description, p.category, ...p.tags, ...p.variants.map((v) => v.name)]
        .filter(Boolean)
        .some((s) => s!.toLowerCase().includes(term)),
    );
  }
  switch (q.sort) {
    case "newest": list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    case "price-asc": list.sort((a, b) => a.price - b.price); break;
    case "price-desc": list.sort((a, b) => b.price - a.price); break;
    default: list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }
  return q.limit ? list.slice(0, q.limit) : list;
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getNewArrivals(limit = 8) {
  return getProducts({ sort: "newest", limit });
}

export function getFeatured(category?: CategorySlug) {
  return products.filter((p) => p.featured && (!category || p.category === category));
}

export function totalStock(p: Product) {
  return p.variants.length ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock;
}

export type { Product, Category, CategorySlug } from "./types";
