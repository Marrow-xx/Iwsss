"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import type { ProductImage as Img } from "@/lib/catalog/types";
import { ProductImage } from "@/components/product/ProductImage";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { ArrowIcon } from "@/components/ui/Icons";

/**
 * Picture flip: a product photo that turns over in 3D to show the
 * story behind it. Hover or focus on desktop, tap on touch.
 */
export function FlipCard({ image, title, body, href, index }: { image: Img; title: string; body: string; href: string; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const reduced = usePrefersReducedMotion();

  return (
    <div
      className="group relative aspect-[3/4] [perspective:1400px]"
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        animate={reduced ? undefined : { rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      >
        {/* Front */}
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-expanded={flipped}
          aria-label={`${title}: show story`}
          className="absolute inset-0 shadow-paper [backface-visibility:hidden]"
          style={{ opacity: reduced && flipped ? 0 : 1 }}
        >
          <ProductImage image={image} sizes="(min-width: 1024px) 30vw, 50vw" className="h-full w-full" />
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-left">
            <span className="font-serif text-2xl leading-none md:text-3xl">{title}</span>
            <span className="eyebrow text-stone">0{index + 1}</span>
          </span>
        </button>
        {/* Back */}
        <div
          className="paper-grain absolute inset-0 flex flex-col justify-between bg-espresso p-6 text-ivory [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-8"
          style={reduced ? { transform: "none", opacity: flipped ? 1 : 0, pointerEvents: flipped ? "auto" : "none" } : undefined}
        >
          <span className="eyebrow text-sand">0{index + 1} · {title}</span>
          <p className="font-serif text-2xl leading-snug md:text-[1.75rem]">{body}</p>
          <Link href={href} className="eyebrow group/l inline-flex items-center gap-3 text-sand hover:text-ivory" tabIndex={flipped ? 0 : -1}>
            Explore <ArrowIcon width={16} className="transition-transform group-hover/l:translate-x-1" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
