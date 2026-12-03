import type { MetadataRoute } from "next";
import { SEO } from "@/content/copy";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO.home.title,
    short_name: SITE_NAME,
    description: SEO.home.description,
    start_url: "/",
    display: "standalone",
    background_color: "#160D12",
    theme_color: "#160D12",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
