import type { Metadata } from "next";
import { videos } from "@/lib/content/media";
import { SplitText } from "@/components/motion/SplitText";
import { VideoRibbon } from "@/components/media/VideoRibbon";

export const metadata: Metadata = { title: "Media" };

export default function MediaPage() {
  return (
    <>
      <section className="px-5 pb-16 pt-32 md:px-10 md:pb-24 md:pt-44">
        <div className="mx-auto max-w-[1600px]">
          <p className="eyebrow mb-6 text-terracotta">The screening room</p>
          <SplitText as="h1" trigger="load" delay={0.4} text={"Films, demos\n& stories"} className="text-display font-serif" lineClasses={[undefined, "italic pl-[8vw]"]} />
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-charcoal">
            Campaigns, close-ups and lifestyle films. Hover to preview, click to watch with sound.
          </p>
        </div>
      </section>
      <VideoRibbon
        videos={videos}
        title={
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-headline font-serif">Now <span className="italic">showing</span></h2>
            <p className="eyebrow text-stone"><span className="hidden md:inline">Keep scrolling to slide the ribbon</span><span className="md:hidden">Swipe to browse</span></p>
          </div>
        }
      />
      <section className="px-5 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-6 md:grid-cols-3">
          {videos.slice(0, 3).map((v) => (
            <a key={v.id} href={v.href} className="group block border-t border-espresso/15 pt-5">
              <p className="eyebrow text-stone">{v.kind}</p>
              <p className="mt-2 font-serif text-3xl group-hover:italic">{v.title}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
