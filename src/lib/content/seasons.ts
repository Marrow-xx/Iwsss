/**
 * Seasons are data, not design. Add, edit or reorder them here (and
 * from phase 7 in the admin). The page picks the season whose dates
 * include today, so nothing is hard-coded to one time of year.
 */
export interface Season {
  slug: string;
  name: string;
  /** [month, day] inclusive ranges; may wrap the new year */
  from: [number, number];
  to: [number, number];
  headline: string;
  italic: string;
  intro: string;
  banner: string;
  palette: { bg: string; ink: string; accent: string; panel: string };
  /** Products shown in the hero collage (first is largest) */
  heroProducts: string[];
  featured: string[];
}

export const seasons: Season[] = [
  {
    slug: "festive",
    name: "Festive",
    from: [12, 1], to: [1, 10],
    headline: "The giving", italic: "season",
    intro: "Gift sets, keepsakes and the bag they've been hinting at. Wrapped and delivered before the day.",
    banner: "Free gift wrapping on every order this season",
    palette: { bg: "#5a2328", ink: "#f7f2e9", accent: "#d2ad72", panel: "#6e2e33" },
    heroProducts: ["ocean-gift-set", "mk-dome-satchel", "verse-cards", "crafted-cognac-cologne"],
    featured: ["ocean-gift-set", "verse-cards", "mk-dome-satchel", "crafted-cognac-cologne", "nautica-wristlet-set", "pink-leather-journal", "th-trifold-wallet", "the-quiet-harmattan"],
  },
  {
    slug: "harmattan",
    name: "Harmattan",
    from: [11, 15], to: [2, 28],
    headline: "Harmattan", italic: "essentials",
    intro: "Dry air, dusty light. Rich creams, soft suede and the books for long, still afternoons.",
    banner: "Rich body creams for the dry season",
    palette: { bg: "#e6d2b5", ink: "#2a201a", accent: "#b0644a", panel: "#dcc4a2" },
    heroProducts: ["suede-east-west-bag", "ultimate-hydration-body-cream", "the-quiet-harmattan", "sketch-journal"],
    featured: ["ultimate-hydration-body-cream", "suede-east-west-bag", "three-in-one-wash", "the-quiet-harmattan", "sketch-journal", "mk-python-crescent-bag", "mahogany-teakwood-cologne", "slow-mornings"],
  },
  {
    slug: "rainy-season",
    name: "Rainy season",
    from: [4, 1], to: [7, 31],
    headline: "Rainy-day", italic: "rituals",
    intro: "Water-resistant totes for the dash between showers, and slow comforts for when you stay in.",
    banner: "Water-resistant bags for the rains",
    palette: { bg: "#4d5644", ink: "#f2efe4", accent: "#c8cfa9", panel: "#5b6551" },
    heroProducts: ["quilted-puffer-tote", "kitchen-of-small-rituals", "dish-wash", "kraft-notebook-set"],
    featured: ["quilted-puffer-tote", "quilted-belt-bag", "kitchen-of-small-rituals", "dish-wash", "kraft-notebook-set", "letters-to-labadi", "three-in-one-wash", "mk-signature-backpack"],
  },
  {
    slug: "back-to-school",
    name: "Back to school",
    from: [8, 1], to: [9, 30],
    headline: "Back to", italic: "the desk",
    intro: "Notebooks that lie flat, pens in every colour, and a backpack that carries it all.",
    banner: "Stationery bundles for the new term",
    palette: { bg: "#e9e2cf", ink: "#2a201a", accent: "#636847", panel: "#dcd3bb" },
    heroProducts: ["notebook-journal-bundle", "mk-signature-backpack", "glitter-gel-pens", "floral-spiral-planner"],
    featured: ["notebook-journal-bundle", "mk-signature-backpack", "glitter-gel-pens", "bic-gelocity-pens", "floral-spiral-planner", "sharpie-clearview-highlighters", "usual-fineliners", "kraft-notebook-set"],
  },
];

const inRange = (m: number, d: number, s: Season) => {
  const v = m * 100 + d, a = s.from[0] * 100 + s.from[1], b = s.to[0] * 100 + s.to[1];
  return a <= b ? v >= a && v <= b : v >= a || v <= b;
};

/** The season for a date; the first match wins, so order sets priority. */
export function seasonFor(date = new Date()): Season {
  return seasons.find((s) => inRange(date.getMonth() + 1, date.getDate(), s)) ?? seasons[0];
}
