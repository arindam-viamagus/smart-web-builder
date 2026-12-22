import type { PageHeaderBlock } from "@/lib/blocks/schemas";
import { GableFrame } from "@/components/art/GableFrame";
import { Skyline } from "@/components/art/Skyline";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "./Container";

// Every inner page opens with this: a deep navy band with the neighbourhood
// drawing. With an image, the photo sits beside the heading in a house shape.
export function PageHeader({ heading, crumb, image }: Omit<PageHeaderBlock, "type">) {
  return (
    <div className="relative overflow-hidden bg-surface-inverse-deep text-fg-inverse">
      <Skyline now className="pointer-events-none absolute inset-x-0 bottom-0 aspect-[1200/222] min-h-36 w-full text-fg-inverse/15" />
      <Container className={`relative ${image ? "grid items-center gap-12 pt-10 pb-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:pt-12 lg:pb-20" : "pt-12 pb-24 sm:pt-16 sm:pb-44"}`}>
        <div>
          <Breadcrumb current={crumb ?? heading} />
          <h1 className={`mt-5 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08] ${image ? "xl:text-6xl xl:leading-[1.05]" : ""}`}>{heading}</h1>
        </div>
        {image && (
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <GableFrame image={image} shape="landscape" sizes="(min-width: 1024px) 512px, (min-width: 480px) 448px, 90vw" preload now />
          </div>
        )}
      </Container>
    </div>
  );
}
