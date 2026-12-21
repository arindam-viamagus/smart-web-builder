import Link from "next/link";
import type { PageHeaderBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { Container } from "./Container";

function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mt-4 text-sm">
      <ol className="flex flex-wrap items-center gap-2 text-fg-muted">
        <li>
          <Link href="/" className="font-medium text-action underline-offset-4 hover:underline">
            Home
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className="text-fg">
          {current}
        </li>
      </ol>
    </nav>
  );
}

// Every inner page opens with this. With an image it is a photo banner; without,
// a calm tinted band.
export function PageHeader({ heading, crumb, image }: Omit<PageHeaderBlock, "type">) {
  if (image) {
    return (
      <div className="relative bg-surface">
        <div className="relative aspect-[16/7] md:absolute md:inset-0 md:aspect-auto">
          <Picture image={image} sizes="100vw" priority className="object-[90%_center]" />
        </div>
        <Container className="relative">
          <div className="max-w-xl py-8 md:flex md:min-h-[22rem] md:flex-col md:justify-center md:py-12">
            <h1 className="text-3xl font-bold tracking-tight text-balance text-fg-heading sm:text-4xl">{heading}</h1>
            <Breadcrumb current={crumb ?? heading} />
          </div>
        </Container>
      </div>
    );
  }
  return (
    <div className="border-b border-line bg-surface-brand-soft">
      <Container className="py-10 sm:py-14">
        <h1 className="max-w-4xl text-3xl font-bold tracking-tight text-balance text-fg-heading sm:text-4xl">{heading}</h1>
        <Breadcrumb current={crumb ?? heading} />
      </Container>
    </div>
  );
}
