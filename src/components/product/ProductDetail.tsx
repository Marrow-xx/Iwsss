"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product, ProductImage } from "@/lib/catalog/types";
import { cn } from "@/lib/cn";
import { formatGHS } from "@/lib/money";
import { useCart } from "@/lib/cart/store";
import { useWishlist } from "@/lib/cart/wishlist";
import { Button } from "@/components/ui/Button";
import { HeartIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { ProductGallery } from "./ProductGallery";

interface Props {
  product: Product;
  collections: { slug: string; title: string }[];
}

const tabs = ["Details", "Delivery & payment", "Returns"] as const;

export function ProductDetail({ product, collections }: Props) {
  // All photos: product shots plus any variant shots not already included
  const images = useMemo(() => {
    const list: ProductImage[] = [...product.images];
    product.variants.forEach((v) => v.image && !list.some((i) => i.src === v.image!.src) && list.push(v.image));
    return list;
  }, [product]);

  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Details");
  const [active, setActive] = useState(() => {
    const src = firstAvailable?.image?.src;
    return Math.max(0, src ? images.findIndex((i) => i.src === src) : 0);
  });
  const [added, setAdded] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.ids.includes(product.id));

  const variant = product.variants.find((v) => v.id === variantId);
  const price = variant?.price ?? product.price;
  const stock = variant ? variant.stock : product.stock;
  const image = images[active] ?? images[0];

  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (id: string) => {
    setVariantId(id);
    setQty(1);
    const v = product.variants.find((x) => x.id === id);
    if (v?.image) setActive(Math.max(0, images.findIndex((i) => i.src === v.image!.src)));
  };

  const addToBag = () => {
    add(
      { productId: product.id, slug: product.slug, variantId: variant?.id, name: product.name, variantName: variant?.name, image: (variant?.image ?? image).src, unitPrice: price, maxQuantity: stock },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <ProductGallery images={images} active={active} onActive={setActive} name={product.name} />
        </div>

        <div className="lg:col-span-5 lg:pt-6">
          <div className="lg:sticky lg:top-28">
            {product.brand && <p className="eyebrow mb-3 text-stone">{product.brand}</p>}
            <h1 className="text-headline font-serif">{product.name}</h1>
            <p className="mt-4 font-serif text-3xl">
              {formatGHS(price)}
              {product.compareAtPrice && <span className="ml-3 text-xl text-stone line-through">{formatGHS(product.compareAtPrice)}</span>}
            </p>
            <p className="mt-6 max-w-md leading-relaxed text-charcoal">{product.description}</p>
            {product.placeholder && <p className="mt-3 text-sm italic text-terracotta">Sample product: details and cover will be replaced.</p>}

            {product.variants.length > 0 && (
              <fieldset className="mt-8">
                <legend className="eyebrow mb-3">
                  {product.variants[0].option}: <span className="normal-case tracking-normal text-stone">{variant?.name}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => pick(v.id)}
                      aria-pressed={v.id === variantId}
                      disabled={v.stock === 0}
                      className={cn(
                        "border px-4 py-2.5 text-sm transition-colors",
                        v.id === variantId ? "border-espresso bg-espresso text-ivory" : "border-espresso/25 hover:border-espresso",
                        v.stock === 0 && "cursor-not-allowed line-through opacity-40",
                      )}
                    >
                      {v.name}
                      {v.price && v.price !== product.price ? <span className="ml-2 opacity-60">{formatGHS(v.price)}</span> : null}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <p className={cn("mt-6 flex items-center gap-2 text-sm", stock === 0 ? "text-burgundy" : stock <= 3 ? "text-terracotta" : "text-olive")}>
              <span className="h-2 w-2 rounded-full bg-current" aria-hidden />
              {stock === 0 ? "Sold out" : stock <= 3 ? `Only ${stock} left` : "In stock, ready to send"}
            </p>

            <div ref={buyRef} className="mt-6 flex gap-3">
              <div className="flex items-center border border-espresso/25">
                <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><MinusIcon width={14} /></button>
                <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                <button type="button" className="grid h-full w-11 place-items-center disabled:opacity-30" disabled={qty >= stock} onClick={() => setQty((q) => Math.min(stock, q + 1))} aria-label="Increase quantity"><PlusIcon width={14} /></button>
              </div>
              <Button className="flex-1" disabled={stock === 0} onClick={addToBag}>
                {stock === 0 ? "Sold out" : added ? "Added" : "Add to bag"}
              </Button>
              <button type="button" onClick={() => toggle(product.id)} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} className="grid w-14 place-items-center border border-espresso/25 hover:border-espresso">
                <motion.span animate={{ scale: wished ? [1, 1.3, 1] : 1 }}><HeartIcon filled={wished} className={wished ? "text-burgundy" : ""} /></motion.span>
              </button>
            </div>

            {collections.length > 0 && (
              <p className="mt-6 text-sm text-charcoal">
                Part of{" "}
                {collections.map((c, i) => (
                  <span key={c.slug}>
                    {i > 0 && ", "}
                    <Link href={`/collections/${c.slug}`} className="link-draw italic">{c.title}</Link>
                  </span>
                ))}
              </p>
            )}

            <div className="mt-10 border-t border-espresso/15">
              <div role="tablist" aria-label="Product information" className="flex gap-6 overflow-x-auto">
                {tabs.map((t) => (
                  <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("eyebrow relative whitespace-nowrap py-4", tab === t ? "text-espresso" : "text-stone hover:text-espresso")}>
                    {t}
                    {tab === t && <motion.span layoutId="pdp-tab" className="absolute inset-x-0 top-0 h-px bg-espresso" />}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="pb-2 text-sm leading-relaxed text-charcoal">
                  {tab === "Details" && (
                    <ul className="space-y-2">
                      {product.details.map((d) => (<li key={d}>— {d}</li>))}
                      {product.details.length === 0 && <li>Details coming soon.</li>}
                    </ul>
                  )}
                  {tab === "Delivery & payment" && (
                    <div className="space-y-2">
                      <p>We deliver across Ghana. Delivery fees and timings are shown at checkout before you pay.</p>
                      <p>Pay with Mobile Money (MTN, Telecel, AirtelTigo) or Visa and Mastercard. Prices are in Ghana cedis.</p>
                    </div>
                  )}
                  {tab === "Returns" && (
                    <p>Unused items in their original packaging can be returned within 7 days of delivery. For hygiene reasons opened body care products can't be returned. <Link href="/faq" className="link-draw">Read the full policy</Link>.</p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky add-to-bag bar on phones, once the main button scrolls away */}
      <AnimatePresence>
        {showBar && stock > 0 && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-espresso/10 bg-ivory/95 px-4 py-3 backdrop-blur lg:hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg leading-tight">{product.name}</p>
              <p className="text-sm text-stone">{formatGHS(price)}{variant ? ` · ${variant.name}` : ""}</p>
            </div>
            <Button onClick={addToBag} className="px-5 py-3.5">{added ? "Added" : "Add to bag"}</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
