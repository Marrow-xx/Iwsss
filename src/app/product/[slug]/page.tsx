import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, getProducts, totalStock } from "@/lib/catalog";
import { collections } from "@/lib/content/collections";
import { site } from "@/lib/site";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductCard } from "@/components/product/ProductCard";
import { RecentlyViewed, TrackView } from "@/components/product/RecentlyViewed";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description, openGraph: { images: [p.images[0].src] } } : {};
}

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const cat = getCategory(product.category)!;
  // Related: same category first, then shared tags, never the product itself
  const related = (await getProducts({ category: product.category }))
    .filter((p) => p.id !== product.id)
    .sort((a, b) => b.tags.filter((t) => product.tags.includes(t)).length - a.tags.filter((t) => product.tags.includes(t)).length)
    .slice(0, 4);
  const inCollections = collections
    .filter((c) => c.pieces.some((p) => p.slug === product.slug))
    .map((c) => ({ slug: c.slug, title: `${c.title} ${c.italic}` }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    description: product.description,
    image: product.images.map((i) => i.src),
    offers: {
      "@type": "Offer",
      priceCurrency: "GHS",
      price: (product.price / 100).toFixed(2),
      availability: totalStock(product) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: site.name },
    },
  };

  return (
    <div className="px-5 pb-32 pt-24 md:px-10 md:pt-32">
      <TrackView slug={product.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-[1600px]">
        <nav aria-label="Breadcrumb" className="eyebrow mb-8 text-stone">
          <Link href="/shop" className="link-draw">Shop</Link> / <Link href={`/shop?category=${cat.slug}`} className="link-draw">{cat.name}</Link>
        </nav>
        <ProductDetail product={product} collections={inCollections} />
        {related.length > 0 && (
          <section className="mt-32" aria-labelledby="related-title">
            <div className="mb-10 flex items-end justify-between gap-4">
              <h2 id="related-title" className="text-headline font-serif">You may <span className="italic">also like</span></h2>
              <Link href={`/shop?category=${cat.slug}`} className="eyebrow link-draw hidden md:block">All {cat.name.toLowerCase()}</Link>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8">
              {related.map((p) => (<li key={p.id}><ProductCard product={p} /></li>))}
            </ul>
          </section>
        )}
        <RecentlyViewed exclude={product.slug} className="mt-32" />
      </div>
    </div>
  );
}
