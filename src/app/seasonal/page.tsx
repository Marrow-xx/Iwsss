import type { Metadata } from "next";
import { getProduct } from "@/lib/catalog";
import type { Product } from "@/lib/catalog/types";
import { seasonFor, seasons } from "@/lib/content/seasons";
import { SeasonSwap, type SeasonView } from "@/components/seasonal/SeasonSwap";

export const metadata: Metadata = { title: "Seasonal" };
// Re-evaluate the current season at least daily.
export const revalidate = 3600;

const list = (slugs: string[]) => slugs.map((s) => getProduct(s)).filter((p): p is Product => !!p);

export default async function SeasonalPage({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  const { season } = await searchParams;
  const views: SeasonView[] = seasons.map((s) => ({ season: s, hero: list(s.heroProducts), featured: list(s.featured) }));
  const initial = seasons.some((s) => s.slug === season) ? season! : seasonFor().slug;
  return <SeasonSwap views={views} initial={initial} />;
}
