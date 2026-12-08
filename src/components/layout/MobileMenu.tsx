"use client";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { mainNav, site } from "@/lib/site";
import { useUI } from "@/lib/ui/store";

const ease = [0.76, 0, 0.24, 1] as const;

export function MobileMenu() {
  const { menuOpen, setMenu } = useUI();

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenu]);

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="paper-grain fixed inset-0 z-40 flex flex-col bg-cream pt-24"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease }}
        >
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6">
            <ul>
              {mainNav.map((item, i) => (
                <li key={item.href} className="overflow-hidden border-b border-espresso/10">
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.04 }}
                  >
                    <Link href={item.href} onClick={() => setMenu(false)} className="flex items-baseline justify-between py-3 font-serif text-4xl sm:text-5xl">
                      {item.label}
                      <span className="eyebrow text-stone">0{i + 1}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </nav>
          <motion.div
            className="flex items-end justify-between gap-6 px-6 pb-8 pt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.5 } }}
            exit={{ opacity: 0 }}
          >
            <div className="eyebrow space-y-2 text-stone">
              <Link href="/account" className="block text-espresso" onClick={() => setMenu(false)}>Account</Link>
              <p>{site.location}</p>
            </div>
            <div className="product-tile relative h-28 w-24 shrink-0">
              <Image src="/products/suede-baguette.webp" alt="" fill sizes="96px" className="object-contain p-2" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
