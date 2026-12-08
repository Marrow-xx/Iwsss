"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { formatGHS } from "@/lib/money";
import { lineKey, selectSubtotal, useCart } from "@/lib/cart/store";
import { ButtonLink } from "@/components/ui/Button";
import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";

export function BagView() {
  const { lines, setQuantity, remove } = useCart();
  const subtotal = useCart(selectSubtotal);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = mounted ? lines : [];

  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1400px]">
        <h1 className="text-display font-serif">Your <span className="italic">bag</span></h1>
        {mounted && items.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl italic text-stone">Nothing in here yet.</p>
            <ButtonLink href="/shop" arrow className="mt-8">Browse the shop</ButtonLink>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <ul className="divide-y divide-espresso/10 border-y border-espresso/10 lg:col-span-8">
              <AnimatePresence initial={false}>
                {items.map((l) => {
                  const key = lineKey(l);
                  return (
                    <motion.li key={key} layout exit={{ opacity: 0, height: 0 }} className="flex gap-5 py-6">
                      <Link href={`/product/${l.slug}`} className="product-tile relative h-36 w-28 shrink-0 md:h-44 md:w-36">
                        <Image src={l.image} alt="" fill sizes="144px" className="object-contain p-3" unoptimized={l.image.endsWith(".svg")} />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex justify-between gap-4">
                          <div>
                            <Link href={`/product/${l.slug}`} className="link-draw font-serif text-2xl leading-tight">{l.name}</Link>
                            {l.variantName && <p className="text-sm text-stone">{l.variantName}</p>}
                            <p className="mt-1 text-sm">{formatGHS(l.unitPrice)}</p>
                          </div>
                          <p className="font-serif text-xl tabular-nums">{formatGHS(l.unitPrice * l.quantity)}</p>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="flex items-center border border-espresso/20">
                            <button type="button" className="grid h-10 w-10 place-items-center" onClick={() => setQuantity(key, l.quantity - 1)} aria-label={`Decrease quantity of ${l.name}`}><MinusIcon width={14} /></button>
                            <span className="w-8 text-center tabular-nums" aria-live="polite">{l.quantity}</span>
                            <button type="button" className="grid h-10 w-10 place-items-center disabled:opacity-30" disabled={l.quantity >= l.maxQuantity} onClick={() => setQuantity(key, l.quantity + 1)} aria-label={`Increase quantity of ${l.name}`}><PlusIcon width={14} /></button>
                          </div>
                          <button type="button" onClick={() => remove(key)} className="eyebrow link-draw text-stone">Remove</button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
            <aside className="lg:col-span-4">
              <div className="bg-cream p-6 md:p-8 lg:sticky lg:top-28">
                <h2 className="eyebrow mb-6">Order summary</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatGHS(subtotal)}</dd></div>
                  <div className="flex justify-between text-stone"><dt>Delivery</dt><dd>From GH₵0 (pick up) · chosen at checkout</dd></div>
                </dl>
                <div className="mt-6 flex items-baseline justify-between border-t border-espresso/15 pt-6">
                  <span className="eyebrow">Total so far</span>
                  <span className="font-serif text-3xl tabular-nums">{formatGHS(subtotal)}</span>
                </div>
                <ButtonLink href="/checkout" arrow className="mt-6 w-full">Checkout</ButtonLink>
                <p className="mt-4 text-center text-xs text-stone">Mobile Money · Visa · Mastercard</p>
              </div>
            </aside>
          </div>
        )}
        <RecentlyViewed className="mt-32" />
      </div>
    </div>
  );
}
