import type { MediaTextBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { Picture } from "@/components/ui/Picture";
import { Section, SectionHeading } from "./Container";

export function MediaText({ heading, markdown, image, imagePosition = "left", tone = "default" }: Omit<MediaTextBlock, "type" | "imagePosition" | "tone"> & Partial<Pick<MediaTextBlock, "imagePosition" | "tone">>) {
  const brand = tone === "brand";
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div className={`relative aspect-[4/3] overflow-hidden ${brand ? "" : "rounded-frame shadow-raised"} ${imagePosition === "right" ? "md:order-2" : ""}`}>
          <Picture image={image} sizes="(min-width: 1216px) 544px, (min-width: 768px) 50vw, 100vw" fit={brand ? "contain" : "cover"} />
        </div>
        <div>
          {heading && (brand ? (
            <h2 className="text-4xl font-extrabold tracking-tight text-balance text-fg-inverse sm:text-5xl sm:leading-[1.1]">{heading}</h2>
          ) : (
            <SectionHeading>{heading}</SectionHeading>
          ))}
          {markdown && <Markdown source={markdown} className={`${brand ? "" : "media-text"} ${heading ? "mt-8" : ""} ${brand ? "prose-inverse" : ""}`} />}
        </div>
      </div>
    </Section>
  );
}
