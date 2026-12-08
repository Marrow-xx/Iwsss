"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Last products a visitor opened, newest first. Stored in the browser only. */
export const useRecent = create<{ slugs: string[]; push: (slug: string) => void }>()(
  persist(
    (set) => ({
      slugs: [],
      push: (slug) => set((s) => ({ slugs: [slug, ...s.slugs.filter((x) => x !== slug)].slice(0, 12) })),
    }),
    { name: "iw-recent" },
  ),
);
