"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "./gsap";

interface SplitTextProps {
  /** Use "\n" to force line breaks. */
  text: string;
  className?: string;
  as?: "h1" | "h2" | "p";
  /** "load" plays immediately (hero); "scroll" waits for the viewport */
  trigger?: "load" | "scroll";
  delay?: number;
  /** Optional class per line, for mixing italic/upright lines */
  lineClassName?: (index: number) => string | undefined;
}

/**
 * Animated headline: each word rises out of a mask with a slight
 * rotation, line by line. Screen readers get the plain sentence.
 */
export function SplitText({ text, className, as: Tag = "h2", trigger = "scroll", delay = 0, lineClassName }: SplitTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const lines = text.split("\n");

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const words = ref.current!.querySelectorAll("[data-word]");
      gsap.fromTo(
        words,
        { yPercent: 115, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.06,
          delay,
          scrollTrigger: trigger === "scroll" ? { trigger: ref.current, start: "top 85%", once: true } : undefined,
        },
      );
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className={`block ${lineClassName?.(li) ?? ""}`}>
          {line.split(" ").map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span data-word className="inline-block will-change-transform">
                {w}
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
