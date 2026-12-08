import "server-only";
import { getProductsBySlug } from "@/lib/catalog";
import { deliveryFee, type DeliveryMethodId, type Region } from "@/lib/delivery";
import type { OrderItem } from "./types";

export interface CartInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export class PricingError extends Error {}

/**
 * Re-prices a cart on the server from the catalogue. Prices sent by the
 * browser are ignored, so a tampered cart can't change what's charged.
 */
export async function priceCart(lines: CartInput[], region: Region, method: DeliveryMethodId) {
  if (!lines.length) throw new PricingError("Your bag is empty.");
  const found = await getProductsBySlug(lines.map((l) => l.productId.replace(/^prd_/, "")));
  const byId = new Map(found.map((p) => [p.id, p]));
  const items: OrderItem[] = lines.map((l) => {
    const p = byId.get(l.productId);
    if (!p) throw new PricingError("An item in your bag is no longer available.");
    const v = l.variantId ? p.variants.find((x) => x.id === l.variantId) : undefined;
    if (p.variants.length && !v) throw new PricingError(`Please choose an option for ${p.name}.`);
    const stock = v ? v.stock : p.stock;
    if (l.quantity < 1 || !Number.isInteger(l.quantity)) throw new PricingError("Invalid quantity.");
    if (l.quantity > stock) throw new PricingError(stock === 0 ? `${p.name}${v ? ` (${v.name})` : ""} has just sold out.` : `Only ${stock} of ${p.name} left.`);
    return {
      productId: p.id, slug: p.slug, variantId: v?.id, name: p.name, variantName: v?.name,
      image: (v?.image ?? p.images[0]).src, unitPrice: v?.price ?? p.price, quantity: l.quantity,
    };
  });
  const d = deliveryFee(region, method);
  if (!d) throw new PricingError("That delivery option isn't available for your region.");
  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  return { items, subtotal, deliveryFee: d.fee, total: subtotal + d.fee, delivery: { method: d.id, label: d.label, eta: d.eta } };
}
