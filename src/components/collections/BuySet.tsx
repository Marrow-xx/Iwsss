"use client";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { useCart } from "@/lib/cart/store";
import { Button } from "@/components/ui/Button";

/** Adds every in-stock piece of a collection to the bag (first available option for products with variants). */
export function BuySet({ products }: { products: Product[] }) {
  const add = useCart((s) => s.add);
  const lines = products.flatMap((p) => {
    const v = p.variants.find((x) => x.stock > 0);
    if (p.variants.length && !v) return [];
    if (!p.variants.length && p.stock < 1) return [];
    return [{ p, v }];
  });
  const total = lines.reduce((n, { p, v }) => n + (v?.price ?? p.price), 0);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Button
        arrow
        onClick={() =>
          lines.forEach(({ p, v }) =>
            add({
              productId: p.id, slug: p.slug, variantId: v?.id, name: p.name, variantName: v?.name,
              image: (v?.image ?? p.images[0]).src, unitPrice: v?.price ?? p.price, maxQuantity: v?.stock ?? p.stock,
            }),
          )
        }
      >
        Add the set to bag
      </Button>
      <p className="text-sm opacity-75">{lines.length} pieces · {formatGHS(total)}</p>
    </div>
  );
}
