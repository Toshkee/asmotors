import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Admin photo uploads: one photo in 4 sizes per request (made small on the phone first)
    serverActions: { bodySizeLimit: "8mb" },
  },
  // The app is one screen now; keep old /inventory links working
  async redirects() {
    return [{ source: "/inventory", destination: "/", permanent: true }];
  },
  images: {
    // Ready-made sizes stored with each photo (lib/image-loader.ts): no paid resizing on any host
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    qualities: [60, 75],
    // Phone-first widths so a phone never downloads a desktop-size photo
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1920],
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

// Lets `next dev` use Cloudflare bindings (database, storage) once we add them
initOpenNextCloudflareForDev();
