"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import type { GalleryItem } from "@/lib/content/gallery";
import { ArrowIcon, CloseIcon } from "@/components/ui/Icons";

/** Interactive enlargement shared by every gallery effect. Arrow keys and swipe move between images. */
export function Lightbox({ items, index, onClose, onIndex }: { items: GalleryItem[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const open = index !== null;
  const item = open ? items[index] : null;
  const go = (d: number) => index !== null && onIndex((index + d + items.length) % items.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  });

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.caption}
          className="fixed inset-0 z-[80] flex flex-col bg-espresso/95 text-ivory"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-10">
            <p className="eyebrow text-sand">{index! + 1} / {items.length}</p>
            <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center" aria-label="Close">
              <CloseIcon width={24} height={24} />
            </button>
          </div>
          <div className="relative flex-1">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.src}
                className="absolute inset-0 mx-auto max-w-4xl px-5"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(1);
                  else if (info.offset.x > 80) go(-1);
                }}
              >
                <div className="product-tile relative h-full w-full">
                  <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain p-6" unoptimized={item.src.endsWith(".svg")} draggable={false} />
                </div>
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 rotate-180 place-items-center md:grid" aria-label="Previous image">
              <ArrowIcon width={28} height={28} />
            </button>
            <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center md:grid" aria-label="Next image">
              <ArrowIcon width={28} height={28} />
            </button>
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-5 md:px-10">
            <p className="font-serif text-2xl md:text-3xl">{item.caption}</p>
            {item.href && (
              <Link href={item.href} onClick={onClose} className="eyebrow shrink-0 border border-ivory/40 px-4 py-3 hover:bg-ivory hover:text-espresso">
                View product
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
