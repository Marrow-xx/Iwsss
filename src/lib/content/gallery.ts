import { getProduct } from "@/lib/catalog";

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  href?: string;
  width: number;
  height: number;
}

/** Products shown in the gallery, in order. Phase 7 makes this editable in admin. */
const slugs = [
  "suede-east-west-bag", "crafted-cognac-cologne", "floral-spiral-planner", "mk-dome-satchel", "kraft-notebook-set",
  "ocean-gift-set", "steve-madden-quilted-flap", "pink-leather-journal", "mk-python-crescent-bag", "the-quiet-harmattan",
  "ck-monogram-camera-bag", "glitter-gel-pens", "dish-wash", "mk-signature-shoulder-bag", "verse-cards",
  "mahogany-teakwood-cologne", "steve-madden-vanity-crossbody", "sketch-journal",
];

export function getGalleryItems(): GalleryItem[] {
  return slugs.flatMap((s) => {
    const p = getProduct(s);
    if (!p) return [];
    const i = p.images[0];
    return [{ src: i.src, alt: i.alt, width: i.width, height: i.height, caption: p.name, href: `/product/${p.slug}` }];
  });
}
