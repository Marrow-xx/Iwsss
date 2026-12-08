"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { MediaVideo } from "@/lib/content/media";

/**
 * One film in the ribbon. Nothing downloads until the card is near
 * the screen; it previews muted on hover (desktop) or while centred
 * (touch). Clicking opens the full player.
 */
export function VideoCard({ video, onOpen, autoplayInView }: { video: MediaVideo; onOpen: () => void; autoplayInView: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        if (autoplayInView) {
          if (e.intersectionRatio > 0.7) el.play().catch(() => {});
          else el.pause();
        }
      },
      { rootMargin: "200px", threshold: [0, 0.7] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoplayInView]);

  const play = () => ref.current?.play().catch(() => {});
  const stop = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
  };

  return (
    <figure
      className={cn(
        "group/card relative shrink-0 snap-center transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]",
        "hover:!opacity-100 group-hover/ribbon:opacity-50 md:hover:scale-[1.03]",
        video.wide ? "w-[86vw] md:w-[52vw]" : "w-[70vw] md:w-[34vw]",
      )}
      onMouseEnter={play}
      onMouseLeave={stop}
    >
      <button type="button" onClick={onOpen} data-cursor="Play" className="relative block aspect-video w-full overflow-hidden bg-sand text-left shadow-paper" aria-label={`Play ${video.title}`}>
        <video
          ref={ref}
          src={near ? video.src : undefined}
          poster={video.poster}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-cover"
        />
        <span className={cn("absolute inset-0 grid place-items-center bg-espresso/10 transition-opacity duration-500", playing ? "opacity-0" : "opacity-100")}>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-ivory/90 text-espresso shadow-paper">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
          </span>
        </span>
        {video.sample && <span className="eyebrow absolute left-3 top-3 bg-ivory/90 px-2 py-1.5 text-stone">Sample film</span>}
      </button>
      <figcaption className="mt-4 flex items-baseline justify-between gap-4">
        <span>
          <span className="eyebrow block text-terracotta">{video.kind}</span>
          <span className="mt-1 block font-serif text-2xl leading-tight">{video.title}</span>
        </span>
        <span className="eyebrow shrink-0 text-stone">0:{String(video.duration).padStart(2, "0")}</span>
      </figcaption>
    </figure>
  );
}
