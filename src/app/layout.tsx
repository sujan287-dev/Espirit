import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { PageMotion } from "@/components/animation/PageMotion";
import { CONTACT, FOOTER } from "@/content/copy";
import { SITE_URL, pageMetadata } from "@/lib/site";

// Only the weights the site sets: display and body type are always regular (400); UI labels use Inter 400/500/600.
const display = Cormorant_Garamond({
  subsets: ["latin"], weight: ["400"], style: ["normal", "italic"],
  variable: "--esprit-font-display-face", display: "swap",
});
const body = Manrope({ subsets: ["latin"], weight: ["400"], variable: "--esprit-font-body-face", display: "swap" });
const ui = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--esprit-font-ui-face", display: "swap" });

// Copy from /workspace/esprit-spa/copy.md (Home SEO title + meta description). Pages override title/description/OG.
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), ...pageMetadata("home") };

/** Structured data: only published facts (name, site, inbox, city). Add address/phone/hours once they exist. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "DaySpa",
  name: FOOTER.wordmark,
  url: SITE_URL,
  email: CONTACT.details.lines[0].text,
  address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
};
export const viewport: Viewport = { themeColor: "#160D12", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${ui.variable}`} suppressHydrationWarning>
      <head>
        {/* flag motion before first paint, so revealed elements never flash in then hide */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement,c=d.classList,h=location.pathname==='/';if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('js-motion');if(h)c.add('esprit-intro');setTimeout(function(){if(!window.__espritMotion){c.remove('js-motion','esprit-intro')}},5000)}",
          }}
        />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[var(--esprit-radius-md)] focus:bg-esprit-champagne focus:px-5 focus:py-3 focus:font-ui focus:text-sm focus:font-semibold focus:text-esprit-obsidian"
        >
          Skip to content
        </a>
        <Navigation />
        {children}
        <Footer />
        <PageMotion />
      </body>
    </html>
  );
}
