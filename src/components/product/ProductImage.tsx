import Image from "next/image";
import { cn as clsx } from "@/lib/cn";
import type { ProductImage as Img } from "@/lib/catalog/types";

interface Props {
  image: Img;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Inner padding so studio shots float on the tile */
  inset?: boolean;
  fit?: "contain" | "cover";
}

/**
 * Every product photo goes through this component so they share
 * the same tile colour, blend and padding.
 */
export function ProductImage({ image, sizes, className, priority, inset = true, fit = "contain" }: Props) {
  const svg = image.src.endsWith(".svg");
  return (
    <div className={clsx("product-tile relative overflow-hidden", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={svg}
        className={clsx(
          fit === "contain" ? "object-contain" : "object-cover",
          inset && fit === "contain" && "p-[8%]",
          svg && "!mix-blend-normal",
          "transition-transform duration-[1.2s] ease-[var(--ease-out-expo)]",
        )}
      />
    </div>
  );
}
