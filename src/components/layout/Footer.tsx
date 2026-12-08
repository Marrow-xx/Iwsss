import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { mainNav, site } from "@/lib/site";

const help = [
  { href: "/delivery", label: "Delivery" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="paper-grain bg-espresso text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-20 md:px-10">
        <p className="max-w-4xl font-serif text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95]">
          Things worth <span className="italic text-sand">keeping</span>, delivered across Ghana.
        </p>
        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-ivory/15 pt-10 md:grid-cols-4">
          <div>
            <p className="eyebrow mb-4 text-taupe">Shop</p>
            <ul className="space-y-2 text-sm">
              {getCategories().map((c) => (
                <li key={c.slug}><Link className="link-draw" href={`/shop?category=${c.slug}`}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-taupe">Explore</p>
            <ul className="space-y-2 text-sm">
              {mainNav.slice(2).map((n) => (
                <li key={n.href}><Link className="link-draw" href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-taupe">Help</p>
            <ul className="space-y-2 text-sm">
              {help.map((n) => (
                <li key={n.href}><Link className="link-draw" href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-taupe">We accept</p>
            <p className="text-sm leading-relaxed text-ivory/80">MTN MoMo, Telecel Cash, AirtelTigo Money, Visa and Mastercard. Prices in Ghana cedis (GH₵).</p>
          </div>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-4 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. {site.location}.</p>
          <p>{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
