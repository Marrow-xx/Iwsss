import type { Metadata } from "next";
import { getProductsBySlug } from "@/lib/catalog";
import { seasonFor, seasons } from "@/lib/content/seasons";
import { SeasonSwap, type SeasonView } from "@/components/seasonal/SeasonSwap";

export const metadata: Metadata = { title: "Seasonal" };
// Re-evaluate the current season at least daily.
export const revalidate = 3600;


export default async function SeasonalPage({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  const { season } = await searchParams;
  const views: SeasonView[] = await Promise.all(seasons.map(async (s) => ({ season: s, hero: await getProductsBySlug(s.heroProducts), featured: await getProductsBySlug(s.featured) })));
  const initial = seasons.some((s) => s.slug === season) ? season! : seasonFor().slug;
  return <SeasonSwap views={views} initial={initial} />;
}
