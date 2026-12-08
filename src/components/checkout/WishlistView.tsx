"use client";
import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/cart/wishlist";
import { useProductsBySlug } from "@/lib/useProductsBySlug";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";

/** Saved items. Kept in this browser and, when signed in, synced to the customer's account. */
export function WishlistView({ embedded = false }: { embedded?: boolean }) {
  const ids = useWishlist((s) => s.ids);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const products = useProductsBySlug(mounted ? ids.map((id) => id.replace(/^prd_/, "")) : []);

  const body = (
    <>
        <p className={embedded ? "mb-8 text-sm text-stone" : "mb-12 mt-4 text-sm text-stone"}>{mounted ? `${ids.length} ${ids.length === 1 ? "piece" : "pieces"}` : " "}</p>
        {mounted && ids.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-3xl italic text-stone">Tap the heart on anything you love and it will wait for you here.</p>
            <ButtonLink href="/shop" arrow className="mt-8">Browse the shop</ButtonLink>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-3 md:gap-x-8 xl:grid-cols-4">
            {(products ?? []).map((p) => (<li key={p.id}><ProductCard product={p} /></li>))}
          </ul>
        )}
    </>
  );
  if (embedded) return body;
  return (
    <div className="px-5 pb-32 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1600px]">
        <h1 className="text-display font-serif">Saved <span className="italic">for later</span></h1>
        {body}
      </div>
    </div>
  );
}
