"use client";
import { useState } from "react";
import { cn as clsx } from "@/lib/cn";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { useCart } from "@/lib/cart/store";
import { useWishlist } from "@/lib/cart/wishlist";
import { Button } from "@/components/ui/Button";
import { HeartIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { ProductImage } from "./ProductImage";

/** Gallery + variant picker + add to bag for the product page. */
export function ProductBuyBox({ product }: { product: Product }) {
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.ids.includes(product.id));

  const variant = product.variants.find((v) => v.id === variantId);
  const price = variant?.price ?? product.price;
  const stock = variant ? variant.stock : product.stock;
  const image = variant?.image ?? product.images[0];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <div className="relative aspect-[4/5] overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={image.src}
              className="absolute inset-0"
              initial={{ clipPath: "inset(0 0 0 100%)" }}
              animate={{ clipPath: "inset(0 0 0 0%)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            >
              <ProductImage image={image} sizes="(min-width: 1024px) 55vw, 100vw" priority className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="lg:col-span-5 lg:pt-10">
        {product.brand && <p className="eyebrow mb-3 text-stone">{product.brand}</p>}
        <h1 className="text-headline font-serif">{product.name}</h1>
        <p className="mt-4 font-serif text-3xl">{formatGHS(price)}</p>
        <p className="mt-6 max-w-md leading-relaxed text-charcoal">{product.description}</p>

        {product.variants.length > 0 && (
          <fieldset className="mt-8">
            <legend className="eyebrow mb-3">
              {product.variants[0].option}: <span className="text-stone normal-case tracking-normal">{variant?.name}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => { setVariantId(v.id); setQty(1); }}
                  aria-pressed={v.id === variantId}
                  disabled={v.stock === 0}
                  className={clsx(
                    "border px-4 py-2.5 text-sm transition-colors",
                    v.id === variantId ? "border-espresso bg-espresso text-ivory" : "border-espresso/25 hover:border-espresso",
                    v.stock === 0 && "cursor-not-allowed line-through opacity-40",
                  )}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <p className={clsx("mt-6 text-sm", stock === 0 ? "text-burgundy" : stock <= 3 ? "text-terracotta" : "text-olive")}>
          {stock === 0 ? "Sold out" : stock <= 3 ? `Only ${stock} left` : "In stock"}
        </p>

        <div className="mt-6 flex gap-3">
          <div className="flex items-center border border-espresso/25">
            <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><MinusIcon width={14} /></button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" className="grid h-full w-11 place-items-center disabled:opacity-30" disabled={qty >= stock} onClick={() => setQty((q) => Math.min(stock, q + 1))} aria-label="Increase quantity"><PlusIcon width={14} /></button>
          </div>
          <Button
            className="flex-1"
            disabled={stock === 0}
            onClick={() =>
              add(
                {
                  productId: product.id, slug: product.slug, variantId: variant?.id, name: product.name, variantName: variant?.name,
                  image: image.src, unitPrice: price, maxQuantity: stock,
                },
                qty,
              )
            }
          >
            {stock === 0 ? "Sold out" : "Add to bag"}
          </Button>
          <button
            type="button"
            onClick={() => toggle(product.id)}
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
            className="grid w-14 place-items-center border border-espresso/25 hover:border-espresso"
          >
            <HeartIcon filled={wished} className={wished ? "text-burgundy" : ""} />
          </button>
        </div>

        {product.details.length > 0 && (
          <div className="mt-10 border-t border-espresso/15 pt-6">
            <p className="eyebrow mb-4">Details</p>
            <ul className="space-y-2 text-sm text-charcoal">
              {product.details.map((d) => (<li key={d}>— {d}</li>))}
            </ul>
          </div>
        )}
        <div className="mt-6 border-t border-espresso/15 pt-6 text-sm text-charcoal">
          <p className="eyebrow mb-3">Delivery</p>
          <p>Delivered across Ghana. Pay with Mobile Money or card at checkout.</p>
        </div>
      </div>
    </div>
  );
}
