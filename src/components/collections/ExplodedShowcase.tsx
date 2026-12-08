"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { CollectionDef } from "@/lib/content/collections";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { useZoom } from "@/lib/ui/zoom";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { ArrowIcon } from "@/components/ui/Icons";

/**
 * EXPLODED VIEW. The pieces of a collection start stacked together.
 * As you scroll they separate to show every item with its name and
 * price, hold, then return to the stack. Desktop pins the section;
 * phones scrub as the section passes. A button toggles it manually.
 */
export function ExplodedShowcase({ def, products, index }: { def: CollectionDef; products: Product[]; index: number }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [manual, setManual] = useState(false);
  const startZoom = useZoom((s) => s.start);
  const total = products.reduce((n, p) => n + p.price, 0);
  const href = `/collections/${def.slug}`;
  const pct = (v: number) => `${v}%`;

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pieces = gsap.utils.toArray<HTMLElement>("[data-piece]");
      const labels = gsap.utils.toArray<HTMLElement>("[data-label]");
      const t = gsap.timeline({ paused: true });
      const box = stage.current!.getBoundingClientRect();
      const ratio = box.height / box.width; // stage height in widths
      const yp = (y: number, w: number) => -50 + (y * ratio * 100) / w;
      pieces.forEach((el, i) => {
        const p = { ...def.pieces[i] };
        p.w = (el.getBoundingClientRect().width / box.width) * 100; // actual rendered width
        t.fromTo(
          el,
          { xPercent: -50 + (p.at.x * 100) / p.w, yPercent: yp(p.at.y, p.w), rotate: p.at.r },
          { xPercent: -50 + (p.out.x * 100) / p.w, yPercent: yp(p.out.y, p.w), rotate: p.out.r, duration: 1, ease: "power3.inOut" },
          i * 0.04,
        );
      });
      t.fromTo(labels, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04 }, 0.7);
      tl.current = t;
      if (reduced) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const master = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=140%", pin: true, scrub: 0.5 },
        });
        master.to(t, { progress: 1, duration: 1, ease: "none" }).to({}, { duration: 0.6 }).to(t, { progress: 0, duration: 0.8, ease: "none" });
      });
      mm.add("(max-width: 1023px)", () => {
        const master = gsap.timeline({
          scrollTrigger: { trigger: stage.current, start: "top 85%", end: "bottom 10%", scrub: 0.5 },
        });
        master.to(t, { progress: 1, duration: 1, ease: "none" }).to({}, { duration: 0.8 }).to(t, { progress: 0, duration: 0.8, ease: "none" });
      });
    },
    { scope: root },
  );

  const toggle = () => {
    const t = tl.current;
    if (!t) return;
    const next = !manual;
    setManual(next);
    gsap.to(t, { progress: next ? 1 : 0, duration: 1.1, ease: "power2.inOut" });
  };

  const zoom = () => {
    const r = stage.current!.getBoundingClientRect();
    startZoom({ rect: { top: r.top, left: r.left, width: r.width, height: r.height }, bg: def.bg, image: products[0].images[0].src, href });
  };

  return (
    <section ref={root} className="relative flex min-h-[100svh] items-center overflow-hidden px-5 py-24 md:px-10" style={{ backgroundColor: def.bg, color: def.ink }}>
      <div className="mx-auto grid w-full max-w-[1600px] items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-5 opacity-70">{def.subtitle} · {String(index + 1).padStart(2, "0")}</p>
          <h2 className="text-headline font-serif">
            {def.title} <span className="italic">{def.italic}</span>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed opacity-80">{def.story}</p>
          <p className="mt-6 text-sm opacity-70">{products.length} pieces · {formatGHS(total)} together</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={href}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey) return;
                e.preventDefault();
                zoom();
              }}
              data-cursor="Enter"
              className="eyebrow group inline-flex items-center gap-3 px-6 py-4 transition-opacity hover:opacity-85"
              style={{ backgroundColor: def.ink, color: def.bg }}
            >
              Enter the collection <ArrowIcon width={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <button type="button" onClick={toggle} aria-pressed={manual} className="eyebrow border px-6 py-4" style={{ borderColor: `${def.ink}55` }}>
              {manual ? "Put it back" : "Take it apart"}
            </button>
          </div>
        </div>

        <div ref={stage} className="relative aspect-square w-full [--k:1.3] lg:col-span-8 lg:aspect-[4/3] lg:[--k:1]" aria-label={`${def.title} ${def.italic}: ${products.map((p) => p.name).join(", ")}`}>
          {def.pieces.map((piece, i) => {
            const p = products[i];
            if (!p) return null;
            return (
              <div
                key={piece.slug}
                data-piece
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={{ width: `calc(var(--k) * ${pct(piece.w)})`, zIndex: i === 0 ? 5 : 10 - i }}
              >
                <Link href={`/product/${p.slug}`} data-cursor="View" className="block">
                  <div className="relative aspect-square bg-ivory shadow-lift">
                    <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(min-width: 1024px) 22vw, 40vw" className="object-contain p-[8%] mix-blend-multiply" unoptimized={p.images[0].src.endsWith(".svg")} />
                  </div>
                </Link>
                <p data-label className="mt-2 text-center text-xs leading-tight opacity-0 md:text-sm">
                  <span className="block font-medium">{p.name}</span>
                  <span className="opacity-70">{formatGHS(p.price)}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
