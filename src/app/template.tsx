"use client";
import { motion } from "framer-motion";
import { useState } from "react";

/**
 * Page transition. template.tsx re-mounts on every navigation, so each
 * page enters with a short curtain lift and content rise. Kept under
 * a second so it never slows shopping down.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  // The zoom transition already covers the screen, so skip the curtain once.
  const [skip] = useState(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as { __iwSkipCurtain?: boolean };
    const v = !!w.__iwSkipCurtain;
    w.__iwSkipCurtain = false;
    return v;
  });
  return (
    <>
      {!skip && <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[90] origin-top bg-cream"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      />}
      <motion.div initial={skip ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
