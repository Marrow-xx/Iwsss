/**
 * Catalogue domain types. These mirror the Prisma models in
 * prisma/schema.prisma so the in-memory seed data and the database
 * can be swapped without touching any UI component.
 */

export type CategorySlug = "bags" | "books" | "stationery" | "body-care" | "home-care";

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  /** Accent token used for this category's editorial moments */
  tone: "olive" | "terracotta" | "burgundy" | "taupe" | "sage";
}

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProductVariant {
  id: string;
  /** e.g. "Ocean", "Plum", "8 oz" */
  name: string;
  /** Type of option, shown as the selector label */
  option: "Colour" | "Scent" | "Size" | "Edition";
  /** Overrides product price when set (GHS pesewas) */
  price?: number;
  stock: number;
  image?: ProductImage;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand?: string;
  category: CategorySlug;
  /** Price in pesewas (1 GHS = 100 pesewas) to avoid float rounding */
  price: number;
  compareAtPrice?: number;
  currency: "GHS";
  description: string;
  details: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  /** Used when a product has no variants */
  stock: number;
  tags: string[];
  /** ISO date; drives "New arrivals" and "Newest" sorting */
  createdAt: string;
  featured?: boolean;
  /** Hidden products stay in the admin but are not shown or sold */
  hidden?: boolean;
  /** Seed-only marker for items that still need real photos/data */
  placeholder?: boolean;
}
