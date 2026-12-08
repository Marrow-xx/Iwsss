import "server-only";
import { revalidatePath } from "next/cache";
import { takeStock } from "@/lib/catalog/store";
import { updateOrder } from "./repository";
import type { Order } from "./types";

/** Once an order is paid, take its items off stock exactly once. */
export async function takeStockOnce(order: Order) {
  if (order.status === "PENDING_PAYMENT" || order.status === "CANCELLED") return order;
  let flipped = false;
  // The flag is checked and set inside the serialised write, so two callers can't both take stock.
  const updated = await updateOrder(order.number, (o) => {
    if (o.stockTaken) return o;
    flipped = true;
    return { ...o, stockTaken: true };
  });
  if (flipped && updated) {
    await takeStock(updated.items);
    try {
      revalidatePath("/", "layout");
    } catch {}
  }
  return updated ?? order;
}
