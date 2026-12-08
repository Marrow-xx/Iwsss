import { NextResponse, type NextRequest } from "next/server";
import { getProduct, getProducts, getCategory, type SortKey } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/catalog/types";

/** GET /api/products?q=&category=&sort=&limit=  or  ?slugs=a,b */
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  // ?slugs=a,b,c returns those products in that order (recently viewed, wishlist)
  const slugs = sp.get("slugs");
  if (slugs !== null) {
    const products = slugs.split(",").slice(0, 50).map((s) => getProduct(s)).filter(Boolean);
    return NextResponse.json({ products });
  }
  const category = sp.get("category");
  const products = getProducts({
    search: sp.get("q") ?? undefined,
    category: category && getCategory(category) ? (category as CategorySlug) : undefined,
    sort: (sp.get("sort") as SortKey) ?? undefined,
    limit: Math.min(Number(sp.get("limit")) || 48, 100),
  });
  return NextResponse.json({ products });
}
