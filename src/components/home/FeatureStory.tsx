"use client";
import { useRef } from "react";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";

/**
 * Editorial feature: a hero product with two companions layered at
 * different depths. Images wipe in, then separate on scroll.
 */
export function FeatureStory({ hero, companions, eyebrow, title, body, href, cta }: {
  hero: Product;
  companions: [Product, Product];
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo("[data-mask]", { clipPath: "inset(100% 0 0 0)" }, {
        clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "expo.out", stagger: 0.15,
        scrollTrigger: { trigger: ref.current, start: "top 70%", once: true },
      });
      const st = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo("[data-layer='a']", { yPercent: 20 }, { yPercent: -25, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-layer='b']", { yPercent: 40 }, { yPercent: -45, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-layer='hero'] img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: st });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="overflow-hidden px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1600px] items-center gap-14 lg:grid-cols-12">
        <div className="relative lg:col-span-7">
          <div data-layer="hero" data-mask className="relative w-[82%] shadow-paper">
            <ProductImage image={hero.images[0]} sizes="(min-width: 1024px) 45vw, 80vw" className="aspect-[4/5]" />
          </div>
          <div data-layer="a" className="absolute -right-0 top-[8%] w-[34%]">
            <div data-mask className="shadow-lift">
              <ProductImage image={companions[0].images[0]} sizes="20vw" className="aspect-square" />
            </div>
          </div>
          <div data-layer="b" className="absolute bottom-[-6%] right-[10%] w-[28%]">
            <div data-mask className="shadow-lift">
              <ProductImage image={companions[1].images[0]} sizes="18vw" className="aspect-[3/4]" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:pl-8">
          <p className="eyebrow mb-6 text-terracotta">{eyebrow}</p>
          <SplitText as="h2" text={title} className="text-headline font-serif" lineClassName={(i) => (i === 1 ? "italic" : undefined)} />
          <p className="mt-8 max-w-md text-base leading-relaxed text-charcoal">{body}</p>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-y border-espresso/15 py-5 text-sm">
            {[hero, ...companions].map((p) => (
              <div key={p.id}>
                <dt className="text-stone">{p.name}</dt>
                <dd className="mt-1 font-medium">{formatGHS(p.price)}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href={href} arrow className="mt-10">{cta}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
