"use client";
import { useEffect, useState } from "react";

function useMedia(query: string, fallback = false) {
  const [match, setMatch] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** True when the user asked the OS for less motion. */
export const usePrefersReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

/** True on devices with a mouse/trackpad. Touch devices get scroll-driven alternatives. */
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");

/** Cursor-reactive effects only run when both are allowed. */
export function usePointerEffects() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  return fine && !reduced;
}
