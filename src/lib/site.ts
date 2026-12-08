/** Brand settings. Change the store name here and it updates everywhere. */
export const site = {
  name: "Innovative Works",
  shortName: "Innovative",
  tagline: "A curated house of carried, written and cared-for things.",
  location: "Ghana",
  email: "hello@example.com",
  currency: "GHS" as const,
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/collections", label: "Collections" },
  { href: "/media", label: "Media" },
  { href: "/seasonal", label: "Seasonal" },
  { href: "/contact", label: "Contact" },
] as const;
