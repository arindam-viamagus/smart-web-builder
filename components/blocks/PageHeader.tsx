import Link from "next/link";
import type { PageHeaderBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { Container } from "./Container";

function Breadcrumb({ current, inverse = false }: { current: string; inverse?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="mt-4 text-sm">
      <ol className={`flex flex-wrap items-center gap-2 ${inverse ? "text-fg-inverse-muted" : "text-fg-muted"}`}>
        <li>
          <Link href="/" className={`font-medium underline underline-offset-4 hover:no-underline ${inverse ? "text-fg-inverse" : "text-link"}`}>
            Home
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className={inverse ? "text-fg-inverse-muted" : "text-fg"}>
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
    // Page banner photos fade to white on their left side, like the home page slides.
    // The photo fills the banner and the heading sits on that white area.
    return (
      <div className="relative overflow-hidden border-b border-line bg-surface">
        <div className="relative aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
          <Picture image={image} sizes="100vw" preload className="object-right" />
          <span aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-surface via-surface/70 to-transparent lg:block lg:w-1/2" />
        </div>
        <Container className="relative">
          <div className="max-w-xl py-8 lg:flex lg:min-h-[26rem] lg:flex-col lg:justify-center lg:py-14">
            <h1 className="text-4xl font-extrabold tracking-tight text-balance text-fg-heading sm:text-5xl sm:leading-[1.1]">{heading}</h1>
            <Breadcrumb current={crumb ?? heading} />
          </div>
        </Container>
      </div>
    );
  }
  return (
    <div className="bg-surface-inverse">
      <Container className="py-14 sm:py-20">
        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-balance text-fg-inverse sm:text-5xl sm:leading-[1.1]">{heading}</h1>
        <Breadcrumb current={crumb ?? heading} inverse />
      </Container>
    </div>
  );
}
