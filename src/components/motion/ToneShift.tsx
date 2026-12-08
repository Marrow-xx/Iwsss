"use client";
import { useRef, type ReactNode } from "react";
import { ScrollTrigger, useGSAP } from "./gsap";

const tones = {
  ivory: ["#f7f2e9", "#2a201a"],
  cream: ["#efe7d9", "#2a201a"],
  sand: ["#e3d6c2", "#2a201a"],
  espresso: ["#2a201a", "#f7f2e9"],
  olive: ["#4f5338", "#f7f2e9"],
} as const;
export type Tone = keyof typeof tones;

/**
 * Smooth transitions between content blocks: children marked with
 * data-tone="espresso" etc. fade the whole page background and text
 * colour as they reach the middle of the screen.
 */
export function ToneShift({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const root = ref.current!;
      const set = (t: Tone) => {
        root.style.backgroundColor = tones[t][0];
        root.style.color = tones[t][1];
        root.dataset.tone = t;
      };
      set("ivory");
      root.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const t = el.dataset.tone as Tone;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && set(t),
        });
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={`transition-[background-color,color] duration-1000 ease-[var(--ease-in-out-quart)] ${className ?? ""}`}>
      {children}
    </div>
  );
}
