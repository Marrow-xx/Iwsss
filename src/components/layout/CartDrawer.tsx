"use client";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { formatGHS } from "@/lib/money";
import { lineKey, selectSubtotal, useCart } from "@/lib/cart/store";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { ButtonLink } from "@/components/ui/Button";

export function CartDrawer() {
  const { lines, isOpen, close, setQuantity, remove } = useCart();
  const subtotal = useCart(selectSubtotal);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-espresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="fixed bottom-0 right-0 top-0 z-[71] flex w-full max-w-md flex-col bg-ivory shadow-lift"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-espresso/10 px-6 py-5">
              <h2 className="font-serif text-3xl">Your bag</h2>
              <button type="button" onClick={close} className="grid h-10 w-10 place-items-center" aria-label="Close bag">
                <CloseIcon />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
                <p className="font-serif text-2xl italic text-stone">Your bag is waiting to be filled.</p>
                <ButtonLink href="/shop" variant="outline" onClick={close}>Browse the shop</ButtonLink>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-espresso/10 overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const key = lineKey(l);
                      return (
                        <motion.li key={key} layout exit={{ opacity: 0, x: 40 }} className="flex gap-4 py-5">
                          <Link href={`/product/${l.slug}`} onClick={close} className="product-tile relative h-28 w-24 shrink-0">
                            <Image src={l.image} alt="" fill sizes="96px" className="object-contain p-2" unoptimized={l.image.endsWith(".svg")} />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <p className="font-serif text-lg leading-tight">{l.name}</p>
                            {l.variantName && <p className="text-sm text-stone">{l.variantName}</p>}
                            <p className="mt-1 text-sm">{formatGHS(l.unitPrice)}</p>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center border border-espresso/20">
                                <button type="button" className="grid h-8 w-8 place-items-center" onClick={() => setQuantity(key, l.quantity - 1)} aria-label={`Decrease quantity of ${l.name}`}>
                                  <MinusIcon width={14} />
                                </button>
                                <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{l.quantity}</span>
                                <button
                                  type="button"
                                  className="grid h-8 w-8 place-items-center disabled:opacity-30"
                                  disabled={l.quantity >= l.maxQuantity}
                                  onClick={() => setQuantity(key, l.quantity + 1)}
                                  aria-label={`Increase quantity of ${l.name}`}
                                >
                                  <PlusIcon width={14} />
                                </button>
                              </div>
                              <button type="button" onClick={() => remove(key)} className="eyebrow link-draw text-stone">Remove</button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-espresso/10 px-6 py-6">
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow">Subtotal</span>
                    <span className="font-serif text-2xl">{formatGHS(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-sm text-stone">Delivery is calculated at checkout.</p>
                  <ButtonLink href="/checkout" onClick={close} className="mt-5 w-full" arrow>Checkout</ButtonLink>
                  <ButtonLink href="/bag" onClick={close} variant="ghost" className="mt-1 w-full">View bag</ButtonLink>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
