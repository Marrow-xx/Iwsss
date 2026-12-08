"use client";
import { useState } from "react";
import { cn as clsx } from "@/lib/cn";

/**
 * A large line of text that rolls upward to reveal a second line on
 * hover or keyboard focus. On touch, a tap toggles it.
 */
export function RollLine({ front, back, index }: { front: string; back: string; index: number }) {
  const [on, setOn] = useState(false);
  return (
    <li className="border-b border-espresso/15">
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        onMouseEnter={() => setOn(true)}
        onMouseLeave={() => setOn(false)}
        onFocus={() => setOn(true)}
        onBlur={() => setOn(false)}
        aria-label={`${front}: ${back}`}
        className="group flex w-full items-center gap-5 py-6 text-left md:gap-10 md:py-8"
      >
        <span className="eyebrow w-8 shrink-0 text-stone">0{index + 1}</span>
        <span className="relative block h-[1.15em] flex-1 overflow-hidden font-serif text-[clamp(1.6rem,5vw,4.75rem)] leading-[1.15]">
          <span aria-hidden className={clsx("block transition-transform duration-700 ease-[var(--ease-out-expo)]", on && "-translate-y-full")}>
            {front}
          </span>
          <span aria-hidden className={clsx("absolute inset-x-0 top-full block italic text-burgundy transition-transform duration-700 ease-[var(--ease-out-expo)]", on && "-translate-y-full")}>
            {back}
          </span>
        </span>
        <span aria-hidden className={clsx("hidden h-3 w-3 shrink-0 rounded-full transition-colors duration-500 md:block", on ? "bg-terracotta" : "bg-espresso/15")} />
      </button>
    </li>
  );
}
