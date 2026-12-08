/**
 * Sample catalogue built from the store owner's own product photos.
 *
 * PRICES AND STOCK ARE SAMPLE VALUES. They are placeholders for the
 * owner to replace, and from phase 7 they are edited in the admin
 * dashboard (this file then only seeds an empty database).
 */
import dims from "./image-dims.json";
import type { Category, Product, ProductImage, ProductVariant } from "./types";

export const categories: Category[] = [
  { slug: "bags", name: "Bags & Accessories", tagline: "Carry the day well", tone: "burgundy" },
  { slug: "books", name: "Books", tagline: "Stories for slow evenings", tone: "olive" },
  { slug: "stationery", name: "Stationery", tagline: "Tools for the thoughtful hand", tone: "terracotta" },
  { slug: "body-care", name: "Body Care", tagline: "Rituals, bottled", tone: "taupe" },
  { slug: "home-care", name: "Home Care", tagline: "The house, scented", tone: "sage" },
];

const d = dims as unknown as Record<string, [number, number]>;

function img(slug: string, alt: string): ProductImage {
  const [width, height] = d[slug] ?? [1080, 1080];
  return { src: `/products/${slug}.webp`, alt, width, height };
}

function book(slug: string, alt: string): ProductImage {
  return { src: `/products/books/${slug}.svg`, alt, width: 800, height: 1200 };
}

const ghs = (cedis: number) => Math.round(cedis * 100);

let n = 0;
/** Spreads createdAt dates so "newest" sorting is meaningful */
const daysAgo = (days: number) => {
  n++;
  return new Date(Date.UTC(2026, 11, 8) - days * 864e5 - n * 6e4).toISOString();
};

type Seed = Omit<Product, "id" | "currency" | "variants" | "stock" | "tags" | "details"> & {
  variants?: ProductVariant[];
  stock?: number;
  tags?: string[];
  details?: string[];
};

const p = (s: Seed): Product => ({
  id: `prd_${s.slug}`,
  currency: "GHS",
  variants: [],
  stock: 8,
  tags: [],
  details: [],
  ...s,
});

const v = (productSlug: string, option: ProductVariant["option"], name: string, stock: number, image?: ProductImage, price?: number): ProductVariant => ({
  id: `var_${productSlug}_${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  option, name, stock, image, price,
});

export const products: Product[] = [
  /* ------------------------------ BAGS ------------------------------ */
  p({
    slug: "mk-signature-shoulder-bag", name: "Signature Logo Shoulder Bag", brand: "Michael Kors", category: "bags",
    price: ghs(2450), createdAt: daysAgo(3), featured: true,
    description: "A soft, structured shoulder bag in vanilla signature canvas, trimmed with luggage-brown leather and a hanging MK charm.",
    details: ["Signature coated canvas with leather trim", "Gold-tone hardware", "Interior zip and slip pockets", "Shoulder drop: 23 cm"],
    images: [img("mk-signature-shoulder", "Michael Kors vanilla signature shoulder bag with brown leather strap")],
    tags: ["signature", "everyday"], stock: 4,
  }),
  p({
    slug: "suede-east-west-bag", name: "Suede East-West Shoulder Bag", category: "bags",
    price: ghs(1150), createdAt: daysAgo(1), featured: true,
    description: "Deep burgundy suede in a long, low silhouette with rolled handles. Quietly the most beautiful thing in the room.",
    details: ["Genuine suede", "Rolled top handles", "Twin end zips", "Fits a phone, wallet and a paperback"],
    images: [img("suede-baguette", "Burgundy suede east-west shoulder bag")],
    tags: ["suede", "evening"], stock: 3,
  }),
  p({
    slug: "mk-python-crescent-bag", name: "Python-Embossed Crescent Bag", brand: "Michael Kors", category: "bags",
    price: ghs(2200), createdAt: daysAgo(6),
    description: "A curved crescent shoulder bag in python-embossed leather with a chain-link strap detail.",
    details: ["Python-embossed leather", "Chain and leather shoulder strap", "Top zip closure"],
    images: [img("mk-python-crescent", "Michael Kors python-embossed crescent shoulder bag")],
    tags: ["statement"], stock: 2,
  }),
  p({
    slug: "mk-dome-satchel", name: "Dome Satchel", brand: "Michael Kors", category: "bags",
    price: ghs(2850), createdAt: daysAgo(10), featured: true,
    description: "Saffiano leather dome satchel in rich mulberry, with a detachable crossbody strap and MK medallion charm.",
    details: ["Saffiano leather", "Detachable adjustable strap", "Zip-around closure", "Protective metal feet"],
    images: [img("mk-dome-satchel", "Michael Kors mulberry saffiano dome satchel")],
    tags: ["work", "classic"], stock: 5,
  }),
  p({
    slug: "mk-signature-backpack", name: "Signature Backpack", brand: "Michael Kors", category: "bags",
    price: ghs(2950), createdAt: daysAgo(14),
    description: "A city backpack in black signature canvas with a front zip pocket and padded straps.",
    details: ["Signature coated canvas", "Front zip pocket", "Adjustable padded straps", "Fits a 13\" laptop"],
    images: [img("mk-signature-backpack", "Michael Kors black signature backpack")],
    tags: ["travel", "work"], stock: 3,
  }),
  p({
    slug: "mk-jet-set-tote", name: "Jet Set Travel Tote", brand: "Michael Kors", category: "bags",
    price: ghs(2400), createdAt: daysAgo(20),
    description: "The forever tote in black saffiano leather. Room for everything, nothing extra.",
    details: ["Saffiano leather", "Top zip closure", "Interior card slots"],
    images: [img("mk-jet-set-tote", "Michael Kors black Jet Set tote")],
    tags: ["work", "classic"], stock: 6,
  }),
  p({
    slug: "kate-spade-tote", name: "Leather Work Tote", brand: "Kate Spade", category: "bags",
    price: ghs(2600), createdAt: daysAgo(8),
    description: "Clean black pebbled leather with a contrast tan lining. A tote that goes from desk to dinner.",
    details: ["Pebbled leather", "Tan interior", "Magnetic snap closure"],
    images: [img("kate-spade-tote", "Kate Spade black leather tote")],
    tags: ["work"], stock: 4,
  }),
  p({
    slug: "ck-monogram-camera-bag", name: "Monogram Camera Crossbody", brand: "Calvin Klein", category: "bags",
    price: ghs(1350), createdAt: daysAgo(4), featured: true,
    description: "A compact camera crossbody in taupe monogram jacquard with a woven logo strap and tassel pulls.",
    details: ["Monogram jacquard", "Woven logo strap", "Front zip pocket"],
    images: [img("ck-camera-crossbody", "Calvin Klein taupe monogram camera crossbody bag")],
    tags: ["everyday"], stock: 7,
  }),
  p({
    slug: "steve-madden-quilted-flap", name: "Quilted Logo Flap Bag", brand: "Steve Madden", category: "bags",
    price: ghs(980), createdAt: daysAgo(2),
    description: "Lacquer-red embossed flap bag on a chunky gold chain, with a medallion charm.",
    details: ["Embossed faux leather", "Chain and leather strap", "Magnetic flap"],
    images: [img("steve-madden-flap", "Steve Madden red quilted flap bag with gold chain")],
    tags: ["evening", "statement"], stock: 5,
  }),
  p({
    slug: "steve-madden-vanity-crossbody", name: "Quilted Vanity Crossbody", brand: "Steve Madden", category: "bags",
    price: ghs(1050), createdAt: daysAgo(9),
    description: "A boxy black vanity case with a top handle, gold chain strap and tassel zips.",
    details: ["Quilted faux leather", "Top handle and chain strap", "Double zip"],
    images: [img("steve-madden-vanity", "Steve Madden black quilted vanity crossbody")],
    tags: ["evening"], stock: 4,
  }),
  p({
    slug: "quilted-puffer-tote", name: "Quilted Puffer Tote", category: "bags",
    price: ghs(420), createdAt: daysAgo(12),
    description: "Feather-light channel-quilted nylon tote. Soft, squashable, endlessly useful.",
    details: ["Water-resistant nylon", "Padded handles", "Open top with inner pocket"],
    images: [img("puffer-tote", "Black quilted puffer tote")],
    variants: [
      v("quilted-puffer-tote", "Colour", "Black", 9, img("puffer-tote", "Black quilted puffer tote")),
      v("quilted-puffer-tote", "Colour", "Plum", 6, img("grid-quilted-tote", "Plum quilted puffer tote")),
    ],
    tags: ["travel", "everyday"],
  }),
  p({
    slug: "quilted-belt-bag", name: "Quilted Belt Bag", category: "bags",
    price: ghs(380), createdAt: daysAgo(15),
    description: "A soft quilted belt bag to wear across the body or at the waist.",
    details: ["Quilted nylon", "Adjustable strap", "Zip closure"],
    images: [img("quilted-belt-bag", "Black quilted belt bag")], tags: ["everyday"], stock: 10,
  }),
  p({
    slug: "nautica-belt-bag", name: "Logo Belt Bag", brand: "Nautica", category: "bags",
    price: ghs(390), createdAt: daysAgo(18),
    description: "Sporty black belt bag with a bold blue logo.", details: ["Nylon", "Adjustable strap"],
    images: [img("nautica-belt-bag", "Nautica black belt bag with blue logo")], stock: 8,
  }),
  p({
    slug: "nautica-wristlet-set", name: "Embossed Wristlet Set", brand: "Nautica", category: "bags",
    price: ghs(450), createdAt: daysAgo(22),
    description: "A navy embossed zip pouch with matching striped coin pouch. Two pieces, one wrist strap.",
    details: ["Embossed faux leather", "Detachable wrist strap", "Set of two"],
    images: [img("nautica-wristlet-set", "Nautica navy embossed wristlet and coin pouch")], tags: ["gift", "bundle"], stock: 6,
  }),
  p({
    slug: "th-trifold-wallet", name: "Embossed Trifold Wallet", brand: "Tommy Hilfiger", category: "bags",
    price: ghs(650), createdAt: daysAgo(25),
    description: "A black embossed trifold wallet with a gold-tone logo plaque.", details: ["Embossed faux leather", "12 card slots", "Zip coin pocket"],
    images: [img("th-trifold-wallet", "Tommy Hilfiger black embossed trifold wallet")], tags: ["gift"], stock: 9,
  }),
  p({
    slug: "utility-sling-bag", name: "Utility Sling Bag", brand: "John Deere", category: "bags",
    price: ghs(520), createdAt: daysAgo(30),
    description: "A rugged black sling with modular webbing, for days that go further than planned.", details: ["Durable canvas", "Adjustable sling strap", "Webbing panel"],
    images: [img("utility-sling", "Black utility sling bag")], stock: 5,
  }),

  /* --------------------------- STATIONERY --------------------------- */
  p({
    slug: "notebook-journal-bundle", name: "The Writer's Bundle", category: "stationery",
    price: ghs(420), createdAt: daysAgo(2), featured: true,
    description: "A curated stack of spiral notebooks, softcover journals and an ideas pad. Everything for a year of writing things down.",
    details: ["10 assorted notebooks and journals", "Mixed ruled and blank pages", "Gift-ready"],
    images: [img("notebook-bundle", "Stack of assorted colourful notebooks and journals")], tags: ["bundle", "gift"], stock: 6,
  }),
  p({
    slug: "kraft-notebook-set", name: "Kraft Notebook Set", brand: "Stillwater", category: "stationery",
    price: ghs(280), createdAt: daysAgo(7),
    description: "Eight kraft-covered notebooks with jewel-toned spines. Lie-flat, lined, endlessly reachable.",
    details: ["Set of 8", "Ruled pages", "Recycled kraft covers"],
    images: [img("kraft-notebook-set", "Set of kraft notebooks with coloured spines")], tags: ["bundle"], stock: 12,
  }),
  p({
    slug: "floral-spiral-planner", name: "Floral Spiral Planner", brand: "Stillwater", category: "stationery",
    price: ghs(165), createdAt: daysAgo(5),
    description: "A blush peony planner with elastic closure and dated pages for a gentler kind of organised.",
    details: ["Hardcover spiral", "Elastic band", "Undated weekly layout"],
    images: [img("floral-spiral-planner", "Pink floral spiral planner")], stock: 10,
  }),
  p({
    slug: "pink-leather-journal", name: "Zip Leather Journal", brand: "Stillwater", category: "stationery",
    price: ghs(240), createdAt: daysAgo(11),
    description: "A fuchsia embossed zip-around journal that keeps loose notes, cards and pens together.",
    details: ["Faux leather zip cover", "Refillable lined insert"],
    images: [img("pink-leather-journal", "Pink embossed zip leather journal")], stock: 7,
  }),
  p({
    slug: "paisley-spiral-notebook", name: "Paisley Spiral Notebook", brand: "Stillwater", category: "stationery",
    price: ghs(160), createdAt: daysAgo(13),
    description: "Indigo paisley hardcover with a built-in pen loop.", details: ["Hardcover spiral", "Pen loop", "Ruled"],
    images: [img("paisley-spiral-notebook", "Navy paisley spiral notebook with pen")], stock: 10,
  }),
  p({
    slug: "ribbon-bow-notebook", name: "Ribbon Bow Notebook", brand: "Stillwater", category: "stationery",
    price: ghs(160), createdAt: daysAgo(16),
    description: "Black ribbon bows on ivory. A notebook that makes lists feel like letters.", details: ["Hardcover spiral", "Ruled"],
    images: [img("ribbon-bow-notebook", "Ivory notebook with black ribbon bow print")], stock: 10,
  }),
  p({
    slug: "sketch-journal", name: "Sketch Journal", brand: "Stillwater", category: "stationery",
    price: ghs(220), createdAt: daysAgo(19),
    description: "A black linen sketch journal with heavyweight paper.", details: ["Linen hardcover", "Heavyweight blank pages"],
    images: [img("sketch-journal", "Black linen sketch journal")], stock: 8,
  }),
  p({
    slug: "glitter-gel-pens", name: "Glitter Retractable Gel Pens, 24", brand: "Caisexile", category: "stationery",
    price: ghs(180), createdAt: daysAgo(6),
    description: "Twenty-four shimmering retractable gel pens for journals, cards and margins.", details: ["24 colours", "Retractable", "Extra refills included"],
    images: [img("glitter-gel-pens", "Box of 24 glitter gel pens"), img("glitter-gel-pens-2", "Glitter gel pen box, alternate view")], stock: 14,
  }),
  p({
    slug: "bic-gelocity-pens", name: "Gel-ocity Quick Dry, 16", brand: "BIC", category: "stationery",
    price: ghs(210), createdAt: daysAgo(21),
    description: "Smooth quick-drying gel pens in sixteen colours.", details: ["16 pens", "Quick dry ink", "Medium point"],
    images: [img("bic-gelocity", "BIC Gel-ocity pack of 16 gel pens")], stock: 15,
  }),
  p({
    slug: "pilot-gel-pens", name: "G2 Gel Pens, Kraft Box", brand: "Pilot", category: "stationery",
    price: ghs(120), createdAt: daysAgo(24),
    description: "The classic smooth-writing gel pen in a set of assorted colours.", details: ["Assorted colours", "Retractable"],
    images: [img("pilot-gel-pens", "Pilot gel pens in kraft box")], stock: 20,
  }),
  p({
    slug: "inkjoy-gel-pens", name: "InkJoy Gel Pens, 10", brand: "Paper Mate", category: "stationery",
    price: ghs(110), createdAt: daysAgo(26),
    description: "Bright, smooth gel ink that dries fast.", details: ["10 pens", "Medium point"],
    images: [img("inkjoy-gel-pens", "Paper Mate InkJoy gel pens")], stock: 18,
  }),
  p({
    slug: "kingart-metallic-gel-pens", name: "Studio Gel Pens, 8", brand: "KingArt", category: "stationery",
    price: ghs(130), createdAt: daysAgo(17),
    description: "White, black, silver and gold gel pens for dark paper and fine detail.", details: ["8 pens", "1 mm tip", "Opaque ink"],
    images: [img("kingart-gel-pens", "KingArt studio gel pens in metallic colours")], stock: 12,
  }),
  p({
    slug: "usual-fineliners", name: "Assorted Fineliners, 24", brand: "Usual", category: "stationery",
    price: ghs(150), createdAt: daysAgo(28),
    description: "Twenty-four 0.4 mm fineliners that won't bleed or smear.", details: ["24 colours", "0.4 mm tip"],
    images: [img("usual-fineliners", "Pack of 24 assorted fineliner pens")], stock: 16,
  }),
  p({
    slug: "sharpie-clearview-highlighters", name: "Clear View Highlighters, 8", brand: "Sharpie", category: "stationery",
    price: ghs(95), createdAt: daysAgo(29),
    description: "See-through tips so you never over-highlight.", details: ["8 highlighters", "Clear view tip"],
    images: [img("sharpie-highlighters", "Sharpie Clear View highlighters")], stock: 20,
  }),
  p({
    slug: "verse-cards", name: "Verse Cards", category: "stationery",
    price: ghs(140), createdAt: daysAgo(4),
    description: "A floral keepsake box of verse and blessing cards, for pockets, mirrors and the people you love.",
    details: ["Boxed set", "Illustrated cards"],
    images: [img("verse-cards", "Floral box of verse cards")], tags: ["gift"], stock: 9,
  }),

  /* ---------------------------- BODY CARE --------------------------- */
  p({
    slug: "ocean-gift-set", name: "Ocean Gift Set", brand: "Bath & Body Works", category: "body-care",
    price: ghs(650), createdAt: daysAgo(1), featured: true,
    description: "Ocean 3-in-1 wash and body spray in a gift box. Fresh, aquatic, ready to give.",
    details: ["3-in-1 hair, face & body wash", "Body spray", "Gift box"],
    images: [img("ocean-gift-set", "Ocean men's gift set box")], tags: ["gift", "bundle"], stock: 5,
  }),
  p({
    slug: "crafted-cognac-cologne", name: "Crafted Cognac Cologne", brand: "Bath & Body Works", category: "body-care",
    price: ghs(920), createdAt: daysAgo(3), featured: true,
    description: "Warm cognac, spice and polished wood. Presented in a collector's tin.",
    details: ["100 mL / 3.4 fl oz", "Dermatologist tested"],
    images: [img("crafted-cognac-cologne", "Crafted Cognac cologne in copper tin")], stock: 4,
  }),
  p({
    slug: "mahogany-teakwood-cologne", name: "Mahogany Teakwood Cologne", brand: "Bath & Body Works", category: "body-care",
    price: ghs(890), createdAt: daysAgo(9),
    description: "Mahogany, teakwood and oak. The signature for a reason.", details: ["100 mL / 3.4 fl oz"],
    images: [img("mahogany-teakwood-cologne", "Mahogany Teakwood cologne box")], stock: 6,
  }),
  p({
    slug: "after-dark-cologne", name: "After Dark Cologne", brand: "Bath & Body Works", category: "body-care",
    price: ghs(890), createdAt: daysAgo(11),
    description: "Smoky amber and late-evening woods.", details: ["100 mL / 3.4 fl oz"],
    images: [img("after-dark-cologne", "After Dark cologne box")], stock: 5,
  }),
  p({
    slug: "ocean-cologne", name: "Ocean Cologne", brand: "Bath & Body Works", category: "body-care",
    price: ghs(890), createdAt: daysAgo(14),
    description: "Crisp marine air with a clean woody base.", details: ["100 mL / 3.4 fl oz"],
    images: [img("ocean-cologne", "Ocean cologne box")], stock: 7,
  }),
  p({
    slug: "football-season-cologne", name: "Football Season Cologne", brand: "Bath & Body Works", category: "body-care",
    price: ghs(890), createdAt: daysAgo(20),
    description: "Leather, cedar and a little bit of crowd noise.", details: ["100 mL / 3.4 fl oz"],
    images: [img("football-season-cologne", "Football Season cologne box")], stock: 3,
  }),
  p({
    slug: "mens-body-spray", name: "Men's Body Spray", brand: "Bath & Body Works", category: "body-care",
    price: ghs(220), createdAt: daysAgo(5),
    description: "All-day fine fragrance body spray in three signature scents.", details: ["104 g / 3.7 oz"],
    images: [img("ocean-body-spray", "Ocean body spray on marble plinth")],
    variants: [
      v("mens-body-spray", "Scent", "Ocean", 10, img("ocean-body-spray", "Ocean body spray")),
      v("mens-body-spray", "Scent", "To the Moon", 6, img("to-the-moon-body-spray", "To the Moon body spray")),
      v("mens-body-spray", "Scent", "Graphite", 8, img("graphite-body-spray", "Graphite body spray")),
    ],
  }),
  p({
    slug: "three-in-one-wash", name: "3-in-1 Hair, Face & Body Wash", brand: "Bath & Body Works", category: "body-care",
    price: ghs(210), createdAt: daysAgo(8),
    description: "One bottle, three jobs, with pro-vitamin B5 and aloe.", details: ["295 mL / 10 fl oz", "Pro-vitamin B5 + aloe"],
    images: [img("ocean-wash", "Ocean 3-in-1 wash")],
    variants: [
      v("three-in-one-wash", "Scent", "Ocean", 12, img("ocean-wash", "Ocean 3-in-1 wash")),
      v("three-in-one-wash", "Scent", "Vanilla Noir", 7, img("vanilla-noir-wash", "Vanilla Noir 3-in-1 wash")),
      v("three-in-one-wash", "Scent", "To the Moon", 0, img("to-the-moon-wash", "To the Moon 3-in-1 wash")),
    ],
  }),
  p({
    slug: "ultimate-hydration-body-cream", name: "Ultimate Hydration Body Cream", brand: "Bath & Body Works", category: "body-care",
    price: ghs(290), createdAt: daysAgo(12),
    description: "48-hour moisture with shea butter and hyaluronic acid.", details: ["Shea butter + hyaluronic acid", "48-hour moisture"],
    images: [img("graphite-body-cream", "Graphite body cream tube")],
    variants: [
      v("ultimate-hydration-body-cream", "Scent", "Graphite, 226 g", 8, img("graphite-body-cream", "Graphite body cream")),
      v("ultimate-hydration-body-cream", "Scent", "Nocturnal Rose, 226 g", 6, img("nocturnal-rose-cream", "Nocturnal Rose body cream")),
      v("ultimate-hydration-body-cream", "Scent", "Mahogany Teakwood, 70 g", 10, img("mahogany-teakwood-cream", "Mahogany Teakwood travel body cream"), ghs(180)),
      v("ultimate-hydration-body-cream", "Scent", "Bourbon, 70 g", 9, img("bourbon-body-cream", "Bourbon travel body cream"), ghs(180)),
    ],
  }),
  p({
    slug: "spf50-sunscreen-spray", name: "SPF 50 Sunscreen Spray", brand: "Bath & Body Works", category: "body-care",
    price: ghs(260), createdAt: daysAgo(2),
    description: "Broad-spectrum SPF 50, water resistant for 80 minutes, scented like a holiday.",
    details: ["177 mL / 6 fl oz", "Broad spectrum SPF 50", "Water resistant (80 min)"],
    images: [img("spf50-sunscreen-spray", "Five SPF 50 sunscreen sprays in different scents")],
    variants: [
      v("spf50-sunscreen-spray", "Scent", "At the Beach", 6),
      v("spf50-sunscreen-spray", "Scent", "Costa Rica", 6),
      v("spf50-sunscreen-spray", "Scent", "Waikiki", 6),
    ],
    tags: ["summer"],
  }),

  /* ---------------------------- HOME CARE --------------------------- */
  p({
    slug: "dish-wash", name: "Dish Wash", brand: "Bath & Body Works", category: "home-care",
    price: ghs(120), createdAt: daysAgo(6), featured: true,
    description: "A kitchen-sink upgrade: plant-forward dish soap in five fragrances that make washing up a small pleasure.",
    details: ["473 mL / 16 fl oz", "Pump-ready bottle"],
    images: [img("dish-wash", "Five dish wash bottles in different scents")],
    variants: [
      v("dish-wash", "Scent", "White Tea & Sage", 10),
      v("dish-wash", "Scent", "Kitchen Rain", 10),
      v("dish-wash", "Scent", "Mahogany Teakwood", 8),
      v("dish-wash", "Scent", "Kitchen Grapefruit", 8),
      v("dish-wash", "Scent", "Kitchen Lavender", 8),
    ],
  }),

  /* ------------------------------ BOOKS ----------------------------- */
  // Sample titles with generated covers until real book photos arrive.
  p({
    slug: "the-quiet-harmattan", name: "The Quiet Harmattan", brand: "Sample title", category: "books",
    price: ghs(185), createdAt: daysAgo(3), placeholder: true, featured: true,
    description: "A novel of one dry season, three sisters and a house on the edge of the city.",
    details: ["Paperback", "312 pages"], images: [book("the-quiet-harmattan", "Cover of The Quiet Harmattan")], stock: 10,
  }),
  p({
    slug: "kitchen-of-small-rituals", name: "Kitchen of Small Rituals", brand: "Sample title", category: "books",
    price: ghs(240), createdAt: daysAgo(10), placeholder: true,
    description: "Essays and recipes on cooking slowly for the people you love.",
    details: ["Hardcover", "224 pages"], images: [book("kitchen-of-small-rituals", "Cover of Kitchen of Small Rituals")], stock: 6,
  }),
  p({
    slug: "letters-to-labadi", name: "Letters to Labadi", brand: "Sample title", category: "books",
    price: ghs(150), createdAt: daysAgo(15), placeholder: true,
    description: "Poems written to the sea, mostly at dusk.", details: ["Paperback", "96 pages"],
    images: [book("letters-to-labadi", "Cover of Letters to Labadi")], stock: 8,
  }),
  p({
    slug: "slow-mornings", name: "Slow Mornings", brand: "Sample title", category: "books",
    price: ghs(195), createdAt: daysAgo(23), placeholder: true,
    description: "A field guide to the first hour of the day.", details: ["Paperback", "180 pages"],
    images: [book("slow-mornings", "Cover of Slow Mornings")], stock: 9,
  }),
];
