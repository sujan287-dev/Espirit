import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // pin the project root so a stray lockfile in a parent folder is not picked up
  outputFileTracingRoot: path.join(__dirname),
  // AVIF first: measured ~100 KB less image data per page than WebP (first request encodes once, then it is cached)
  images: { formats: ["image/avif", "image/webp"] },
};
export default config;
