"use server";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { mutateProducts } from "@/lib/catalog/store";
import type { Product } from "@/lib/catalog/types";
import { findOrderByNumber, updateOrder } from "@/lib/orders/repository";
import { takeStockOnce } from "@/lib/orders/fulfil";
import type { OrderStatus } from "@/lib/orders/types";

async function admin() {
  const user = await requireAdmin();
  if (!user) throw new Error("Not allowed");
  return user;
}

/** Product pages are pre-built; refresh them all after a change. */
const refreshStore = () => revalidatePath("/", "layout");

export const slugify = async (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

const cedis = z.coerce.number().min(0, "Price can't be negative").max(1_000_000);
const image = z.object({ src: z.string().regex(/^\/(uploads|products)\//), alt: z.string().trim().max(200), width: z.number().int().positive(), height: z.number().int().positive() });

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Give the product a name").max(120),
  slug: z.string().trim().max(80).optional(),
  brand: z.string().trim().max(60).optional(),
  category: z.enum(["bags", "books", "stationery", "body-care", "home-care"]),
  price: cedis.refine((v) => v > 0, "Enter a price"),
  compareAtPrice: z.union([z.literal(""), cedis]).optional(),
  stock: z.coerce.number().int("Whole numbers only").min(0).max(100000),
  description: z.string().trim().min(10, "Write a sentence or two about it").max(2000),
  details: z.string().max(3000).optional(),
  tags: z.string().max(500).optional(),
  featured: z.boolean(),
  hidden: z.boolean(),
  images: z.array(image).max(12),
  variants: z
    .array(z.object({ id: z.string().optional(), option: z.enum(["Colour", "Scent", "Size", "Edition"]), name: z.string().trim().min(1, "Name each option").max(60), stock: z.coerce.number().int().min(0).max(100000), price: z.union([z.literal(""), cedis]).optional(), imageIndex: z.number().int().min(-1).optional() }))
    .max(30),
});
export type ProductInput = z.input<typeof productSchema>;
export type SaveResult = { ok: true; id: string; slug: string; hiddenBecauseNoPhoto?: boolean } | { ok: false; error: string; fields?: Record<string, string> };

const pes = (c: number) => Math.round(c * 100);

export async function saveProduct(input: ProductInput): Promise<SaveResult> {
  await admin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const d = parsed.data;
  const slug = (await slugify(d.slug || d.name)) || `product-${crypto.randomBytes(3).toString("hex")}`;
  const noPhoto = d.images.length === 0;

  return mutateProducts<SaveResult>((rows) => {
    if (rows.some((p) => p.slug === slug && p.id !== d.id)) return { rows, result: { ok: false, error: "Another product already uses this web address.", fields: { slug: "Already used. Change the name or web address." } } };
    const existing = d.id ? rows.find((p) => p.id === d.id) : undefined;
    if (d.id && !existing) return { rows, result: { ok: false, error: "This product no longer exists." } };
    const product: Product = {
      id: existing?.id ?? `prd_${slug}`,
      slug,
      name: d.name,
      brand: d.brand || undefined,
      category: d.category,
      price: pes(d.price),
      compareAtPrice: d.compareAtPrice === "" || d.compareAtPrice == null ? undefined : pes(d.compareAtPrice),
      currency: "GHS",
      description: d.description,
      details: (d.details ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
      tags: (d.tags ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
      images: d.images.map((i) => ({ ...i, alt: i.alt || d.name })),
      variants: d.variants.map((v) => ({
        id: v.id || `var_${slug}_${crypto.randomBytes(3).toString("hex")}`,
        option: v.option,
        name: v.name,
        stock: v.stock,
        price: v.price === "" || v.price == null ? undefined : pes(v.price),
        image: v.imageIndex != null && v.imageIndex >= 0 ? d.images[v.imageIndex] : undefined,
      })),
      stock: d.stock,
      featured: d.featured,
      hidden: d.hidden || noPhoto,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    // Ids are referenced by carts and orders, so an existing product keeps its id even if the slug changes.
    const next = existing ? rows.map((p) => (p.id === existing.id ? product : p)) : [product, ...rows];
    return { rows: next, result: { ok: true, id: product.id, slug, hiddenBecauseNoPhoto: noPhoto && !d.hidden } };
  }).then((r) => {
    if (r.ok) refreshStore();
    return r;
  });
}

export async function setProductHidden(id: string, hidden: boolean) {
  await admin();
  await mutateProducts((rows) => ({ rows: rows.map((p) => (p.id === id ? { ...p, hidden: hidden || p.images.length === 0 } : p)), result: undefined }));
  refreshStore();
}

export async function deleteProduct(id: string) {
  await admin();
  await mutateProducts((rows) => ({ rows: rows.filter((p) => p.id !== id), result: undefined }));
  refreshStore();
}

/* ---------- Orders ---------- */

const statuses: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export type StatusState = { message?: string; ok?: boolean };
export async function setOrderStatus(_: StatusState, fd: FormData): Promise<StatusState> {
  const user = await admin();
  const number = String(fd.get("number"));
  const status = String(fd.get("status")) as OrderStatus;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || undefined;
  if (!statuses.includes(status)) return { message: "Unknown status" };
  const order = await findOrderByNumber(number);
  if (!order) return { message: "Order not found" };
  if (status === order.status && !note) return { message: "Nothing changed." };

  const now = new Date().toISOString();
  const paidByHand = order.status === "PENDING_PAYMENT" && status !== "PENDING_PAYMENT" && status !== "CANCELLED";
  if (paidByHand && fd.get("confirmPaid") !== "1") {
    return { message: "Tick the box to confirm you've received the money for this order (for example by MoMo sent to the shop's number or cash on delivery)." };
  }
  const updated = await updateOrder(number, (o) => ({
    ...o,
    status,
    payments: paidByHand ? [...o.payments, { provider: "manual" as const, reference: `manual-${Date.now()}`, method: "mobile_money" as const, status: "SUCCESS" as const, amount: o.total, verifiedAt: now }] : o.payments,
    history: [...(o.history ?? []), { at: now, status, note: paidByHand ? `Payment received outside the site. ${note ?? ""}`.trim() : note, by: user.email }],
  }));
  if (updated) await takeStockOnce(updated);
  revalidatePath(`/admin/orders/${number}`);
  revalidatePath("/admin/orders");
  return { ok: true, message: "Order updated." };
}
