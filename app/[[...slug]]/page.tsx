import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { PageSkeleton } from "@/components/site/PageSkeleton";
import { getPage } from "@/lib/content/current";
import { getPublishedSlugs, segmentsToSlug, slugToSegments } from "@/lib/content/load";

// Every page of the site comes from content/pages/<slug>.json.
export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map((slug) => ({ slug: slugToSegments(slug) }));
}

export async function generateMetadata({ params }: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(segmentsToSlug(slug));
  if (!page) return {};
  return {
    title: segmentsToSlug(slug) === "home" ? { absolute: page.title } : page.title,
    description: page.description,
  };
}

async function PageContent({ params }: { params: PageProps<"/[[...slug]]">["params"] }) {
  const { slug } = await params;
  const key = segmentsToSlug(slug);
  const page = await getPage(key);
  if (!page) notFound();
  return <BlockRenderer blocks={page.blocks} slug={key} />;
}

export default function Page({ params }: PageProps<"/[[...slug]]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent params={params} />
    </Suspense>
  );
}
