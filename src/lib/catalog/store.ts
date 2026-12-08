import "server-only";
import fs from "fs";
import path from "path";
import { products as seed } from "./seed-data";
import type { Product } from "./types";

/**
 * Editable catalogue. The admin dashboard saves products to
 * .data/products.json; until the first save the seed data is used.
 * Reads are synchronous and cached by file modification time so the
 * existing catalogue functions keep their simple signatures.
 * Phase 8 replaces this file with Prisma.
 */
const FILE = path.join(process.cwd(), ".data", "products.json");
let cache: { mtime: number; rows: Product[] } | null = null;

export function allProducts(): Product[] {
  let mtime = 0;
  try {
    mtime = fs.statSync(FILE).mtimeMs;
  } catch {
    return seed;
  }
  if (!cache || cache.mtime !== mtime) {
    try {
      cache = { mtime, rows: JSON.parse(fs.readFileSync(FILE, "utf8")) };
    } catch {
      return cache?.rows ?? seed;
    }
  }
  return cache.rows;
}

let queue: Promise<unknown> = Promise.resolve();

/** Serialised read-modify-write of the whole catalogue. */
export function mutateProducts<R>(fn: (rows: Product[]) => { rows: Product[]; result: R }): Promise<R> {
  const run = queue.then(async () => {
    const { rows, result } = fn(structuredClone(allProducts()));
    await fs.promises.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmp, JSON.stringify(rows, null, 2));
    await fs.promises.rename(tmp, FILE);
    cache = null;
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/** Takes paid items off stock (never below zero). */
export function takeStock(items: { productId: string; variantId?: string; quantity: number }[]) {
  return mutateProducts((rows) => {
    for (const i of items) {
      const p = rows.find((r) => r.id === i.productId);
      if (!p) continue;
      const v = i.variantId ? p.variants.find((x) => x.id === i.variantId) : undefined;
      if (v) v.stock = Math.max(0, v.stock - i.quantity);
      else p.stock = Math.max(0, p.stock - i.quantity);
    }
    return { rows, result: undefined };
  });
}
