import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { PageMotion } from "@/components/animation/PageMotion";
import { SEO } from "@/content/copy";
import { pageMetadata, SITE_URL } from "@/lib/site-metadata";

const display = Cormorant_Garamond({
  subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"],
  variable: "--esprit-font-display-face", display: "swap",
});
const body = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--esprit-font-body-face", display: "swap" });
const ui = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--esprit-font-ui-face", display: "swap" });

// Home title and description stay the existing SEO strings. Social cards reuse them.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Esprit",
  ...pageMetadata(SEO.home, "/"),
};

export const viewport: Viewport = {
  themeColor: "#160D12",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${ui.variable}`} suppressHydrationWarning>
      <head>
        {/* flag motion before first paint, so revealed elements never flash in then hide */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var c=document.documentElement.classList;c.add('js-motion');if(location.pathname==='/')c.add('esprit-intro')}",
          }}
        />
      </head>
      <body
        style={{
          // map next/font faces onto the Esprit token names
          ["--esprit-font-display" as string]: "var(--esprit-font-display-face), serif",
          ["--esprit-font-body" as string]: "var(--esprit-font-body-face), sans-serif",
          ["--esprit-font-ui" as string]: "var(--esprit-font-ui-face), sans-serif",
        }}
      >
        <Navigation />
        {children}
        <Footer />
        <PageMotion />
      </body>
    </html>
  );
}
