"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { GalleryItem } from "@/lib/content/gallery";
import { gsap, ScrollTrigger, useGSAP } from "@/components/motion/gsap";

/**
 * SPIRAL GALLERY. The section pins while you scroll; images travel
 * along an inward spiral. The image in focus sits largest on the
 * outer ring, earlier ones fly out past the viewer, later ones wait
 * further in. Click any image to enlarge it.
 * Reduced motion gets a calm grid instead.
 */
export function SpiralGallery({ items, onOpen }: { items: GalleryItem[]; onOpen: (i: number) => void }) {
  const section = useRef<HTMLElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(0);
  const [reduced, setReduced] = useState(false);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setReduced(true);
        return;
      }
      const n = items.length;
      const layout = (p: number) => {
        const vmin = Math.min(window.innerWidth, window.innerHeight);
        const head = p * (n - 1);
        nodes.current.forEach((el, i) => {
          if (!el) return;
          const s = i - head; // 0 = in focus, >0 waiting, <0 passed
          let r: number, scale: number, opacity: number;
          const angle = s * 0.72 + Math.PI * 0.25;
          if (s >= 0) {
            r = vmin * 0.4 * Math.exp(-0.13 * s);
            scale = Math.exp(-0.17 * s);
            opacity = s > 7 ? Math.max(0, 1 - (s - 7)) : 1;
          } else {
            r = vmin * 0.4 * (1 - s * 0.9);
            scale = 1 - s * 0.8;
            opacity = Math.max(0, 1 + s * 1.4);
          }
          gsap.set(el, {
            x: Math.cos(angle) * r * 1.25,
            y: Math.sin(angle) * r,
            scale,
            opacity,
            zIndex: Math.round(1000 - Math.abs(s) * 10),
            pointerEvents: opacity < 0.3 ? "none" : "auto",
          });
        });
        setFocus(Math.min(n - 1, Math.max(0, Math.round(head))));
      };
      layout(0);
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${window.innerHeight * Math.max(3, items.length * 0.35)}`,
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => layout(self.progress),
        onRefresh: (self) => layout(self.progress),
      });
      return () => st.kill();
    },
    { scope: section, dependencies: [items.length] },
  );

  if (reduced) {
    return (
      <section className="px-5 py-24 md:px-10">
        <h2 className="text-headline mb-10 font-serif">The <span className="italic">spiral</span></h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((it, i) => (
            <li key={it.src}>
              <button type="button" onClick={() => onOpen(i)} className="product-tile relative block aspect-[4/5] w-full">
                <Image src={it.src} alt={it.alt} fill sizes="25vw" className="object-contain p-4" unoptimized={it.src.endsWith(".svg")} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section ref={section} className="relative h-[100svh] overflow-hidden bg-cream" aria-label="Spiral gallery">
      <div className="pointer-events-none absolute inset-x-0 top-24 z-[1100] px-5 md:top-28 md:px-10">
        <p className="eyebrow text-terracotta">Scroll to turn the spiral</p>
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 grid place-items-center">
        <div className="text-center">
          <p className="eyebrow mb-3 text-stone">{String(focus + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</p>
          <p className="max-w-[60vw] font-serif text-[clamp(1.75rem,4vw,3.5rem)] italic leading-none text-espresso/25">{items[focus]?.caption}</p>
        </div>
      </div>
      <div className="absolute left-1/2 top-1/2">
        {items.map((it, i) => (
          <button
            key={it.src}
            ref={(el) => { nodes.current[i] = el; }}
            type="button"
            onClick={() => onOpen(i)}
            data-cursor="Enlarge"
            aria-label={`Enlarge ${it.caption}`}
            className="product-tile absolute -left-[clamp(80px,15vmin,170px)] -top-[clamp(100px,18.75vmin,212px)] aspect-[4/5] w-[clamp(160px,30vmin,340px)] bg-ivory shadow-paper will-change-transform"
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            <Image src={it.src} alt="" fill sizes="340px" className="object-contain p-[8%]" unoptimized={it.src.endsWith(".svg")} />
          </button>
        ))}
      </div>
    </section>
  );
}
