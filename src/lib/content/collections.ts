import { getProduct } from "@/lib/catalog";
import type { Product } from "@/lib/catalog/types";

export interface Piece {
  slug: string;
  /** Assembled position (percent of stage, from centre) */
  at: { x: number; y: number; r: number };
  /** Exploded position */
  out: { x: number; y: number; r: number };
  /** Width as a percent of the stage */
  w: number;
}

export interface CollectionDef {
  slug: string;
  title: string;
  italic: string;
  subtitle: string;
  story: string;
  /** Background for the showcase and the zoom transition */
  bg: string;
  ink: string;
  pieces: Piece[];
}

/** Curated bundles. Phase 7 moves these into the admin (Collection model). */
export const collections: CollectionDef[] = [
  {
    slug: "the-writing-desk",
    title: "The writing",
    italic: "desk",
    subtitle: "Edit no. 01",
    story: "Everything for a year of writing things down: a stack of notebooks, a planner, a sketch journal and the pens to fill them.",
    bg: "#e9dcc6",
    ink: "#2a201a",
    pieces: [
      { slug: "notebook-journal-bundle", w: 36, at: { x: 0, y: 0, r: 0 }, out: { x: 0, y: 0, r: 0 } },
      { slug: "floral-spiral-planner", w: 24, at: { x: -9, y: 6, r: -6 }, out: { x: -34, y: -18, r: -8 } },
      { slug: "glitter-gel-pens", w: 22, at: { x: 10, y: 8, r: 5 }, out: { x: 34, y: -20, r: 6 } },
      { slug: "sketch-journal", w: 22, at: { x: -6, y: -6, r: 3 }, out: { x: -30, y: 24, r: 4 } },
      { slug: "sharpie-clearview-highlighters", w: 18, at: { x: 8, y: -7, r: -4 }, out: { x: 32, y: 26, r: -6 } },
    ],
  },
  {
    slug: "evening-out",
    title: "Evening",
    italic: "out",
    subtitle: "Edit no. 02",
    story: "A red flap bag on a gold chain, a black vanity case, a slim wallet and a smoky cologne. Everything you need before the door closes behind you.",
    bg: "#5a2328",
    ink: "#f7f2e9",
    pieces: [
      { slug: "steve-madden-quilted-flap", w: 34, at: { x: 0, y: 0, r: 0 }, out: { x: 0, y: -2, r: 0 } },
      { slug: "steve-madden-vanity-crossbody", w: 24, at: { x: 10, y: 6, r: 5 }, out: { x: 34, y: -18, r: 6 } },
      { slug: "th-trifold-wallet", w: 20, at: { x: -9, y: 8, r: -6 }, out: { x: -33, y: 22, r: -8 } },
      { slug: "after-dark-cologne", w: 15, at: { x: -8, y: -6, r: -3 }, out: { x: -32, y: -22, r: -5 } },
      { slug: "verse-cards", w: 16, at: { x: 7, y: -8, r: 4 }, out: { x: 33, y: 24, r: 7 } },
    ],
  },
  {
    slug: "the-gentlemans-shelf",
    title: "The gentleman's",
    italic: "shelf",
    subtitle: "Edit no. 03",
    story: "Cognac in a collector's tin, a gift set, a three-in-one wash and a body cream. The bathroom shelf, considered.",
    bg: "#3f4330",
    ink: "#f7f2e9",
    pieces: [
      { slug: "crafted-cognac-cologne", w: 26, at: { x: 0, y: 0, r: 0 }, out: { x: 0, y: 0, r: 0 } },
      { slug: "ocean-gift-set", w: 24, at: { x: -10, y: 5, r: -5 }, out: { x: -32, y: -16, r: -6 } },
      { slug: "three-in-one-wash", w: 18, at: { x: 10, y: 6, r: 6 }, out: { x: 32, y: -18, r: 6 } },
      { slug: "ultimate-hydration-body-cream", w: 18, at: { x: -7, y: -6, r: 3 }, out: { x: -30, y: 24, r: 3 } },
      { slug: "mens-body-spray", w: 16, at: { x: 8, y: -6, r: -4 }, out: { x: 30, y: 24, r: -5 } },
    ],
  },
  {
    slug: "the-weekender",
    title: "The",
    italic: "weekender",
    subtitle: "Edit no. 04",
    story: "A squashable tote, a belt bag, sunscreen and a book for the road. Pack light, go further.",
    bg: "#d7c7ad",
    ink: "#2a201a",
    pieces: [
      { slug: "quilted-puffer-tote", w: 34, at: { x: 0, y: 0, r: 0 }, out: { x: 0, y: 0, r: 0 } },
      { slug: "quilted-belt-bag", w: 22, at: { x: 10, y: 7, r: 5 }, out: { x: 34, y: -18, r: 6 } },
      { slug: "spf50-sunscreen-spray", w: 22, at: { x: -10, y: 6, r: -5 }, out: { x: -34, y: -18, r: -6 } },
      { slug: "slow-mornings", w: 15, at: { x: -6, y: -7, r: 3 }, out: { x: -30, y: 24, r: 5 } },
      { slug: "nautica-belt-bag", w: 18, at: { x: 7, y: -6, r: -4 }, out: { x: 30, y: 24, r: -4 } },
    ],
  },
];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export function collectionProducts(c: CollectionDef): Product[] {
  return c.pieces.map((p) => getProduct(p.slug)).filter((p): p is Product => !!p);
}
