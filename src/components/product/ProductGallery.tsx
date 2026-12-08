"use client";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { ProductImage as Img } from "@/lib/catalog/types";
import { cn } from "@/lib/cn";
import { usePointerEffects } from "@/components/motion/hooks";

/**
 * Product photos: a large image with a magnifier on hover (desktop),
 * swipe between photos (touch), and a thumbnail rail.
 */
export function ProductGallery({ images, active, onActive, name }: { images: Img[]; active: number; onActive: (i: number) => void; name: string }) {
  const pointer = usePointerEffects();
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const img = images[active] ?? images[0];
  const svg = img.src.endsWith(".svg");
  const go = (d: number) => onActive((active + d + images.length) % images.length);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto md:w-20 md:flex-col md:overflow-visible" aria-label="Product photos">
          {images.map((im, i) => (
            <li key={im.src} className="shrink-0">
              <button
                type="button"
                onClick={() => onActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn("product-tile relative block h-20 w-16 border transition-colors md:h-24 md:w-20", i === active ? "border-espresso" : "border-transparent hover:border-espresso/30")}
              >
                <Image src={im.src} alt="" fill sizes="80px" className="object-contain p-1.5" unoptimized={im.src.endsWith(".svg")} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        className="product-tile relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden"
        onPointerMove={(e) => {
          if (!pointer || svg) return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onPointerLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={img.src}
            className="absolute inset-0 bg-cream"
            initial={{ clipPath: "inset(0 0 0 100%)" }}
            animate={{ clipPath: "inset(0 0 0 0%)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            drag={pointer ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
          >
            <Image
              src={img.src}
              alt={img.alt || name}
              fill
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              unoptimized={svg}
              draggable={false}
              className={cn("object-contain p-[8%] transition-transform duration-300 ease-out", svg ? "" : "mix-blend-multiply")}
              style={zoom ? { transform: "scale(2.2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden" aria-hidden>
            {images.map((im, i) => (<span key={im.src} className={cn("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-espresso" : "w-1.5 bg-espresso/30")} />))}
          </div>
        )}
        {pointer && !svg && !zoom && <span className="eyebrow pointer-events-none absolute right-4 top-4 text-stone">Hover to zoom</span>}
      </div>
    </div>
  );
}
