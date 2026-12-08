"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

const priceBands = [
  { label: "Under GH₵200", min: undefined, max: 20000 },
  { label: "GH₵200 – 500", min: 20000, max: 50000 },
  { label: "GH₵500 – 1,500", min: 50000, max: 150000 },
  { label: "Over GH₵1,500", min: 150000, max: undefined },
];

export function ShopControls({ categories, brands }: { categories: Category[]; brands: { name: string; count: number }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const current = params.get("category") ?? "";
  const activeBrands = params.getAll("brand");
  const inStock = params.get("stock") === "1";
  const min = params.get("min");
  const max = params.get("max");
  const filterCount = activeBrands.length + (inStock ? 1 : 0) + (min || max ? 1 : 0);

  const update = (fn: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    fn(next);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const set = (key: string, value: string) => update((p) => (value ? p.set(key, value) : p.delete(key)));
  const toggleBrand = (b: string) =>
    update((p) => {
      const all = p.getAll("brand");
      p.delete("brand");
      (all.includes(b) ? all.filter((x) => x !== b) : [...all, b]).forEach((x) => p.append("brand", x));
    });
  const setBand = (band: (typeof priceBands)[number] | null) =>
    update((p) => {
      p.delete("min");
      p.delete("max");
      if (band?.min) p.set("min", String(band.min));
      if (band?.max) p.set("max", String(band.max));
    });
  const clearAll = () =>
    update((p) => {
      ["brand", "stock", "min", "max"].forEach((k) => p.delete(k));
    });

  return (
    <div className="border-y border-espresso/15">
      <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
          <ul className="flex gap-1 whitespace-nowrap">
            {[{ slug: "", name: "All" }, ...categories].map((c) => {
              const active = current === c.slug;
              return (
                <li key={c.slug || "all"}>
                  <button
                    type="button"
                    onClick={() => update((p) => { c.slug ? p.set("category", c.slug) : p.delete("category"); p.delete("brand"); })}
                    aria-pressed={active}
                    className={cn("eyebrow relative px-4 py-2.5 transition-colors", active ? "text-ivory" : "text-charcoal hover:text-espresso")}
                  >
                    {active && <motion.span layoutId="shop-cat" className="absolute inset-0 bg-espresso" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                    <span className="relative">{c.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="shop-filters" className="eyebrow border border-espresso/20 px-4 py-2.5 hover:border-espresso">
            Filter{filterCount ? ` (${filterCount})` : ""}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Sort</span>
            <select
              value={params.get("sort") ?? "featured"}
              onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)}
              className="border border-espresso/20 bg-transparent px-3 py-2.5"
            >
              {sorts.map((s) => (<option key={s.value} value={s.value}>{s.label}</option>))}
            </select>
          </label>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="shop-filters"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-8 border-t border-espresso/10 py-8 md:grid-cols-3">
              <fieldset>
                <legend className="eyebrow mb-4">Brand</legend>
                <div className="flex flex-wrap gap-2">
                  {brands.length === 0 && <p className="text-sm text-stone">No brands in this category.</p>}
                  {brands.map((b) => {
                    const on = activeBrands.includes(b.name);
                    return (
                      <button key={b.name} type="button" aria-pressed={on} onClick={() => toggleBrand(b.name)} className={cn("border px-3 py-1.5 text-sm transition-colors", on ? "border-espresso bg-espresso text-ivory" : "border-espresso/20 hover:border-espresso")}>
                        {b.name} <span className="opacity-60">{b.count}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend className="eyebrow mb-4">Price</legend>
                <div className="flex flex-wrap gap-2">
                  {priceBands.map((band) => {
                    const on = (min ?? "") === String(band.min ?? "") && (max ?? "") === String(band.max ?? "");
                    return (
                      <button key={band.label} type="button" aria-pressed={on} onClick={() => setBand(on ? null : band)} className={cn("border px-3 py-1.5 text-sm transition-colors", on ? "border-espresso bg-espresso text-ivory" : "border-espresso/20 hover:border-espresso")}>
                        {band.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend className="eyebrow mb-4">Availability</legend>
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" checked={inStock} onChange={(e) => set("stock", e.target.checked ? "1" : "")} className="h-4 w-4 accent-espresso" />
                  In stock only
                </label>
                {filterCount > 0 && (
                  <button type="button" onClick={clearAll} className="eyebrow link-draw mt-6 text-terracotta">Clear filters</button>
                )}
              </fieldset>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {filterCount > 0 && !open && (
        <div className="flex flex-wrap items-center gap-2 pb-4 text-sm">
          {activeBrands.map((b) => (
            <button key={b} type="button" onClick={() => toggleBrand(b)} className="bg-cream px-3 py-1.5" aria-label={`Remove ${b} filter`}>{b} ×</button>
          ))}
          {(min || max) && <button type="button" onClick={() => setBand(null)} className="bg-cream px-3 py-1.5">{min ? formatGHS(+min) : "GH₵0"} – {max ? formatGHS(+max) : "any"} ×</button>}
          {inStock && <button type="button" onClick={() => set("stock", "")} className="bg-cream px-3 py-1.5">In stock ×</button>}
          <button type="button" onClick={clearAll} className="eyebrow link-draw ml-2 text-terracotta">Clear all</button>
        </div>
      )}
    </div>
  );
}
