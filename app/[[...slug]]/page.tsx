import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageSkeleton } from "@/components/site/PageSkeleton";
import { getPage } from "@/lib/content/current";
import { getPublishedSlugs, segmentsToSlug, slugToSegments } from "@/lib/content/load";
import { ORG } from "@/lib/seo/config";
import { languageVersions, pageImage, pageJsonLd, pageLanguage, pagePath } from "@/lib/seo/jsonld";

// Every page of the site comes from content/pages/<slug>.json.
export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map((slug) => ({ slug: slugToSegments(slug) }));
}

export async function generateMetadata({ params }: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const { slug } = await params;
  const key = segmentsToSlug(slug);
  const page = await getPage(key);
  if (!page) return {};
  const path = pagePath(key);
  const title = key === "home" ? page.title : `${page.title} – ${ORG.name}`;
  const image = pageImage(page) ?? ORG.image;
  return {
    title: key === "home" ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical: path, languages: languageVersions(page, path) },
    openGraph: {
      type: "website",
      url: path,
      siteName: ORG.name,
      locale: pageLanguage(page).replace("-", "_"),
      title,
      description: page.description,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: page.description, images: [image] },
  };
}

async function PageContent({ params }: { params: PageProps<"/[[...slug]]">["params"] }) {
  const { slug } = await params;
  const key = segmentsToSlug(slug);
  const page = await getPage(key);
  if (!page) notFound();
  return (
    <>
      <JsonLd data={pageJsonLd(page, key)} />
      <BlockRenderer blocks={page.blocks} slug={key} />
    </>
  );
}

export default function Page({ params }: PageProps<"/[[...slug]]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent params={params} />
    </Suspense>
  );
}
