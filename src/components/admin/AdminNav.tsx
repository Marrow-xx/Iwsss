"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-espresso/15">
      <nav aria-label="Admin" className="-mb-px flex gap-6 overflow-x-auto">
        {items.map((i) => {
          const on = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
          return (
            <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={cn("eyebrow whitespace-nowrap border-b-2 py-4", on ? "border-espresso text-espresso" : "border-transparent text-stone hover:text-espresso")}>
              {i.label}
            </Link>
          );
        })}
      </nav>
      <p className="hidden pb-4 text-sm text-stone sm:block">Signed in as {name} · <Link href="/" className="link-draw">View store</Link></p>
    </div>
  );
}
