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
  // The draft preview reads content on every request, so Next.js would send the title
  // and description after the page has started. Wait for them there, so checks such as
  // Lighthouse find them in <head>. The live site is prebuilt and doesn't need this.
  ...(process.env.DRAFT_MODE === "1" && { htmlLimitedBots: /.*/ }),
  // Removed pages keep their old address working.
  async redirects() {
    return [{ source: "/management-team", destination: "/our-team", permanent: true }];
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
