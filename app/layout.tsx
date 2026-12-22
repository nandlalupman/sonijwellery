import type { Metadata, Viewport } from "next";
import { Shell, Footer } from "@/components/Shell";
import { site } from "@/lib/content";
import localFont from "next/font/local";
const serif = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2",
      style: "italic",
      weight: "400",
    },
  ],
  variable: "--display",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--body",
});
import "lenis/dist/lenis.css";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "BELZARELLE — Crafted for Forever",
    template: "%s | BELZARELLE",
  },
  description:
    "Discover Italian-inspired jewellery, sculptural silhouettes and antique-inspired details in the BELZARELLE concept boutique.",
  icons: { icon: "/images/monogram.png" },
  openGraph: { images: ["/images/portrait.avif"] },
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#f6f1e8",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={serif.variable + " " + sans.variable}>
      <body>
        <Shell />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
