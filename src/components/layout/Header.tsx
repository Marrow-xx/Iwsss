"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn as clsx } from "@/lib/cn";
import { mainNav, site } from "@/lib/site";
import { selectCount, useCart } from "@/lib/cart/store";
import { useUI } from "@/lib/ui/store";
import { RollText } from "@/components/motion/RollText";
import { BagIcon, HeartIcon, SearchIcon, UserIcon } from "@/components/ui/Icons";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const count = useCart(selectCount);
  const openCart = useCart((s) => s.open);
  const { setSearch, setMenu, menuOpen } = useUI();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 300 && y > prev && !menuOpen);
  });

  useEffect(() => setMenu(false), [pathname, setMenu]);
  // Pages that open on a coloured hero get a solid bar from the start.
  const darkHero = pathname.startsWith("/seasonal") || /^\/collections\/.+/.test(pathname);

  return (
    <>
      <motion.header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
          solid || darkHero ? "bg-ivory/85 backdrop-blur-md shadow-[0_1px_0_rgb(42_32_26/0.08)]" : "bg-transparent",
        )}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-ivory focus:px-4 focus:py-2">
          Skip to content
        </a>
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-6 px-5 md:h-20 md:px-10">
          <Link href="/" className="font-serif text-2xl tracking-tight md:text-[1.7rem]" aria-label={`${site.name}, home`}>
            {site.shortName}
            <span className="italic text-terracotta"> Works</span>
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-7">
              {mainNav.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx("eyebrow relative py-2", active ? "text-espresso" : "text-charcoal/75 hover:text-espresso")}
                    >
                      <RollText>{item.label}</RollText>
                      {active && <motion.span layoutId="nav-dot" className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-terracotta" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <button type="button" onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center hover:text-terracotta" aria-label="Search the shop">
              <SearchIcon />
            </button>
            <Link href="/wishlist" className="hidden h-10 w-10 place-items-center hover:text-terracotta sm:grid" aria-label="Wishlist">
              <HeartIcon />
            </Link>
            <Link href="/account" className="hidden h-10 w-10 place-items-center hover:text-terracotta sm:grid" aria-label="Your account">
              <UserIcon />
            </Link>
            <button type="button" onClick={openCart} className="relative grid h-10 w-10 place-items-center hover:text-terracotta" aria-label={`Open bag, ${mounted ? count : 0} items`}>
              <BagIcon />
              <AnimatePresence>
                {mounted && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-ivory"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => setMenu(!menuOpen)}
              className="eyebrow ml-1 flex h-10 items-center gap-2 xl:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-3 w-6">
                <motion.span className="absolute left-0 top-0 h-px w-6 bg-current" animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }} />
                <motion.span className="absolute bottom-0 left-0 h-px w-6 bg-current" animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} />
              </span>
              <span className="sr-only md:not-sr-only">{menuOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
      </motion.header>
      <MobileMenu />
    </>
  );
}
