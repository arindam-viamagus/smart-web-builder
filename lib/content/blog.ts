// Every blog post, newest first, for the Blog page.
import "server-only";
import { connection } from "next/server";
import { isBlogPost, postBlock, type PostSummary } from "@/lib/blog";
import { getPage } from "./current";
import { getDraftBlogSlugs, isDraftMode } from "./github";
import { getPublishedSlugs } from "./load";

export async function getPosts(): Promise<PostSummary[]> {
  if (isDraftMode()) await connection(); // never cache the draft preview
  const slugs = isDraftMode() ? await getDraftBlogSlugs() : (await getPublishedSlugs()).filter(isBlogPost);
  const posts = await Promise.all(
    slugs.map(async (slug): Promise<PostSummary | null> => {
      const page = await getPage(slug);
      const post = page && postBlock(page);
      return post ? { href: `/${slug}`, heading: post.heading, cover: post.cover, description: page.description, published: page.published } : null;
    }),
  );
  return posts.filter((p) => p !== null).sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
}
