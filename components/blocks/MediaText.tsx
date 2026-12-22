import type { MediaTextBlock } from "@/lib/blocks/schemas";
import { GableFrame } from "@/components/art/GableFrame";
import { Markdown } from "@/components/ui/Markdown";
import { Picture } from "@/components/ui/Picture";
import { Section, SectionHeading } from "./Container";

export function MediaText({ heading, markdown, image, imagePosition = "left", tone = "default" }: Omit<MediaTextBlock, "type" | "imagePosition" | "tone"> & Partial<Pick<MediaTextBlock, "imagePosition" | "tone">>) {
  const brand = tone === "brand";
  return (
    <Section tone={tone}>
      <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
        <div className={imagePosition === "right" ? "md:order-2" : ""}>
          {brand ? (
            <div className="relative aspect-[4/3]">
              <Picture image={image} sizes="(min-width: 1216px) 544px, (min-width: 768px) 50vw, 100vw" fit="contain" />
            </div>
          ) : (
            <GableFrame image={image} shape="landscape" sizes="(min-width: 1216px) 544px, (min-width: 768px) 50vw, 100vw" />
          )}
        </div>
        <div>
          {heading && <SectionHeading inverse={brand}>{heading}</SectionHeading>}
          {markdown && <Markdown source={markdown} className={`${brand ? "" : "media-text"} ${heading ? "mt-8" : ""} ${brand ? "prose-inverse" : ""}`} />}
        </div>
      </div>
    </Section>
  );
}
