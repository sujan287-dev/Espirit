import type { MetadataRoute } from "next";
import { ROUTES } from "@/content/copy";
import { SITE_URL } from "@/lib/site-metadata";

const PATHS = [ROUTES.home, ROUTES.services, ROUTES.about, ROUTES.visit, ROUTES.contact];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
