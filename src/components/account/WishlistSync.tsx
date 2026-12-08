"use client";
import { useEffect } from "react";
import { useWishlist } from "@/lib/cart/wishlist";

/** Fire after signing in or out so the wishlist re-syncs without a reload. */
export const AUTH_EVENT = "iw:auth";

/**
 * Keeps the wishlist in step with the customer's account when signed in.
 * It merges the hearts saved on this device with the account's, then saves
 * every change. Signed-out visitors keep a device-only wishlist.
 */
export function WishlistSync() {
  useEffect(() => {
    let unsub: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let run = 0;

    const save = (ids: string[]) =>
      fetch("/api/account/wishlist", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) }).catch(() => {});

    const start = async () => {
      const mine = ++run;
      unsub?.();
      unsub = undefined;
      const res = await fetch("/api/account/wishlist", { cache: "no-store" }).catch(() => null);
      const data = res?.ok ? await res.json() : null;
      if (mine !== run || !data?.signedIn) return;
      const local = useWishlist.getState().ids;
      const merged = [...new Set([...(data.ids as string[]), ...local])];
      useWishlist.setState({ ids: merged });
      if (merged.length !== data.ids.length) save(merged);
      unsub = useWishlist.subscribe((s, prev) => {
        if (s.ids === prev.ids) return;
        clearTimeout(timer);
        timer = setTimeout(() => save(s.ids), 400);
      });
    };

    start();
    window.addEventListener(AUTH_EVENT, start);
    return () => {
      run++;
      unsub?.();
      clearTimeout(timer);
      window.removeEventListener(AUTH_EVENT, start);
    };
  }, []);
  return null;
}
