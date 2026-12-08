import "server-only";
import crypto from "crypto";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import type { Order, OrderItem, Payment, ShippingAddress } from "./types";

/** Order storage (PostgreSQL via Prisma). */
type Row = Prisma.OrderGetPayload<{ include: { payments: true } }>;
const include = { payments: { orderBy: { createdAt: "asc" as const } } };
const json = (v: unknown) => v as Prisma.InputJsonValue;

function toOrder(r: Row): Order {
  return {
    id: r.id,
    number: r.number,
    accessToken: r.accessToken,
    email: r.email,
    phone: r.phone,
    userId: r.userId ?? undefined,
    status: r.status,
    items: r.items as unknown as OrderItem[],
    subtotal: r.subtotal,
    deliveryFee: r.deliveryFee,
    total: r.total,
    currency: "GHS",
    delivery: r.delivery as unknown as Order["delivery"],
    shippingAddress: r.shippingAddress as unknown as ShippingAddress,
    history: r.history as unknown as Order["history"],
    stockTaken: r.stockTaken,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    payments: r.payments.map((p): Payment => ({
      provider: p.provider as Payment["provider"], reference: p.reference, method: p.method as Payment["method"], status: p.status,
      amount: p.amount, channel: p.channel ?? undefined, verifiedAt: p.verifiedAt?.toISOString(),
    })),
  };
}

const paymentData = (p: Payment) => ({
  provider: p.provider, method: p.method, status: p.status, amount: p.amount, channel: p.channel ?? null, verifiedAt: p.verifiedAt ? new Date(p.verifiedAt) : null,
});

export function newOrderNumber() {
  return `IW-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto.randomInt(10, 99)}`;
}

export const newToken = () => crypto.randomBytes(18).toString("base64url");

export async function createOrder(o: Order) {
  await db.order.create({
    data: {
      id: o.id, number: o.number, accessToken: o.accessToken, email: o.email, phone: o.phone, userId: o.userId ?? null, status: o.status,
      items: json(o.items), subtotal: o.subtotal, deliveryFee: o.deliveryFee, total: o.total, delivery: json(o.delivery),
      shippingAddress: json(o.shippingAddress), history: json(o.history ?? []), stockTaken: !!o.stockTaken,
      createdAt: new Date(o.createdAt),
      payments: { create: o.payments.map((p) => ({ reference: p.reference, ...paymentData(p) })) },
    },
  });
  return o;
}

export async function findOrderByNumber(number: string) {
  const r = await db.order.findUnique({ where: { number }, include });
  return r ? toOrder(r) : undefined;
}

export async function findOrderByReference(reference: string) {
  const p = await db.payment.findUnique({ where: { reference }, select: { order: { include } } });
  return p ? toOrder(p.order) : undefined;
}

export async function listOrders(filter?: { email?: string; userId?: string }) {
  const rows = await db.order.findMany({
    where: { email: filter?.email ? { equals: filter.email, mode: "insensitive" } : undefined, userId: filter?.userId },
    include,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toOrder);
}

/**
 * Read-modify-write of one order. The row is locked for the length of the
 * transaction, so a webhook and a browser callback can't both act on it.
 */
export async function updateOrder(number: string, fn: (o: Order) => Order) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE number = ${number} FOR UPDATE`;
    const r = await tx.order.findUnique({ where: { number }, include });
    if (!r) return undefined;
    const before = toOrder(r);
    const after = fn(before);
    if (after === before) return before;
    for (const p of after.payments) {
      await tx.payment.upsert({ where: { reference: p.reference }, create: { orderId: r.id, reference: p.reference, ...paymentData(p) }, update: paymentData(p) });
    }
    const saved = await tx.order.update({
      where: { number },
      data: { status: after.status, history: json(after.history ?? []), stockTaken: !!after.stockTaken, userId: after.userId ?? null },
      include,
    });
    return toOrder(saved);
  });
}
