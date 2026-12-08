"use client";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { usePointerEffects } from "@/components/motion/hooks";
import { Magnetic } from "@/components/motion/Magnetic";

/**
 * Closing call to action. Product cut-outs orbit the headline and
 * lean toward the cursor; the round button is magnetic.
 */
export function ShopCTA({ images }: { images: { src: string; alt: string }[] }) {
  const pointer = usePointerEffects();
  const mx = useSpring(useMotionValue(0), { stiffness: 50, damping: 15 });
  const my = useSpring(useMotionValue(0), { stiffness: 50, damping: 15 });
  const spots = ["left-[4%] top-[12%] w-[18vw] max-w-56", "right-[6%] top-[8%] w-[14vw] max-w-44", "left-[14%] bottom-[8%] w-[12vw] max-w-40", "right-[12%] bottom-[10%] w-[17vw] max-w-52"];
  const depths = [1, -0.7, -1.2, 0.8];

  return (
    <section
      className="paper-grain relative overflow-hidden bg-sand/70 px-5 py-32 md:py-48"
      onPointerMove={(e) => {
        if (!pointer) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {images.slice(0, 4).map((img, i) => (
        <Floating key={img.src} img={img} className={spots[i]} depth={depths[i]} mx={mx} my={my} />
      ))}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="eyebrow mb-6 text-olive">Free delivery in Accra over GH₵800</p>
        <h2 className="text-display font-serif">
          Step <span className="italic text-burgundy">inside.</span>
        </h2>
        <Magnetic strength={0.5} className="mt-12">
          <Link
            href="/shop"
            data-cursor="Go"
            className="eyebrow grid h-36 w-36 place-items-center rounded-full bg-espresso text-ivory transition-colors duration-500 hover:bg-burgundy md:h-44 md:w-44"
          >
            Shop now
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}

function Floating({ img, className, depth, mx, my }: { img: { src: string; alt: string }; className: string; depth: number; mx: ReturnType<typeof useSpring>; my: ReturnType<typeof useSpring> }) {
  const x = useTransform(mx, (v) => v * depth * 80);
  const y = useTransform(my, (v) => v * depth * 60);
  return (
    <motion.div aria-hidden className={`product-tile absolute hidden aspect-[4/5] shadow-paper md:block ${className}`} style={{ x, y }}>
      <Image src={img.src} alt="" fill sizes="18vw" className="object-contain p-4" />
    </motion.div>
  );
}
