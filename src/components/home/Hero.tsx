"use client";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { cn as clsx } from "@/lib/cn";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { usePointerEffects } from "@/components/motion/hooks";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";

export interface HeroLayer {
  product: Product;
  /** 0 = far away, 2 = very close. Drives parallax strength and Z depth. */
  depth: number;
  /** Desktop placement (Tailwind classes) */
  className: string;
  /** Mobile placement */
  mobileClassName: string;
  aspect: string;
  sizes: string;
  front?: boolean;
}

/**
 * HOME HERO: 3D parallax + following effects.
 *
 * - Pointer: the whole scene tilts in 3D and each layer drifts by its
 *   depth, so near objects move more than far ones.
 * - Scroll: layers travel upward at depth-based speeds (GSAP scrub).
 * - Following: hovering a product makes a caption with its name and
 *   price trail the cursor.
 * - Touch / reduced motion: pointer effects are off; scroll parallax
 *   stays on touch, and everything is static for reduced motion.
 */
export function Hero({ layers }: { layers: HeroLayer[] }) {
  const root = useRef<HTMLElement>(null);
  const pointer = usePointerEffects();

  // normalised pointer position, -0.5 .. 0.5
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.8 });
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.8 });
  const rotY = useTransform(sx, (v) => v * 7);
  const rotX = useTransform(sy, (v) => v * -5);

  // following caption
  const cx = useSpring(useMotionValue(0), { stiffness: 250, damping: 24 });
  const cy = useSpring(useMotionValue(0), { stiffness: 250, damping: 24 });
  const [hovered, setHovered] = useState<Product | null>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      const introPlaying = document.documentElement.dataset.intro === "playing";
      const delay = introPlaying ? 1.25 : 0.35;

      const tl = gsap.timeline({ delay });
      tl.fromTo("[data-hero-word]", { yPercent: 120, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 1.4, ease: "expo.out", stagger: 0.07 })
        .fromTo(
          "[data-hero-card]",
          { clipPath: "inset(100% 0% 0% 0%)", y: 60 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.5, ease: "expo.out", stagger: 0.09 },
          0.15,
        )
        .fromTo("[data-hero-card] img", { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", stagger: 0.09 }, 0.15)
        .fromTo("[data-hero-fade]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.7);

      // scroll parallax: each layer leaves at its own speed
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        const d = Number(el.dataset.depth);
        gsap.to(el, {
          yPercent: -d * 35,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      gsap.to("[data-hero-headline]", {
        yPercent: 30,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-stamp]", {
        rotate: 220,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  const onMove = (e: React.PointerEvent) => {
    if (!pointer || !root.current) return;
    const r = root.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    cx.set(e.clientX - r.left);
    cy.set(e.clientY - r.top);
  };

  return (
    <section
      ref={root}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="paper-grain relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-ivory md:min-h-[720px]"
      aria-labelledby="hero-title"
    >
      {/* Back panels give the scene its layered, editorial structure */}
      <div data-depth="0.15" className="absolute right-0 top-0 -z-10 h-[78%] w-[62%] bg-cream md:w-[46%]" />
      <div data-depth="0.3" className="absolute bottom-0 left-[8%] -z-10 hidden h-[38%] w-[22%] bg-sand/60 md:block" />

      <motion.div className="absolute inset-0 [perspective:1400px]" style={{ rotateX: pointer ? rotX : 0, rotateY: pointer ? rotY : 0, transformStyle: "preserve-3d" }}>
        {layers.map((layer) => (
          <HeroCard key={layer.product.id} layer={layer} mx={sx} my={sy} pointer={pointer} onHover={setHovered} />
        ))}
      </motion.div>

      {/* Headline sits between the back and front layers */}
      <div data-hero-headline className="pointer-events-none absolute inset-x-0 top-[13%] z-10 px-5 md:top-[24%] md:px-10">
        <div className="mx-auto max-w-[1600px]">
          <p data-hero-fade className="eyebrow mb-5 text-stone md:mb-7">
            Bags · Books · Stationery · Body · Home
          </p>
          <h1 id="hero-title" className="text-display font-serif" aria-label="The art of well-kept things">
            {[["The", "art", "of"], ["well-kept"], ["things."]].map((line, li) => (
              <span key={li} aria-hidden className={clsx("block", li === 1 && "pl-[8vw] italic text-burgundy", li === 2 && "pl-[2vw]")}>
                {line.map((w) => (
                  <span key={w} className="inline-block overflow-hidden pb-[0.06em] pr-[0.22em] align-bottom">
                    <span data-hero-word className="inline-block will-change-transform">{w}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-6 md:px-10 md:pb-10">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <p data-hero-fade className="max-w-xs text-sm leading-relaxed text-charcoal">
            A curated house in Accra for the bags you carry, the pages you fill and the rituals you keep.
          </p>
          <div data-hero-fade className="flex flex-wrap gap-3">
            <Magnetic>
              <ButtonLink href="/shop" arrow data-cursor="Shop">Enter the shop</ButtonLink>
            </Magnetic>
            <ButtonLink href="/collections" variant="outline" className="hidden bg-ivory/60 backdrop-blur sm:inline-flex">
              Collections
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Rotating stamp */}
      <div data-hero-stamp data-hero-fade className="absolute right-[38%] top-[62%] z-20 hidden h-28 w-28 lg:block" aria-hidden>
        <svg viewBox="0 0 100 100" className="h-full w-full text-olive">
          <defs>
            <path id="stamp-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <circle cx="50" cy="50" r="49" fill="currentColor" opacity="0.92" />
          <text fill="#f7f2e9" fontSize="9.5" letterSpacing="3.2" fontFamily="var(--font-manrope)">
            <textPath href="#stamp-circle">CURATED IN ACCRA · SINCE 2026 ·</textPath>
          </text>
          <text x="50" y="57" textAnchor="middle" fill="#f7f2e9" fontSize="22" fontStyle="italic" fontFamily="var(--font-cormorant)">M</text>
        </svg>
      </div>

      {/* Following caption */}
      {pointer && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-30"
          style={{ x: cx, y: cy }}
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.9 }}
          transition={{ duration: 0.25 }}
        >
          <div className="ml-8 mt-6 whitespace-nowrap bg-espresso px-4 py-3 text-ivory shadow-lift">
            <p className="eyebrow text-sand">{hovered?.brand ?? "Maison"}</p>
            <p className="mt-1 font-serif text-xl">{hovered?.name}</p>
            <p className="text-sm text-ivory/70">{hovered ? formatGHS(hovered.price) : ""}</p>
          </div>
        </motion.div>
      )}
    </section>
  );
}

function HeroCard({
  layer,
  mx,
  my,
  pointer,
  onHover,
}: {
  layer: HeroLayer;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  pointer: boolean;
  onHover: (p: Product | null) => void;
}) {
  const x = useTransform(mx, (v) => v * layer.depth * -60);
  const y = useTransform(my, (v) => v * layer.depth * -40);

  return (
    <div data-depth={layer.depth} className={clsx("absolute", layer.front ? "z-20" : "z-0", layer.mobileClassName, layer.className)}>
      <motion.div style={pointer ? { x, y, z: layer.depth * 60 } : undefined}>
        <Link
          href={`/product/${layer.product.slug}`}
          data-hero-card
          data-cursor="View"
          onPointerEnter={() => onHover(layer.product)}
          onPointerLeave={() => onHover(null)}
          className="group block shadow-paper transition-shadow duration-700 hover:shadow-lift"
          aria-label={`${layer.product.name}, ${formatGHS(layer.product.price)}`}
        >
          <ProductImage
            image={layer.product.images[0]}
            sizes={layer.sizes}
            priority
            className={clsx(layer.aspect, "w-full bg-ivory [&_img]:group-hover:scale-[1.05]")}
          />
        </Link>
      </motion.div>
    </div>
  );
}
