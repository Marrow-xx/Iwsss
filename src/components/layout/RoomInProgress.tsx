import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Shown on routes whose phase hasn't been built yet, so no nav link
 * is dead. Each one says what's coming and offers a real next step.
 */
export function RoomInProgress({ title, italic, phase, description }: { title: string; italic?: string; phase: number; description: string }) {
  return (
    <section className="paper-grain flex min-h-[80vh] items-center bg-cream/60 px-5 pb-24 pt-32 md:px-10">
      <div className="mx-auto w-full max-w-[1200px]">
        <p className="eyebrow mb-6 text-terracotta">{phase > 0 ? `Phase ${phase} · Being built` : "404"}</p>
        <h1 className="text-display font-serif">
          {title} {italic && <span className="italic text-olive">{italic}</span>}
        </h1>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-charcoal">{description}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop" arrow>Browse the shop</ButtonLink>
          <ButtonLink href="/" variant="outline">Back home</ButtonLink>
        </div>
        <p className="mt-16 text-sm text-stone">
          Need help now? <Link className="link-draw text-espresso" href="/shop">Find a product</Link> or check back soon.
        </p>
      </div>
    </section>
  );
}
