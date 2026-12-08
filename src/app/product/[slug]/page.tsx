import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, getProducts } from "@/lib/catalog";
import { ProductBuyBox } from "@/components/product/AddToBag";
import { ProductCard } from "@/components/product/ProductCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const cat = getCategory(product.category)!;
  const related = getProducts({ category: product.category }).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="px-5 pb-32 pt-24 md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1600px]">
        <nav aria-label="Breadcrumb" className="eyebrow mb-8 text-stone">
          <Link href="/shop" className="link-draw">Shop</Link> / <Link href={`/shop?category=${cat.slug}`} className="link-draw">{cat.name}</Link>
        </nav>
        <ProductBuyBox product={product} />
        {related.length > 0 && (
          <section className="mt-32" aria-labelledby="related-title">
            <h2 id="related-title" className="text-headline mb-10 font-serif">You may <span className="italic">also like</span></h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8">
              {related.map((p) => (<li key={p.id}><ProductCard product={p} /></li>))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
