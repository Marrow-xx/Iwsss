"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "./gsap";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** "rise" lifts content in; "mask" wipes an image in from below */
  variant?: "rise" | "mask";
  delay?: number;
  as?: "div" | "section" | "figure" | "li";
}

/** Scroll-triggered entrance, played once. Content is visible without JS. */
export function Reveal({ children, className, variant = "rise", delay = 0, as: Tag = "div" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const from =
        variant === "mask"
          ? { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06 }
          : { y: 40, opacity: 0 };
      const to =
        variant === "mask"
          ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
          : { y: 0, opacity: 1 };
      gsap.fromTo(el, from, {
        ...to,
        delay,
        duration: variant === "mask" ? 1.4 : 1.1,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
