"use client";
import { useState } from "react";
import type { GalleryItem } from "@/lib/content/gallery";
import { SpiralGallery } from "./SpiralGallery";
import { ImageAccordion } from "./ImageAccordion";
import { ImageTrail } from "./ImageTrail";
import { Lightbox } from "./Lightbox";

export function GalleryExperience({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const accordion = items.slice(0, 6);
  return (
    <>
      <SpiralGallery items={items} onOpen={setOpen} />
      <ImageAccordion items={accordion} offset={0} onOpen={setOpen} />
      <ImageTrail items={items} />
      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </>
  );
}
