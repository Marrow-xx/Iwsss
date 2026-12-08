"use client";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useZoom } from "@/lib/ui/zoom";

/**
 * Zoom into the screen: the clicked stage grows from its own position
 * until it fills the viewport, the next page loads underneath, then
 * the overlay fades to reveal it.
 */
export function ZoomOverlay() {
  const { req, done } = useZoom();
  const router = useRouter();
  const pathname = usePathname();
  const startPath = useRef<string | null>(null);

  useEffect(() => {
    if (req) {
      startPath.current = pathname;
      router.prefetch(req.href);
      (window as unknown as { __iwSkipCurtain?: boolean }).__iwSkipCurtain = true;
    }
  }, [req]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (req && startPath.current && pathname !== startPath.current) {
      const t = setTimeout(done, 350);
      return () => clearTimeout(t);
    }
  }, [pathname, req, done]);

  return (
    <AnimatePresence>
      {req && (
        <motion.div
          key="zoom"
          aria-hidden
          className="pointer-events-none fixed z-[95] overflow-hidden"
          style={{ backgroundColor: req.bg }}
          initial={{ top: req.rect.top, left: req.rect.left, width: req.rect.width, height: req.rect.height }}
          animate={{ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => router.push(req.href, { scroll: true })}
        >
          <motion.div
            className="absolute inset-0 bg-contain bg-center bg-no-repeat mix-blend-multiply"
            style={{ backgroundImage: `url(${req.image})` }}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
