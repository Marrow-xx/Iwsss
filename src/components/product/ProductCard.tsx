"use client";
import Link from "next/link";
import { cn as clsx } from "@/lib/cn";
import { motion } from "framer-motion";
import type { Product } from "@/lib/catalog/types";
import { formatGHS } from "@/lib/money";
import { useCart } from "@/lib/cart/store";
import { useWishlist } from "@/lib/cart/wishlist";
import { HeartIcon, PlusIcon } from "@/components/ui/Icons";
import { ProductImage } from "./ProductImage";

interface Props {
  product: Product;
  sizes?: string;
  aspect?: string;
  priority?: boolean;
  className?: string;
}

export function ProductCard({ product, sizes = "(min-width: 1024px) 25vw, 50vw", aspect = "aspect-[4/5]", priority, className }: Props) {
  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.ids.includes(product.id));
  const hasVariants = product.variants.length > 0;
  const inStock = hasVariants ? product.variants.some((v) => v.stock > 0) : product.stock > 0;
  const hover = product.images[1] ?? product.variants.find((v) => v.image && v.image.src !== product.images[0].src)?.image;
  const href = `/product/${product.slug}`;

  const quickAdd = () =>
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0].src,
      unitPrice: product.price,
      maxQuantity: product.stock,
    });

  return (
    <article className={clsx("group relative", className)}>
      <Link href={href} data-cursor="View" className="block">
        <div className={clsx("relative overflow-hidden", aspect)}>
          <ProductImage image={product.images[0]} sizes={sizes} priority={priority} className="absolute inset-0 [&_img]:group-hover:scale-[1.04]" />
          {hover && (
            <ProductImage
              image={hover}
              sizes={sizes}
              className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
          {!inStock && <span className="eyebrow absolute left-3 top-3 bg-ivory/90 px-2 py-1.5 text-stone">Sold out</span>}
          {product.placeholder && <span className="eyebrow absolute left-3 top-3 bg-ivory/90 px-2 py-1.5 text-stone">Sample</span>}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute right-2 top-2 grid h-10 w-10 place-items-center text-espresso transition-colors hover:text-burgundy"
      >
        <motion.span animate={{ scale: wished ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.4 }}>
          <HeartIcon filled={wished} className={wished ? "text-burgundy" : ""} />
        </motion.span>
      </button>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {product.brand && <p className="eyebrow mb-1.5 truncate text-stone">{product.brand}</p>}
          <h3 className="font-serif text-xl leading-tight">
            <Link href={href} className="link-draw">{product.name}</Link>
          </h3>
          <p className="mt-1 text-sm text-charcoal">
            {hasVariants && <span className="text-stone">From </span>}
            {formatGHS(product.price)}
          </p>
        </div>
        {inStock &&
          (hasVariants ? (
            <Link href={href} className="eyebrow shrink-0 pt-1 text-stone hover:text-espresso" aria-label={`Choose options for ${product.name}`}>
              {product.variants.length} {product.variants[0].option === "Colour" ? "colours" : "options"}
            </Link>
          ) : (
            <button
              type="button"
              onClick={quickAdd}
              className="grid h-9 w-9 shrink-0 place-items-center border border-espresso/30 transition-colors hover:bg-espresso hover:text-ivory"
              aria-label={`Add ${product.name} to bag`}
            >
              <PlusIcon width={16} />
            </button>
          ))}
      </div>
    </article>
  );
}
