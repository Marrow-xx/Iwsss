"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/components/motion/gsap";

/**
 * An editorial statement whose words ink in as you scroll past it,
 * so the reader's pace sets the animation's pace.
 */
export function Statement({ text, emphasis }: { text: string; emphasis: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-w]",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 75%", end: "bottom 45%", scrub: 0.6 },
        },
      );
    },
    { scope: ref },
  );

  return (
    <section className="px-5 py-28 md:px-10 md:py-44">
      <div ref={ref} className="mx-auto max-w-[1200px]">
        <p className="eyebrow mb-8 text-terracotta">The house</p>
        <p className="font-serif text-[clamp(1.9rem,4.4vw,4rem)] leading-[1.08]" aria-label={text}>
          {text.split(" ").map((w, i) => {
            const clean = w.replace(/[^\w-]/g, "").toLowerCase();
            return (
              <span key={i} data-w aria-hidden className={emphasis.includes(clean) ? "italic text-olive" : undefined}>
                {w}{" "}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
