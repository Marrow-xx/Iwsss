"use client";
import { useRef, useState } from "react";
import type { MediaVideo } from "@/lib/content/media";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { useFinePointer } from "@/components/motion/hooks";
import { VideoCard } from "./VideoCard";
import { VideoPlayer } from "./VideoPlayer";

/**
 * VIDEO RIBBON. On desktop the section pins and vertical scrolling
 * slides the films sideways like a strip of film. On phones it's a
 * native swipe carousel that snaps, and the centred film previews.
 */
export function VideoRibbon({ videos, title }: { videos: MediaVideo[]; title: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const [open, setOpen] = useState<MediaVideo | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const dist = () => track.current!.scrollWidth - window.innerWidth;
        gsap.to(track.current, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
        });
      });
    },
    { scope: section },
  );

  return (
    <>
      <section ref={section} className="paper-grain relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-cream py-20" aria-label="Video ribbon">
        <div className="mb-10 px-5 md:px-10">{title}</div>
        <div
          ref={track}
          className="group/ribbon flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:snap-none md:gap-8 md:overflow-visible md:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} onOpen={() => setOpen(v)} autoplayInView={!fine} />
          ))}
          <div className="w-[10vw] shrink-0" aria-hidden />
        </div>
      </section>
      <VideoPlayer video={open} onClose={() => setOpen(null)} />
    </>
  );
}
