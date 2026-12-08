import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import type { CategorySlug, Product, ProductImage, ProductVariant } from "./types";

/**
 * Catalogue storage (PostgreSQL via Prisma). The whole catalogue is small,
 * so it's read in one query per request and filtered in memory.
 */
type Row = Prisma.ProductGetPayload<{ include: { variants: true } }>;

function toProduct(r: Row): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand ?? undefined,
    category: r.category as CategorySlug,
    price: r.price,
    compareAtPrice: r.compareAtPrice ?? undefined,
    currency: "GHS",
    description: r.description,
    details: r.details,
    tags: r.tags,
    images: r.images as unknown as ProductImage[],
    stock: r.stock,
    featured: r.featured,
    hidden: r.hidden,
    createdAt: r.createdAt.toISOString(),
    variants: r.variants
      .sort((a, b) => a.position - b.position)
      .map((v): ProductVariant => ({ id: v.id, option: v.option as ProductVariant["option"], name: v.name, price: v.price ?? undefined, stock: v.stock, image: (v.image as unknown as ProductImage) ?? undefined })),
  };
}

/** Every product, hidden ones included. Cached for the length of one request. */
export const allProducts = cache(async (): Promise<Product[]> => {
  const rows = await db.product.findMany({ include: { variants: true }, orderBy: { createdAt: "desc" } });
  return rows.map(toProduct);
});

export async function findProductById(id: string) {
  const r = await db.product.findUnique({ where: { id }, include: { variants: true } });
  return r ? toProduct(r) : undefined;
}

export async function slugTaken(slug: string, exceptId?: string) {
  const r = await db.product.findUnique({ where: { slug }, select: { id: true } });
  return !!r && r.id !== exceptId;
}

const json = (v: unknown) => v as Prisma.InputJsonValue;

/** Creates or replaces a product and its options in one transaction. */
export async function saveProductRecord(p: Product) {
  const data = {
    slug: p.slug, name: p.name, brand: p.brand ?? null, category: p.category, price: p.price,
    compareAtPrice: p.compareAtPrice ?? null, description: p.description, details: p.details, tags: p.tags,
    images: json(p.images), stock: p.stock, featured: !!p.featured, hidden: !!p.hidden,
  };
  await db.$transaction(async (tx) => {
    await tx.product.upsert({ where: { id: p.id }, create: { id: p.id, createdAt: new Date(p.createdAt), ...data }, update: data });
    await tx.productVariant.deleteMany({ where: { productId: p.id, id: { notIn: p.variants.map((v) => v.id) } } });
    for (const [position, v] of p.variants.entries()) {
      const vd = { option: v.option, name: v.name, price: v.price ?? null, stock: v.stock, image: v.image ? json(v.image) : undefined, position };
      await tx.productVariant.upsert({ where: { id: v.id }, create: { id: v.id, productId: p.id, ...vd }, update: { ...vd, image: v.image ? json(v.image) : json(null) } });
    }
  });
}

export async function deleteProductRecord(id: string) {
  await db.product.delete({ where: { id } }).catch(() => undefined);
}

export async function setProductHiddenRecord(id: string, hidden: boolean) {
  const p = await db.product.findUnique({ where: { id }, select: { images: true } });
  if (!p) return;
  const noPhoto = !(p.images as unknown[]).length;
  await db.product.update({ where: { id }, data: { hidden: hidden || noPhoto } });
}

/** Takes paid items off stock (never below zero), all or nothing. */
export async function takeStock(items: { productId: string; variantId?: string; quantity: number }[]) {
  await db.$transaction(
    items.map((i) =>
      i.variantId
        ? db.$executeRaw`UPDATE "ProductVariant" SET stock = GREATEST(stock - ${i.quantity}, 0) WHERE id = ${i.variantId}`
        : db.$executeRaw`UPDATE "Product" SET stock = GREATEST(stock - ${i.quantity}, 0) WHERE id = ${i.productId}`,
    ),
  );
}
