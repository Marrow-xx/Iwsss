"use client";
import { useRef } from "react";
import type { GalleryItem } from "@/lib/content/gallery";
import { gsap } from "@/components/motion/gsap";

const POOL = 14;

/**
 * IMAGE TRAIL. Moving the cursor (or dragging a finger sideways)
 * leaves a trail of product photos that settle and fade. A fixed
 * pool of nodes is reused, so nothing piles up in memory.
 */
export function ImageTrail({ items }: { items: GalleryItem[] }) {
  const area = useRef<HTMLDivElement>(null);
  const pool = useRef<(HTMLDivElement | null)[]>([]);
  const state = useRef({ last: { x: 0, y: 0 }, slot: 0, img: 0, started: false });

  const onMove = (e: React.PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = area.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const s = state.current;
    const dist = Math.hypot(x - s.last.x, y - s.last.y);
    const threshold = r.width < 640 ? 55 : 90;
    if (s.started && dist < threshold) return;
    s.started = true;
    s.last = { x, y };
    const el = pool.current[s.slot % POOL];
    s.slot++;
    if (!el) return;
    const it = items[s.img++ % items.length];
    const img = el.querySelector("img")!;
    img.src = it.src;
    img.alt = "";
    gsap.killTweensOf(el);
    gsap.set(el, { x, y, xPercent: -50, yPercent: -50, zIndex: s.slot, opacity: 1, scale: 0.4, rotate: gsap.utils.random(-8, 8) });
    gsap.timeline()
      .to(el, { scale: 1, duration: 0.5, ease: "expo.out" })
      .to(el, { opacity: 0, scale: 0.8, y: y + 40, duration: 0.9, ease: "power2.in" }, 0.7);
  };

  return (
    <section className="px-5 py-24 md:px-10 md:py-36" aria-labelledby="trail-title">
      <div className="mx-auto max-w-[1600px]">
        <div
          ref={area}
          onPointerMove={onMove}
          className="paper-grain relative grid h-[70vh] min-h-[440px] touch-pan-y select-none place-items-center overflow-hidden bg-espresso text-ivory"
        >
          <div className="pointer-events-none relative z-0 text-center">
            <h2 id="trail-title" className="text-display font-serif">Leave a <span className="italic">trail</span></h2>
            <p className="eyebrow mt-6 text-sand">
              <span className="hidden md:inline">Move your cursor across the dark</span>
              <span className="md:hidden">Drag your finger sideways</span>
            </p>
          </div>
          {Array.from({ length: POOL }).map((_, i) => (
            <div
              key={i}
              ref={(el) => { pool.current[i] = el; }}
              aria-hidden
              className="product-tile pointer-events-none absolute left-0 top-0 aspect-[4/5] w-32 opacity-0 shadow-lift md:w-48"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-full w-full object-contain p-3" decoding="async" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
