import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { products as seedProducts } from "@/lib/catalog/seed-data";
import type { ProductImage as Img } from "@/lib/catalog/types";
import { aboutIntro, flipStories, principles, storyBlocks } from "@/lib/content/about";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { ToneShift } from "@/components/motion/ToneShift";
import { RollLine } from "@/components/about/RollLine";
import { FlipCard } from "@/components/about/FlipCard";
import { ProductImage } from "@/components/product/ProductImage";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "About", description: aboutIntro.lead };

export const revalidate = 3600;

export default async function AboutPage() {
  const live = await getProducts();
  // The story photos fall back to the original catalogue photos if a product is hidden or removed.
  const img = (slug: string): Img => (live.find((p) => p.slug === slug) ?? seedProducts.find((p) => p.slug === slug)!).images[0];
  return (
    <ToneShift>
      {/* Intro */}
      <section data-tone="ivory" className="px-5 pb-24 pt-32 md:px-10 md:pb-36 md:pt-44">
        <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-6 text-terracotta">{aboutIntro.eyebrow}</p>
            <SplitText as="h1" trigger="load" delay={0.4} text={aboutIntro.title} className="text-display font-serif" lineClasses={[undefined, "italic pl-[6vw]"]} />
          </div>
          <Reveal className="self-end lg:col-span-4" delay={0.6}>
            <p className="text-lg leading-relaxed opacity-80">{aboutIntro.lead}</p>
          </Reveal>
        </div>
      </section>

      {/* Picture flips */}
      <section data-tone="cream" className="px-5 py-24 md:px-10 md:py-32" aria-labelledby="flip-title">
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <h2 id="flip-title" className="text-headline font-serif">What we <span className="italic">keep</span></h2>
            <p className="eyebrow opacity-60"><span className="hidden md:inline">Hover</span><span className="md:hidden">Tap</span> a picture to turn it over</p>
          </div>
          <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3">
            {flipStories.map((s, i) => (
              <li key={s.slug} className={i % 3 === 1 ? "lg:translate-y-16" : undefined}>
                <Reveal delay={(i % 3) * 0.1}>
                  <FlipCard image={img(s.slug)} title={s.title} body={s.body} href={s.href} index={i} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Principles: text roll */}
      <section data-tone="espresso" className="px-5 py-28 md:px-10 md:py-40" aria-labelledby="principles-title">
        <div className="mx-auto max-w-[1600px]">
          <p className="eyebrow mb-4 text-terracotta">How we work</p>
          <h2 id="principles-title" className="text-headline mb-12 font-serif">Five <span className="italic">promises</span></h2>
          <ul className="border-t border-current/15 [&_li]:border-current/15 [&_.text-burgundy]:text-sand">
            {principles.map((p, i) => (
              <RollLine key={p.front} front={p.front} back={p.back} index={i} />
            ))}
          </ul>
        </div>
      </section>

      {/* Story blocks with layered photographs */}
      {storyBlocks.map((b, i) => (
        <section key={b.number} data-tone={i % 2 ? "sand" : "ivory"} className="overflow-hidden px-5 py-28 md:px-10 md:py-40">
          <div className={`mx-auto grid max-w-[1600px] items-center gap-14 lg:grid-cols-12 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div className="relative lg:col-span-7">
              <Reveal variant="mask" className="w-[78%] shadow-paper">
                <ProductImage image={img(b.images[0])} sizes="(min-width: 1024px) 45vw, 78vw" className="aspect-[4/5]" />
              </Reveal>
              <Reveal variant="mask" delay={0.25} className="absolute bottom-[-8%] right-0 w-[42%] shadow-lift">
                <ProductImage image={img(b.images[1])} sizes="25vw" className="aspect-square bg-ivory" />
              </Reveal>
            </div>
            <div className="lg:col-span-5">
              <p className="font-serif text-7xl italic text-terracotta md:text-8xl">{b.number}</p>
              <SplitText as="h2" text={b.title} className="text-headline mt-4 font-serif" />
              <Reveal>
                <p className="mt-8 max-w-md text-base leading-relaxed opacity-80">{b.body}</p>
              </Reveal>
            </div>
          </div>
        </section>
      ))}

      <section data-tone="olive" className="px-5 py-32 text-center md:px-10 md:py-44">
        <SplitText as="h2" text={"Come and\nlook around"} className="text-display font-serif" lineClasses={[undefined, "italic"]} />
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" arrow className="bg-ivory text-espresso hover:bg-sand">Visit the shop</ButtonLink>
          <ButtonLink href="/gallery" variant="outline" className="border-ivory/60 text-ivory hover:bg-ivory hover:text-espresso">See the gallery</ButtonLink>
        </div>
      </section>
    </ToneShift>
  );
}
