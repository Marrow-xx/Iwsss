"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog/types";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";

const PAGE = 12;

/** Product grid that animates as filters change and loads more on demand. */
export function ShopGrid({ products, filterKey }: { products: Product[]; filterKey: string }) {
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [filterKey]);
  const visible = products.slice(0, shown);

  if (products.length === 0) {
    return <p className="py-24 text-center font-serif text-3xl italic text-stone">Nothing matches. Try removing a filter.</p>;
  }

  return (
    <>
      <motion.ul layout className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-3 md:gap-x-8 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { delay: (i % PAGE) * 0.03, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
            >
              <ProductCard product={p} priority={i < 4} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <div className="mt-16 flex flex-col items-center gap-4">
        <p className="text-sm text-stone">Showing {visible.length} of {products.length}</p>
        <div className="h-px w-48 bg-espresso/10">
          <div className="h-px bg-espresso transition-[width] duration-700" style={{ width: `${(visible.length / products.length) * 100}%` }} />
        </div>
        {shown < products.length && <Button variant="outline" onClick={() => setShown((s) => s + PAGE)}>Show more</Button>}
      </div>
    </>
  );
}
