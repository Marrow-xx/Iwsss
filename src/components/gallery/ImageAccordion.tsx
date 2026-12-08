"use client";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { GalleryItem } from "@/lib/content/gallery";

/**
 * IMAGE ACCORDION. Panels expand on hover, focus or tap. Horizontal
 * on desktop, vertical on phones. Tapping the open panel enlarges it.
 */
export function ImageAccordion({ items, offset, onOpen }: { items: GalleryItem[]; offset: number; onOpen: (i: number) => void }) {
  const [active, setActive] = useState(0);

  return (
    <section className="px-5 py-24 md:px-10 md:py-36" aria-labelledby="accordion-title">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 id="accordion-title" className="text-headline font-serif">Open the <span className="italic">drawers</span></h2>
          <p className="eyebrow text-stone"><span className="hidden md:inline">Hover to open</span><span className="md:hidden">Tap to open</span>, click again to enlarge</p>
        </div>
        <ul className="flex h-[640px] flex-col gap-2 md:h-[70vh] md:max-h-[720px] md:flex-row md:gap-3">
          {items.map((it, i) => {
            const on = i === active;
            return (
              <li
                key={it.src}
                className={cn(
                  "relative min-h-0 min-w-0 overflow-hidden transition-[flex-grow] duration-700 ease-[var(--ease-out-expo)]",
                  on ? "grow-[6]" : "grow",
                )}
                style={{ flexBasis: 0 }}
                onMouseEnter={() => setActive(i)}
              >
                <button
                  type="button"
                  onFocus={() => setActive(i)}
                  onClick={() => (on ? onOpen(offset + i) : setActive(i))}
                  aria-expanded={on}
                  aria-label={on ? `Enlarge ${it.caption}` : `Open ${it.caption}`}
                  data-cursor={on ? "Enlarge" : "Open"}
                  className="product-tile absolute inset-0 h-full w-full text-left"
                >
                  <Image
                    src={it.src}
                    alt={it.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className={cn("object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)]", on ? "scale-100" : "scale-125")}
                    unoptimized={it.src.endsWith(".svg")}
                  />
                  <span className={cn("absolute inset-0 bg-espresso/25 transition-opacity duration-700", on ? "opacity-0" : "opacity-100")} />
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 p-5 transition-all duration-700 md:p-7",
                      on ? "translate-y-0 opacity-100 delay-200" : "translate-y-6 opacity-0",
                    )}
                  >
                    <span className="eyebrow block text-stone">0{i + 1}</span>
                    <span className="mt-2 block font-serif text-2xl md:text-4xl">{it.caption}</span>
                  </span>
                  <span className={cn("eyebrow absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-ivory transition-opacity md:block", on ? "opacity-0" : "opacity-100")}>
                    0{i + 1}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
