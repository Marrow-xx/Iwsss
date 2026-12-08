"use client";
import { usePathname } from "next/navigation";

/** Leaves store-only chrome (footer, cursor) out of the admin. */
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : <>{children}</>;
}
