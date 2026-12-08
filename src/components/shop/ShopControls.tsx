"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { cn as clsx } from "@/lib/cn";
import type { Category } from "@/lib/catalog/types";

const sorts = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export function ShopControls({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("category") ?? "";

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-5 border-y border-espresso/15 py-4 md:flex-row md:items-center md:justify-between">
      <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-1 whitespace-nowrap" role="list">
          {[{ slug: "", name: "All" }, ...categories].map((c) => {
            const active = current === c.slug;
            return (
              <li key={c.slug || "all"}>
                <button
                  type="button"
                  onClick={() => set("category", c.slug)}
                  aria-pressed={active}
                  className={clsx("eyebrow relative px-4 py-2.5 transition-colors", active ? "text-ivory" : "text-charcoal hover:text-espresso")}
                >
                  {active && <motion.span layoutId="shop-cat" className="absolute inset-0 -z-0 bg-espresso" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                  <span className="relative">{c.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <span className="eyebrow text-stone">Sort</span>
        <select
          value={params.get("sort") ?? "featured"}
          onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)}
          className="border border-espresso/20 bg-transparent px-3 py-2"
        >
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
