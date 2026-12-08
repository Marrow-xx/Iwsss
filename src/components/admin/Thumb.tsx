import Image from "next/image";
import type { ProductImage } from "@/lib/catalog/types";

export function Thumb({ image, size = 48 }: { image?: ProductImage; size?: number }) {
  return (
    <span className="product-tile relative block shrink-0 overflow-hidden" style={{ width: size, height: size * 1.15 }}>
      {image ? (
        <Image src={image.src} alt="" fill sizes={`${size}px`} className="object-contain p-1 mix-blend-multiply" unoptimized={image.src.endsWith(".svg")} />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-[10px] text-stone">No photo</span>
      )}
    </span>
  );
}
