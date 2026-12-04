import type { Metadata } from "next";
import { SEO } from "@/content/copy";

export const SITE_URL = "https://espirit-dun.vercel.app";

/** Existing home title, used as the social-image alt. Not new copy. */
export const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: SEO.home.title,
} as const;

type PageSeo = { readonly title: string; readonly description: string };

/**
 * Title and description are the existing SEO strings for that route.
 * Open Graph and Twitter reuse them so link previews match the page.
 */
export function pageMetadata(page: PageSeo, path: string): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Esprit",
      locale: "en_US",
      url: path,
      title: page.title,
      description: page.description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [OG_IMAGE.url],
    },
  };
}
