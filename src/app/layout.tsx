import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "@/styles/globals.css";
import { site } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CursorFollower } from "@/components/motion/CursorFollower";
import { IntroLoader } from "@/components/motion/IntroLoader";
import { ZoomOverlay } from "@/components/motion/ZoomOverlay";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { WishlistSync } from "@/components/account/WishlistSync";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${site.name} | Bags, books, stationery & body care`, template: `%s | ${site.name}` },
  description: site.tagline,
};

export const viewport: Viewport = { themeColor: "#f7f2e9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <IntroLoader />
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <HideOnAdmin><Footer /></HideOnAdmin>
        <CartDrawer />
        <SearchOverlay />
        <HideOnAdmin><CursorFollower /></HideOnAdmin>
        <ZoomOverlay />
        <WishlistSync />
      </body>
    </html>
  );
}
