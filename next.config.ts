import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The app is one screen now; keep old /inventory links working
  async redirects() {
    return [{ source: "/inventory", destination: "/", permanent: true }];
  },
  images: {
    // AVIF first (smallest), WebP fallback
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    // Phone-first widths so a phone never downloads a desktop-size photo
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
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
