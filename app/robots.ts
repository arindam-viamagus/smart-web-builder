import type { MetadataRoute } from "next";
import { isDraftMode } from "@/lib/content/current";
import { AI_CRAWLERS, SITE_URL } from "@/lib/seo/config";

// Search engines and AI assistants may read the whole live site.
// The draft preview is closed to all of them.
export default function robots(): MetadataRoute.Robots {
  if (isDraftMode()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/draft-login"] },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: ["/api/", "/draft-login"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
