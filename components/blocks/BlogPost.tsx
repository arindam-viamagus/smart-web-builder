import type { BlogPostBlock } from "@/lib/blocks/schemas";
import { Skyline } from "@/components/art/Skyline";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Markdown } from "@/components/ui/Markdown";
import { Picture } from "@/components/ui/Picture";
import { SmartLink } from "@/components/ui/SmartLink";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { formatDate, readingMinutes, sectionId } from "@/lib/blog";
import { ORG } from "@/lib/seo/config";
import { Container } from "./Container";

type Props = Omit<BlogPostBlock, "type" | "sources"> & Partial<Pick<BlogPostBlock, "sources">> & { published?: string; updated?: string };

const h2 = "text-2xl leading-snug font-semibold tracking-tight text-balance text-fg-heading sm:text-3xl";

function SectionMedia({ image, imageFit, video, caption }: BlogPostBlock["sections"][number]) {
  if (!image && !video) return null;
  return (
    <figure className="mt-8">
      <div className={`relative aspect-video overflow-hidden rounded-card ${video ? "bg-surface-inverse-deep" : "bg-surface-subtle"}`}>
        {video ? (
          <VideoPlayer video={video} className="h-full w-full" />
        ) : (
          <Picture image={image!} fit={imageFit} sizes="(min-width: 1024px) 832px, 100vw" />
        )}
      </div>
      {caption && <figcaption className="mt-3 text-sm text-fg-subtle">{caption}</figcaption>}
    </figure>
  );
}

// The whole of one blog post: title band, cover photo, key points, contents list,
// sections and sources. Every post uses it, so they all look and behave alike.
export function BlogPost({ heading, intro, author = ORG.name, cover, keyPoints, sections, sources = [], published, updated }: Props) {
  return (
    <article>
      <header className="relative overflow-hidden bg-surface-inverse-deep text-fg-inverse">
        {!cover && <Skyline now className="pointer-events-none absolute inset-x-0 bottom-0 aspect-[1200/222] min-h-36 w-full text-fg-inverse/15" />}
        <Container className={`relative pt-12 sm:pt-16 ${cover ? "pb-32 sm:pb-52" : "pb-24 sm:pb-44"}`}>
          <Breadcrumb current={heading} trail={[{ label: "Blog", href: "/blog" }]} />
          <h1 className="mt-5 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">{heading}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-fg-inverse-muted">{intro}</p>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-inverse-muted">
            <span>By {author}</span>
            {published && <time dateTime={published}>{formatDate(published)}</time>}
            {updated && updated !== published && (
              <span>
                Updated <time dateTime={updated}>{formatDate(updated)}</time>
              </span>
            )}
            <span>{readingMinutes({ intro, keyPoints, sections })} min read</span>
          </p>
        </Container>
      </header>

      {cover && (
        <Container className="relative -mt-24 sm:-mt-40">
          <div className="relative aspect-video overflow-hidden rounded-frame bg-surface-inverse lg:aspect-[2/1]">
            <Picture image={cover} sizes="(min-width: 1216px) 1152px, 100vw" preload />
          </div>
        </Container>
      )}

      <Container className={`pb-section ${cover ? "pt-12 sm:pt-16" : "pt-section"}`}>
        <section aria-labelledby="key-points" className="grid gap-5 rounded-card bg-surface-accent-soft p-6 sm:p-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          <h2 id="key-points" className={h2}>
            Key points
          </h2>
          <ul className="max-w-reading space-y-3">
            {keyPoints.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:px-10">
          <nav aria-labelledby="on-this-page" className="self-start lg:sticky lg:top-32 lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto">
            <h2 id="on-this-page" className="font-semibold text-fg-heading">
              On this page
            </h2>
            <ol className="mt-3 border-l border-line-strong">
              {sections.map((s, i) => (
                <li key={s.heading}>
                  <a href={`#${sectionId(s.heading, i)}`} className="block py-1.5 pl-4 text-sm leading-snug text-fg-muted underline-offset-4 hover:text-link-hover hover:underline">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-reading space-y-14">
            {sections.map((s, i) => (
              <section key={s.heading} aria-labelledby={sectionId(s.heading, i)}>
                <h2 id={sectionId(s.heading, i)} className={h2}>
                  {s.heading}
                </h2>
                <Markdown source={s.markdown} className="mt-5" />
                <SectionMedia {...s} />
              </section>
            ))}
            {sources.length > 0 && (
              <section aria-labelledby="sources" className="border-t border-line pt-8">
                <h2 id="sources" className="text-lg font-semibold text-fg-heading">
                  Sources
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {sources.map((l) => (
                    <li key={l.href}>
                      <SmartLink href={l.href} className="text-link underline underline-offset-4 hover:text-link-hover">
                        {l.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>
    </article>
  );
}
