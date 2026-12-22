import type { MetadataRoute } from "next";
import { getPublishedPage, getPublishedSlugs } from "@/lib/content/load";
import { absoluteUrl, SITEMAP_PRIORITY } from "@/lib/seo/config";
import { pagePath } from "@/lib/seo/jsonld";

// Every page of the site, for search engines. New pages appear here automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getPublishedSlugs();
  const pages = await Promise.all(slugs.map(async (slug) => ({ slug, page: await getPublishedPage(slug) })));
  return pages
    .map(({ slug, page }) => ({
      url: absoluteUrl(pagePath(slug)),
      lastModified: page?.updated ?? page?.published, // blog posts carry dates
      changeFrequency: slug === "home" || SITEMAP_PRIORITY[slug] >= 0.8 ? ("weekly" as const) : ("monthly" as const),
      priority: SITEMAP_PRIORITY[slug] ?? 0.5,
    }))
    .sort((a, b) => b.priority - a.priority);
}
