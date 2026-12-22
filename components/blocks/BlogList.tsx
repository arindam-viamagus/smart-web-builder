import Link from "next/link";
import type { BlogListBlock } from "@/lib/blocks/schemas";
import { Skyline } from "@/components/art/Skyline";
import { Picture } from "@/components/ui/Picture";
import { formatDate, type PostSummary } from "@/lib/blog";
import { Section } from "./Container";

// Every blog post as a card, newest first. The posts are found automatically.
export function BlogList({ intro, posts }: Omit<BlogListBlock, "type"> & { posts: PostSummary[] }) {
  return (
    <Section>
      {intro && <p className="mb-12 max-w-2xl text-lg leading-relaxed text-fg-muted">{intro}</p>}
      <ul className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.href} className="group relative flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-line-sand card-lift">
            <div className="relative aspect-[8/5] overflow-hidden bg-surface-accent-soft">
              {post.cover ? (
                <Picture image={{ ...post.cover, alt: "" }} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
              ) : (
                <Skyline className="absolute inset-x-0 bottom-0 h-1/2 w-full text-accent/40" />
              )}
            </div>
            <div className="flex-1 p-6 sm:p-7">
              {post.published && (
                <time dateTime={post.published} className="text-sm text-fg-subtle">
                  {formatDate(post.published)}
                </time>
              )}
              <h2 className="mt-2 text-2xl leading-snug font-semibold text-fg-heading">
                <Link href={post.href} className="after:absolute after:inset-0">
                  {post.heading}
                </Link>
              </h2>
              <p className="mt-2 leading-relaxed text-fg-muted">{post.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
