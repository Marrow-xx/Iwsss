"use client";
/**
 * Client cart. Persisted to localStorage so it survives page changes
 * and reloads. Prices are re-checked on the server at checkout
 * (phase 5), so nothing here is trusted for payment.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  productId: string;
  slug: string;
  variantId?: string;
  name: string;
  variantName?: string;
  image: string;
  unitPrice: number; // pesewas
  quantity: number;
  maxQuantity: number;
}

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  add: (line: Omit<CartLine, "quantity">, qty?: number) => void;
  setQuantity: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

export const lineKey = (l: Pick<CartLine, "productId" | "variantId">) => `${l.productId}::${l.variantId ?? ""}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (line, qty = 1) =>
        set((s) => {
          const key = lineKey(line);
          const existing = s.lines.find((l) => lineKey(l) === key);
          if (existing) {
            return {
              isOpen: true,
              lines: s.lines.map((l) =>
                lineKey(l) === key ? { ...l, quantity: Math.min(l.quantity + qty, l.maxQuantity) } : l,
              ),
            };
          }
          return { isOpen: true, lines: [...s.lines, { ...line, quantity: Math.min(qty, line.maxQuantity) }] };
        }),
      setQuantity: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (lineKey(l) === key ? { ...l, quantity: Math.max(0, Math.min(qty, l.maxQuantity)) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => lineKey(l) !== key) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    { name: "maison-cart", partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectSubtotal = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0);
