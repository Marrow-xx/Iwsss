import { getCategories, getNewArrivals, getProducts } from "@/lib/catalog";
import type { Product } from "@/lib/catalog/types";
import { Hero, type HeroLayer } from "@/components/home/Hero";
import { Statement } from "@/components/home/Statement";
import { CollectionsIndex } from "@/components/home/CollectionsIndex";
import { NewArrivals } from "@/components/home/NewArrivals";
import { FeatureStory } from "@/components/home/FeatureStory";
import { ShopCTA } from "@/components/home/ShopCTA";


/** Which products appear in the hero, and where. */
const heroLayout = (must: (slug: string) => Product): HeroLayer[] => [
  {
    product: must("suede-east-west-bag"), depth: 1, aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 24vw, 52vw",
    mobileClassName: "right-[4%] top-[44%] w-[52vw]", className: "md:right-[7%] md:top-[15%] md:w-[24vw]",
  },
  {
    product: must("mk-dome-satchel"), depth: 1.4, aspect: "aspect-[4/5]", sizes: "(min-width: 768px) 15vw, 36vw",
    mobileClassName: "left-[5%] top-[51%] w-[36vw]", className: "md:left-[44%] md:top-[47%] md:w-[15vw]",
  },
  {
    product: must("crafted-cognac-cologne"), depth: 0.5, aspect: "aspect-[3/4]", sizes: "(min-width: 768px) 11vw, 24vw",
    mobileClassName: "left-[40%] top-[37%] w-[22vw]", className: "md:left-auto md:right-[33%] md:top-[11%] md:w-[11vw]",
  },
  {
    product: must("floral-spiral-planner"), depth: 1.9, aspect: "aspect-[4/5]", sizes: "13vw", front: true,
    mobileClassName: "hidden", className: "md:block md:right-[2%] md:top-[62%] md:w-[13vw]",
  },
  {
    product: must("mens-body-spray"), depth: 2.2, aspect: "aspect-[4/5]", sizes: "9vw", front: true,
    mobileClassName: "hidden", className: "md:block md:left-[61%] md:top-[69%] md:w-[9vw]",
  },
];

const collectionImages: Record<string, string> = {
  bags: "mk-dome-satchel",
  books: "the-quiet-harmattan",
  stationery: "notebook-journal-bundle",
  "body-care": "crafted-cognac-cologne",
  "home-care": "dish-wash",
};

/** Rebuilt when products change in the admin; also hourly. */
export const revalidate = 3600;

export default async function HomePage() {
  const all = await getProducts();
  if (!all.length) return <div className="grid min-h-screen place-items-center font-serif text-3xl">New pieces arriving soon.</div>;
  // If a product picked for the homepage is hidden or deleted, fall back to a featured one instead of breaking the page.
  const must = (slug: string): Product => all.find((p) => p.slug === slug) ?? all.find((p) => p.featured) ?? all[0];
  const heroLayers = heroLayout(must);
  const entries = getCategories().map((category) => {
    const p = all.find((x) => x.slug === collectionImages[category.slug]) ?? all.find((x) => x.category === category.slug) ?? must("");
    return {
      category,
      count: all.filter((x) => x.category === category.slug).length,
      image: { src: p.images[0].src, alt: p.images[0].alt },
    };
  });

  return (
    <>
      <Hero layers={heroLayers} />
      <Statement
        text="We gather beautiful, useful things from bags that carry the day to notebooks that hold it, books for slow evenings and small rituals for body and home and we keep them in one quiet, well-lit house."
        emphasis={["carry", "hold", "slow", "rituals", "quiet"]}
      />
      <CollectionsIndex entries={entries} />
      <NewArrivals products={await getNewArrivals(8)} />
      <FeatureStory
        hero={must("notebook-journal-bundle")}
        companions={[must("kraft-notebook-set"), must("glitter-gel-pens")]}
        eyebrow="Edit no. 01 · The writing desk"
        title={"For the ones\nwho write it down"}
        body="Spiral planners, kraft notebooks, shimmering gel pens. Our writing desk edit is everything you need to plan the year, keep a journal, or finally start that list."
        href="/shop?category=stationery"
        cta="Shop stationery"
      />
      <ShopCTA
        images={["mk-signature-shoulder-bag", "ocean-gift-set", "pink-leather-journal", "steve-madden-quilted-flap"].map((s) => {
          const p = must(s);
          return { src: p.images[0].src, alt: p.images[0].alt };
        })}
      />
    </>
  );
}
