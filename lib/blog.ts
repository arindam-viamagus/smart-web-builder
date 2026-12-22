// Blog posts live in content/pages/blog/<slug>.json and are listed on /blog.
// Imports are type-only, so scripts/ can load this file directly.
import type { BlogPostBlock, Page } from "./blocks/schemas.ts";

export const BLOG = "blog";
export const isBlogPost = (slug: string) => slug.startsWith(`${BLOG}/`);

export type PostSummary = Pick<Page, "description" | "published"> & Pick<BlogPostBlock, "heading" | "cover"> & { href: string };

export function postBlock(page: Page): BlogPostBlock | undefined {
  return page.blocks.find((b) => b.type === "BlogPost");
}

export function wordCount(post: Pick<BlogPostBlock, "intro" | "keyPoints" | "sections">): number {
  const text = [post.intro, ...post.keyPoints, ...post.sections.flatMap((s) => [s.heading, s.markdown])].join(" ");
  return text.replace(/\]\([^)]*\)/g, " ").match(/[\p{L}\p{M}\p{N}₹%.,'’-]*[\p{L}\p{N}][\p{L}\p{M}\p{N}₹%.,'’-]*/gu)?.length ?? 0;
}

/** At 200 words a minute, never less than one. */
export const readingMinutes = (post: Parameters<typeof wordCount>[0]) => Math.max(1, Math.round(wordCount(post) / 200));

/** Anchor names for the contents list; numbered so two alike never clash. */
export const sectionId = (heading: string, i: number) =>
  `${i + 1}-${heading.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
