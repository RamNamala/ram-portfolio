import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components: pages are static shells; data uses 'use cache' +
  // cacheLife/cacheTag (our ISR). See CLAUDE.md → "Never-down design".
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
