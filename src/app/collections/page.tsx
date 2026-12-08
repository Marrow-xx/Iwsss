import type { Metadata } from "next";
import { collections, collectionProducts } from "@/lib/content/collections";
import { SplitText } from "@/components/motion/SplitText";
import { ExplodedShowcase } from "@/components/collections/ExplodedShowcase";

export const metadata: Metadata = { title: "Collections" };

export const revalidate = 3600;

export default async function CollectionsPage() {
  const sets = await Promise.all(collections.map((c) => collectionProducts(c)));
  return (
    <>
      <section className="px-5 pb-20 pt-32 md:px-10 md:pb-28 md:pt-44">
        <div className="mx-auto max-w-[1600px]">
          <p className="eyebrow mb-6 text-terracotta">Curated sets</p>
          <SplitText as="h1" trigger="load" delay={0.4} text={"Every piece,\ntaken apart"} className="text-display font-serif" lineClasses={[undefined, "italic pl-[8vw]"]} />
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-charcoal">
            Scroll to see each collection come apart, piece by piece, then come back together. Enter one to shop the whole set.
          </p>
        </div>
      </section>
      {collections.map((c, i) => (
        <ExplodedShowcase key={c.slug} def={c} products={sets[i]} index={i} />
      ))}
    </>
  );
}
