/**
 * Runs on every deploy (see "build" in package.json). Safe to repeat:
 * - creates the public photo bucket in Supabase Storage if it's missing
 * - loads the starting catalogue only when the products table is empty,
 *   so it never overwrites changes made in the admin.
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { products } from "../src/lib/catalog/seed-data";

const db = new PrismaClient();

async function ensureBucket() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return console.log("seed: Supabase Storage not configured, skipping bucket");
  const id = process.env.SUPABASE_STORAGE_BUCKET || "product-photos";
  const headers = { authorization: `Bearer ${key}`, apikey: key, "content-type": "application/json" };
  const got = await fetch(`${url}/storage/v1/bucket/${id}`, { headers });
  if (got.ok) return console.log(`seed: bucket "${id}" exists`);
  const res = await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers,
    body: JSON.stringify({ id, name: id, public: true, file_size_limit: 15 * 1024 * 1024, allowed_mime_types: ["image/webp"] }),
  });
  console.log(res.ok ? `seed: created public bucket "${id}"` : `seed: could not create bucket (${res.status}) ${await res.text()}`);
}

async function seedProducts() {
  const count = await db.product.count();
  if (count > 0) return console.log(`seed: ${count} products already in the database, nothing to load`);
  for (const p of products) {
    await db.product.create({
      data: {
        id: p.id, slug: p.slug, name: p.name, brand: p.brand ?? null, category: p.category, price: p.price,
        compareAtPrice: p.compareAtPrice ?? null, description: p.description, details: p.details, tags: p.tags,
        images: p.images as unknown as Prisma.InputJsonValue, stock: p.stock, featured: !!p.featured, hidden: false,
        createdAt: new Date(p.createdAt),
        variants: {
          create: p.variants.map((v, position) => ({
            id: v.id, option: v.option, name: v.name, price: v.price ?? null, stock: v.stock, position,
            image: v.image ? (v.image as unknown as Prisma.InputJsonValue) : undefined,
          })),
        },
      },
    });
  }
  console.log(`seed: loaded ${products.length} products`);
}

async function main() {
  await ensureBucket();
  await seedProducts();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
