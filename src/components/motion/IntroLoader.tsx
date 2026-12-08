"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/**
 * A short curtain shown once per browser session. It never blocks
 * for longer than ~1.6 s and is skipped entirely for reduced motion.
 */
export function IntroLoader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem("maison-intro")) return;
    sessionStorage.setItem("maison-intro", "1");
    setShow(true);
    document.documentElement.dataset.intro = "playing";
    const t = setTimeout(() => {
      setShow(false);
      delete document.documentElement.dataset.intro;
      window.dispatchEvent(new Event("maison:intro-done"));
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-espresso text-ivory"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="overflow-hidden">
            <motion.p
              className="font-serif text-5xl italic md:text-7xl"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              exit={{ y: "-110%" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              {site.name}
            </motion.p>
          </div>
          <motion.span
            className="absolute bottom-10 left-1/2 h-px w-40 -translate-x-1/2 origin-left bg-sand"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
