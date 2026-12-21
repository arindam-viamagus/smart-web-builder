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
    return (
      <div className="bg-surface-inverse">
        <Container>
          <div className="grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-14">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-balance text-fg-inverse sm:text-5xl sm:leading-[1.1]">{heading}</h1>
              <Breadcrumb current={crumb ?? heading} inverse />
            </div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-frame shadow-raised">
              <Picture image={image} sizes="(min-width: 1024px) 600px, 100vw" preload className="object-[90%_center]" />
            </div>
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
