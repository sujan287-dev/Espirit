import type { MetadataRoute } from "next";
import { SEO } from "@/content/copy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Esprit",
    short_name: "Esprit",
    description: SEO.home.description,
    start_url: "/",
    display: "standalone",
    background_color: "#160D12",
    theme_color: "#160D12",
    lang: "en",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
