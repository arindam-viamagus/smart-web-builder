import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: {
    // AVIF for browsers that support it, WebP for the rest.
    formats: ["image/avif", "image/webp"],
    // Keep resized images cached for 31 days. A replaced image should get a new file name.
    minimumCacheTTL: 2678400,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
