import type { MediaTextBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { Picture } from "@/components/ui/Picture";
import { Section, SectionHeading } from "./Container";

export function MediaText({ heading, markdown, image, imagePosition = "left", tone = "default" }: Omit<MediaTextBlock, "type" | "imagePosition" | "tone"> & Partial<Pick<MediaTextBlock, "imagePosition" | "tone">>) {
  const brand = tone === "brand";
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div className={`relative aspect-[4/3] overflow-hidden ${brand ? "" : "rounded-card"} ${imagePosition === "right" ? "md:order-2" : ""}`}>
          <Picture image={image} sizes="(min-width: 1216px) 544px, (min-width: 768px) 50vw, 100vw" fit={brand ? "contain" : "cover"} />
        </div>
        <div>
          {heading && (brand ? (
            <h2 className="text-3xl font-semibold tracking-tight text-balance text-fg-inverse sm:text-5xl sm:leading-tight">{heading}</h2>
          ) : (
            <SectionHeading>{heading}</SectionHeading>
          ))}
          {markdown && <Markdown source={markdown} className={`${heading ? "mt-6" : ""} ${brand ? "text-fg-inverse" : ""}`} />}
        </div>
      </div>
    </Section>
  );
}
