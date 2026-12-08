"use client";
import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/lib/catalog/types";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { SplitText } from "@/components/motion/SplitText";
import { ProductCard } from "@/components/product/ProductCard";

/**
 * NEW ARRIVALS: an offset, magazine-style grid. On larger screens
 * alternate columns drift at different scroll speeds.
 */
export function NewArrivals({ products }: { products: Product[] }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>("[data-arrival]").forEach((el, i) => {
        gsap.fromTo(el, { y: 60, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: (i % 4) * 0.08,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.to("[data-drift]", {
          yPercent: -12, ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="bg-cream/60 px-5 py-24 md:px-10 md:py-36" aria-labelledby="arrivals-title">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-14 grid gap-6 md:mb-20 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="eyebrow mb-5 text-terracotta">Just in</p>
            <SplitText as="h2" text={"New\narrivals"} className="text-display font-serif" lineClassName={(i) => (i === 1 ? "italic pl-[10vw]" : undefined)} />
          </div>
          <Link href="/shop?sort=newest" className="eyebrow link-draw justify-self-start md:justify-self-end">
            See everything new
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-8 lg:grid-cols-4 lg:gap-y-20">
          {products.map((p, i) => (
            <li key={p.id} data-arrival className={i % 2 === 1 ? "mt-10 lg:mt-24" : undefined}>
              <div {...(i % 2 === 1 ? { "data-drift": "" } : {})}>
                <ProductCard product={p} sizes="(min-width: 1024px) 23vw, 48vw" aspect={i % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
