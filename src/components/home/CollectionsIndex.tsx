"use client";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring, useVelocity, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import type { Category } from "@/lib/catalog/types";
import { usePointerEffects } from "@/components/motion/hooks";
import { ArrowIcon } from "@/components/ui/Icons";

export interface CollectionEntry {
  category: Category;
  count: number;
  image: { src: string; alt: string };
}

const tones: Record<Category["tone"], string> = {
  olive: "bg-olive",
  terracotta: "bg-terracotta",
  burgundy: "bg-burgundy",
  taupe: "bg-taupe",
  sage: "bg-sage",
};

/**
 * FEATURED COLLECTIONS: a typographic index. On desktop a product
 * image follows the cursor and leans with its speed; on touch each
 * row shows its image inline instead.
 */
export function CollectionsIndex({ entries }: { entries: CollectionEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = usePointerEffects();
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 20, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 150, damping: 20, mass: 0.5 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2000, 2000], [-12, 12], { clamp: true });

  return (
    <section className="px-5 pb-28 md:px-10 md:pb-40" aria-labelledby="collections-title">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 flex items-end justify-between gap-6 border-b border-espresso/15 pb-6">
          <h2 id="collections-title" className="text-headline">Featured <span className="italic">collections</span></h2>
          <Link href="/shop" className="eyebrow link-draw hidden shrink-0 md:block">All products</Link>
        </div>

        <div
          ref={ref}
          className="relative"
          onPointerMove={(e) => {
            if (!pointer || !ref.current) return;
            const r = ref.current.getBoundingClientRect();
            x.set(e.clientX - r.left);
            y.set(e.clientY - r.top);
          }}
          onPointerLeave={() => setActive(null)}
        >
          <ul>
            {entries.map((entry, i) => (
              <li key={entry.category.slug} className="border-b border-espresso/15">
                <Link
                  href={`/shop?category=${entry.category.slug}`}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  data-cursor="Explore"
                  className="group relative flex items-center gap-5 py-6 md:gap-10 md:py-8"
                >
                  <span className="eyebrow w-8 shrink-0 text-stone">0{i + 1}</span>
                  {/* touch: inline thumbnail */}
                  <span className="product-tile relative h-20 w-16 shrink-0 md:hidden">
                    <Image src={entry.image.src} alt="" fill sizes="64px" className="object-contain p-1.5" unoptimized={entry.image.src.endsWith(".svg")} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-[clamp(2rem,6.5vw,6rem)] leading-none transition-[transform,color] duration-700 ease-[var(--ease-out-expo)] md:group-hover:translate-x-6 md:group-hover:italic">
                      {entry.category.name}
                    </span>
                    <span className="mt-2 block text-sm text-stone md:hidden">{entry.category.tagline}</span>
                  </span>
                  <span className="hidden text-right md:block">
                    <span className="block text-sm text-stone">{entry.category.tagline}</span>
                    <span className="eyebrow mt-1 block">{entry.count} pieces</span>
                  </span>
                  <span className={`hidden h-12 w-12 shrink-0 place-items-center rounded-full text-ivory opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:grid ${tones[entry.category.tone]}`}>
                    <ArrowIcon width={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {pointer && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 z-10 h-72 w-60"
              style={{ x: sx, y: sy, rotate, translateX: "-50%", translateY: "-50%" }}
            >
              <AnimatePresence mode="popLayout">
                {active !== null && (
                  <motion.div
                    key={active}
                    className="product-tile absolute inset-0 overflow-hidden shadow-lift"
                    initial={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                    animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                    exit={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Image src={entries[active].image.src} alt="" fill sizes="240px" className="object-contain p-5" unoptimized={entries[active].image.src.endsWith(".svg")} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
