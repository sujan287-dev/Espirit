import type { Metadata } from "next";
import { FOOTER, ROUTES, SEO } from "@/content/copy";

/**
 * Public origin of the site. Set NEXT_PUBLIC_SITE_URL in the hosting environment (for example https://esprit…),
 * see LAUNCH.md. The localhost fallback keeps local builds working and is never meant to ship.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/+$/, "");
export const SITE_NAME = FOOTER.wordmark;

type PageKey = keyof typeof SEO;
const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: SEO.home.title };
const PATHS: Record<PageKey, string> = {
  home: ROUTES.home,
  services: ROUTES.services,
  about: ROUTES.about,
  visit: ROUTES.visit,
  contact: ROUTES.contact,
};

/** Title, description, canonical, Open Graph and Twitter tags for one page, all from copy.ts › SEO. */
export function pageMetadata(key: PageKey): Metadata {
  const { title, description } = SEO[key];
  const path = PATHS[key];
  return {
    title,
    description,
    alternates: { canonical: path },
    // a page-level openGraph replaces the root one, so the share image (app/opengraph-image.tsx) is named here
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_AE", url: path, title, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

export const SITEMAP_PATHS = Object.values(PATHS);
