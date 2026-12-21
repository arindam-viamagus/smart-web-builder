import type { ProseBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { Section, SectionHeading } from "./Container";

// Long documents. Kept to a readable line length.
export function Prose({ heading, markdown, lang = "en" }: Omit<ProseBlock, "type" | "lang"> & { lang?: ProseBlock["lang"] }) {
  return (
    <Section>
      <div className="max-w-reading">
        {heading && (
          <div className="mb-8">
            <SectionHeading>{heading}</SectionHeading>
          </div>
        )}
        <Markdown source={markdown} lang={lang === "en" ? undefined : lang} />
      </div>
    </Section>
  );
}
