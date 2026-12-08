import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collections, collectionProducts, getCollection } from "@/lib/content/collections";
import { ProductCard } from "@/components/product/ProductCard";
import { BuySet } from "@/components/collections/BuySet";
import { SplitText } from "@/components/motion/SplitText";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCollection((await params).slug);
  return c ? { title: `${c.title} ${c.italic}`, description: c.story } : {};
}

export default async function CollectionPage({ params }: Props) {
  const def = getCollection((await params).slug);
  if (!def) notFound();
  const products = await collectionProducts(def);
  const lead = products[0];
  if (!lead) notFound();

  return (
    <>
      <section className="relative flex min-h-[100svh] items-end overflow-hidden px-5 pb-16 pt-28 md:px-10" style={{ backgroundColor: def.bg, color: def.ink }}>
        <div className="absolute inset-0 grid place-items-center">
          <div className="relative h-[62vh] w-[80vw] max-w-3xl">
            <Image src={lead.images[0].src} alt={lead.images[0].alt} fill priority sizes="80vw" className="object-contain mix-blend-multiply" unoptimized={lead.images[0].src.endsWith(".svg")} />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[1600px]">
          <Link href="/collections" className="eyebrow link-draw opacity-80">← All collections</Link>
          <p className="eyebrow mb-4 mt-6 opacity-70">{def.subtitle}</p>
          <SplitText as="h1" trigger="load" delay={0.2} text={`${def.title} ${def.italic}`} className="text-display font-serif" />
        </div>
      </section>
      <section className="px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-14 grid gap-8 md:grid-cols-2 md:items-end">
            <p className="max-w-xl font-serif text-3xl leading-snug">{def.story}</p>
            <div className="md:justify-self-end"><BuySet products={products} /></div>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8 xl:grid-cols-5">
            {products.map((p, i) => (
              <li key={p.id}><ProductCard product={p} priority={i < 3} /></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
