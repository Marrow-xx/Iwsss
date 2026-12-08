"use client";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import type { Product } from "@/lib/catalog/types";
import type { Season } from "@/lib/content/seasons";
import { cn } from "@/lib/cn";
import { ProductCard } from "@/components/product/ProductCard";
import { usePrefersReducedMotion } from "@/components/motion/hooks";

export interface SeasonView {
  season: Season;
  hero: Product[];
  featured: Product[];
}

const ease = [0.76, 0, 0.24, 1] as const;
const collage = [
  "left-[2%] top-[6%] w-[58%] z-10",
  "right-[0%] top-[0%] w-[38%] z-20",
  "right-[6%] bottom-[2%] w-[34%] z-30",
  "left-[14%] bottom-[0%] w-[30%] z-20",
];

/**
 * SEASON SWAP. Choosing a season floods the section with its palette
 * in a circle that grows from the button you pressed, then swaps the
 * photography, headline, banner and recommended products.
 */
export function SeasonSwap({ views, initial }: { views: SeasonView[]; initial: string }) {
  const [current, setCurrent] = useState(initial);
  const [prev, setPrev] = useState(initial);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const section = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const view = views.find((v) => v.season.slug === current)!;
  const prevView = views.find((v) => v.season.slug === prev)!;
  const { palette } = view.season;

  const choose = (slug: string, e: React.MouseEvent) => {
    if (slug === current) return;
    const r = section.current!.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
    setPrev(current);
    setCurrent(slug);
    const url = new URL(window.location.href);
    url.searchParams.set("season", slug);
    window.history.replaceState(null, "", url);
  };

  return (
    <>
      <section ref={section} className="relative isolate min-h-[100svh] overflow-hidden pt-24 transition-colors duration-700 md:pt-28" style={{ color: palette.ink }} aria-label="Seasonal">
        {/* Old palette underneath, new palette floods in */}
        <div className="absolute inset-0 -z-20" style={{ backgroundColor: prevView.season.palette.bg }} />
        <motion.div
          key={current}
          className="paper-grain absolute inset-0 -z-10"
          style={{ backgroundColor: palette.bg }}
          initial={reduced || current === prev ? false : { clipPath: `circle(0% at ${origin.x}% ${origin.y}%)` }}
          animate={{ clipPath: `circle(150% at ${origin.x}% ${origin.y}%)` }}
          transition={{ duration: 1.2, ease }}
        />

        {/* Season picker */}
        <div className="px-5 md:px-10">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
            <p className="eyebrow opacity-70">Choose a season</p>
            <div role="tablist" aria-label="Seasons" className="flex max-w-full gap-1 overflow-x-auto rounded-full border p-1 [scrollbar-width:none]" style={{ borderColor: `${palette.ink}33` }}>
              {views.map(({ season }) => {
                const on = season.slug === current;
                return (
                  <button
                    key={season.slug}
                    role="tab"
                    aria-selected={on}
                    onClick={(e) => choose(season.slug, e)}
                    className="eyebrow relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 transition-colors"
                    style={{ color: on ? palette.bg : palette.ink }}
                  >
                    {on && <motion.span layoutId="season-pill" className="absolute inset-0 rounded-full" style={{ backgroundColor: palette.ink }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="relative">{season.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="px-5 pb-24 pt-10 md:px-10 md:pt-16">
          <div className="mx-auto grid max-w-[1600px] items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div key={current} exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}>
                  <h1 className="text-display font-serif" aria-label={`${view.season.headline} ${view.season.italic}`}>
                    {[view.season.headline, view.season.italic].map((line, li) => (
                      <span key={li} aria-hidden className={cn("block overflow-hidden pb-[0.06em]", li === 1 && "italic pl-[6vw]")}>
                        <motion.span
                          className="block"
                          style={li === 1 ? { color: palette.accent } : undefined}
                          initial={reduced ? false : { y: "110%" }}
                          animate={{ y: 0 }}
                          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.35 + li * 0.1 }}
                        >
                          {line}
                        </motion.span>
                      </span>
                    ))}
                  </h1>
                  <motion.p
                    className="mt-8 max-w-md text-lg leading-relaxed opacity-85"
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 0.85, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                  >
                    {view.season.intro}
                  </motion.p>
                  <motion.a
                    href="#season-picks"
                    className="eyebrow mt-10 inline-flex px-7 py-4"
                    style={{ backgroundColor: palette.ink, color: palette.bg }}
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.75 }}
                  >
                    Shop the season
                  </motion.a>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative aspect-square w-full lg:col-span-6">
              <AnimatePresence>
                {view.hero.map((p, i) => (
                  <motion.div
                    key={`${current}-${p.id}`}
                    className={cn("absolute aspect-square shadow-lift", collage[i])}
                    style={{ backgroundColor: i === 0 ? "#f7f2e9" : "#efe7d9" }}
                    initial={reduced ? false : { opacity: 0, y: 80, rotate: i % 2 ? 6 : -6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, rotate: [0, -2, 2, -1][i], scale: 1 }}
                    exit={{ opacity: 0, y: -60, scale: 0.95, transition: { duration: 0.45, delay: i * 0.04 } }}
                    transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.09 }}
                  >
                    <div className={cn("relative h-full w-full", i === 0 && "product-tile !bg-ivory")}>
                      <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(min-width: 1024px) 28vw, 55vw" className="object-contain p-[9%] mix-blend-multiply" unoptimized={p.images[0].src.endsWith(".svg")} />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Dynamic banner */}
        <div className="absolute inset-x-0 bottom-0 overflow-hidden border-t py-4" style={{ borderColor: `${palette.ink}26` }}>
          <AnimatePresence mode="wait">
            <motion.p
              key={current}
              className="eyebrow whitespace-nowrap text-center"
              initial={reduced ? false : { y: "120%" }}
              animate={{ y: 0 }}
              exit={{ y: "-120%" }}
              transition={{ duration: 0.6, ease }}
            >
              {view.season.name} · {view.season.banner} · Delivered across Ghana
            </motion.p>
          </AnimatePresence>
        </div>
      </section>

      {/* Recommendations follow the chosen season */}
      <section id="season-picks" className="scroll-mt-24 px-5 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-headline font-serif">
              Picked for <span className="italic" style={{ color: palette.ink === "#2a201a" ? palette.accent : palette.bg }}>{view.season.name.toLowerCase()}</span>
            </h2>
            <p className="eyebrow text-stone">{view.featured.length} pieces</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.ul key={current} className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8" exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              {view.featured.map((p, i) => (
                <motion.li key={p.id} initial={reduced ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                  <ProductCard product={p} />
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
