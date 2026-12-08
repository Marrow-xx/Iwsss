"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { useUI } from "@/lib/ui/store";
import { ProductImage } from "@/components/product/ProductImage";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

const suggestions = ["Michael Kors", "Notebook", "Cologne", "Gel pens", "Tote", "Ocean"];

export function SearchOverlay() {
  const { searchOpen, setSearch } = useUI();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => input.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearch(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [searchOpen, setSearch]);

  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=8`, { signal: ctrl.signal });
        setResults((await res.json()).products);
      } catch {}
      setLoading(false);
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const close = () => setSearch(false);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          className="fixed inset-0 z-[60] bg-espresso/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="max-h-[90vh] overflow-y-auto bg-ivory px-5 pb-10 pt-6 md:px-10"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto max-w-[1400px]">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!q.trim()) return;
                  close();
                  router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
                }}
                className="flex items-center gap-4 border-b border-espresso/20 pb-4"
              >
                <SearchIcon width={28} height={28} className="shrink-0 text-stone" />
                <label htmlFor="site-search" className="sr-only">Search products</label>
                <input
                  ref={input}
                  id="site-search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search bags, books, notebooks, scents…"
                  className="w-full bg-transparent font-serif text-3xl outline-none placeholder:text-taupe md:text-5xl"
                  autoComplete="off"
                />
                <button type="button" onClick={close} className="grid h-11 w-11 shrink-0 place-items-center" aria-label="Close search">
                  <CloseIcon width={24} height={24} />
                </button>
              </form>

              {q.trim().length < 2 ? (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="eyebrow mr-2 text-stone">Try</span>
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => setQ(s)} className="border border-espresso/20 px-3 py-1.5 text-sm hover:border-espresso">
                      {s}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-8" aria-live="polite">
                  <p className="eyebrow mb-5 text-stone">
                    {loading ? "Searching…" : `${results.length} ${results.length === 1 ? "result" : "results"}`}
                  </p>
                  <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
                    {results.map((p, i) => (
                      <motion.li key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                        <Link href={`/product/${p.slug}`} onClick={close} className="group block">
                          <ProductImage image={p.images[0]} sizes="25vw" className="aspect-square [&_img]:group-hover:scale-105" />
                          <p className="mt-3 font-serif text-lg leading-tight">{p.name}</p>
                          <p className="text-sm text-stone">{formatGHS(p.price)}</p>
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                  {!loading && results.length === 0 && <p className="font-serif text-2xl italic text-stone">Nothing yet for “{q}”.</p>}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
