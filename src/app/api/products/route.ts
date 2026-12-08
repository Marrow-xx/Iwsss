import { NextResponse, type NextRequest } from "next/server";
import { getProducts, getCategory, type SortKey } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/catalog/types";

/** GET /api/products?q=&category=&sort=&limit= */
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category");
  const products = getProducts({
    search: sp.get("q") ?? undefined,
    category: category && getCategory(category) ? (category as CategorySlug) : undefined,
    sort: (sp.get("sort") as SortKey) ?? undefined,
    limit: Math.min(Number(sp.get("limit")) || 48, 100),
  });
  return NextResponse.json({ products });
}
