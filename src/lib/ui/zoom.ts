"use client";
import { create } from "zustand";

export interface ZoomRequest {
  rect: { top: number; left: number; width: number; height: number };
  bg: string;
  image: string;
  href: string;
}

/** Drives the "zoom into the screen" transition between pages. */
export const useZoom = create<{ req: ZoomRequest | null; start: (r: ZoomRequest) => void; done: () => void }>()((set) => ({
  req: null,
  start: (req) => set({ req }),
  done: () => set({ req: null }),
}));
