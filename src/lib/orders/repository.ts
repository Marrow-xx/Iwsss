import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Order } from "./types";

/**
 * Order storage. This file-backed version keeps development simple;
 * phase 8 swaps it for PostgreSQL (Prisma Order/Payment models) behind
 * the same functions.
 */
const FILE = path.join(process.cwd(), ".data", "orders.json");
let queue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<Order[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}

async function writeAll(orders: Order[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(orders, null, 2));
}

/** Serialises writes so concurrent requests don't clobber each other. */
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

export function newOrderNumber() {
  return `IW-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto.randomInt(10, 99)}`;
}

export const newToken = () => crypto.randomBytes(18).toString("base64url");

export async function createOrder(order: Order) {
  return locked(async () => {
    const all = await readAll();
    all.push(order);
    await writeAll(all);
    return order;
  });
}

export async function findOrderByNumber(number: string) {
  return (await readAll()).find((o) => o.number === number);
}

export async function findOrderByReference(reference: string) {
  return (await readAll()).find((o) => o.payments.some((p) => p.reference === reference));
}

export async function listOrders(filter?: { email?: string; userId?: string }) {
  const all = await readAll();
  return all
    .filter((o) => !filter?.email || o.email.toLowerCase() === filter.email.toLowerCase())
    .filter((o) => !filter?.userId || o.userId === filter.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrder(number: string, fn: (o: Order) => Order) {
  return locked(async () => {
    const all = await readAll();
    const i = all.findIndex((o) => o.number === number);
    if (i < 0) return undefined;
    all[i] = { ...fn(all[i]), updatedAt: new Date().toISOString() };
    await writeAll(all);
    return all[i];
  });
}
