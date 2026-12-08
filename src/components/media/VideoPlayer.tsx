"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { MediaVideo } from "@/lib/content/media";
import { CloseIcon } from "@/components/ui/Icons";

/** Click-to-expand player with play/pause, sound, scrubbing and fullscreen. */
export function VideoPlayer({ video, onClose }: { video: MediaVideo | null; onClose: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  });

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          className="fixed inset-0 z-[80] flex flex-col bg-espresso text-ivory"
          initial={{ clipPath: "inset(40% 20% 40% 20%)", opacity: 0 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          exit={{ clipPath: "inset(40% 20% 40% 20%)", opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-10">
            <div>
              <p className="eyebrow text-terracotta">{video.kind}</p>
              <p className="font-serif text-2xl md:text-3xl">{video.title}</p>
            </div>
            <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center" aria-label="Close video">
              <CloseIcon width={24} height={24} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-0 md:px-10">
            <video
              ref={ref}
              src={video.src}
              poster={video.poster}
              autoPlay
              playsInline
              muted={muted}
              onClick={toggle}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setD(e.currentTarget.duration)}
              className="max-h-[72vh] w-full max-w-6xl bg-black object-contain"
            />
          </div>
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-5 py-5 md:px-10">
            <button type="button" onClick={toggle} className="eyebrow w-16 text-left" aria-label={playing ? "Pause" : "Play"}>
              {playing ? "Pause" : "Play"}
            </button>
            <label className="flex flex-1 items-center gap-3">
              <span className="sr-only">Seek</span>
              <input
                type="range"
                min={0}
                max={d || 1}
                step={0.05}
                value={t}
                onChange={(e) => {
                  if (ref.current) ref.current.currentTime = Number(e.target.value);
                }}
                className="h-1 flex-1 cursor-pointer accent-terracotta"
              />
              <span className="eyebrow tabular-nums text-sand">{fmt(t)} / {fmt(d)}</span>
            </label>
            <button type="button" onClick={() => setMuted((m) => !m)} className="eyebrow" aria-pressed={muted}>
              {muted ? "Sound on" : "Mute"}
            </button>
            <button type="button" onClick={() => ref.current?.requestFullscreen?.()} className="eyebrow hidden md:block">
              Full screen
            </button>
            {video.href && (
              <Link href={video.href} onClick={onClose} className="eyebrow hidden border border-ivory/40 px-4 py-2.5 hover:bg-ivory hover:text-espresso md:block">
                Shop this
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
