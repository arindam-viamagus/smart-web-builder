// Pictures and videos. Visitors only ever get WebP pictures and WebM videos.
// The one exception is the hidden picture apps show when a page is shared: LinkedIn
// and some others don't read WebP, so each page's photo also has a 1200x630 JPG copy
// in public/images/share/. `npm run media:add` and `npm run media:share` make them all.
// Imports are type-only, so scripts/ can load this file directly.
import type { ImageRef, Page } from "./blocks/schemas.ts";

export const SHARE_SIZE = { width: 1200, height: 630 } as const;

/** Used when a page has no photo of its own. */
export const DEFAULT_SHARE_IMAGE = "/images/share-card.jpg";

/** The photo that stands for a page in sharing previews and structured data. */
export function pagePhoto(page: Page): ImageRef | undefined {
  for (const b of page.blocks) {
    // The home page opener is a tall photo; sharing previews use the wide default image.
    if (b.type === "Hero" && b.image) return undefined;
    if (b.type === "PageHeader" && b.image) return b.image;
    if (b.type === "BlogPost") return b.cover;
    if (b.type === "HeroCarousel") return b.slides[0].image;
    if (b.type === "MediaText") return b.image;
  }
  return undefined;
}

/** /images/blog/new-home.webp is shared as /images/share/blog-new-home.jpg */
export function shareImagePath(src: string): string {
  return `/images/share/${src.replace(/^\/images\//, "").replace(/\.webp$/, "").replaceAll("/", "-")}.jpg`;
}

export function pageShareImage(page: Page): string {
  const photo = pagePhoto(page);
  return photo ? shareImagePath(photo.src) : DEFAULT_SHARE_IMAGE;
}

const NOT_WEB_FORMAT = /\.(png|jpe?g|gif|avif|bmp|tiff?|hei[cf]|mp4|m4v|mov|avi|mkv|ogv)$/i;

/** True for a public file in a format this site doesn't use. */
export function isWrongFormat(publicPath: string): boolean {
  if (publicPath === DEFAULT_SHARE_IMAGE || /^\/images\/share\/[^/]+\.jpg$/.test(publicPath)) return false;
  return NOT_WEB_FORMAT.test(publicPath);
}
