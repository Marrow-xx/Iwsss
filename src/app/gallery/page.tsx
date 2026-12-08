import type { Metadata } from "next";
import { getGalleryItems } from "@/lib/content/gallery";
import { SplitText } from "@/components/motion/SplitText";
import { GalleryExperience } from "@/components/gallery/GalleryExperience";

export const metadata: Metadata = { title: "Gallery" };

export const revalidate = 3600;

export default async function GalleryPage() {
  return (
    <>
      <section className="px-5 pb-16 pt-32 md:px-10 md:pb-24 md:pt-44">
        <div className="mx-auto max-w-[1600px]">
          <p className="eyebrow mb-6 text-terracotta">The gallery</p>
          <SplitText as="h1" trigger="load" delay={0.4} text={"Look closer,\nlinger longer"} className="text-display font-serif" lineClasses={[undefined, "italic pl-[8vw]"]} />
        </div>
      </section>
      <GalleryExperience items={await getGalleryItems()} />
    </>
  );
}
