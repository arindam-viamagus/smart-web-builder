import type { RichTextBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

// Groups consecutive "- " lines into one bulleted list.
function toParts(paragraphs: string[]) {
  const parts: ({ kind: "p"; text: string } | { kind: "ul"; items: string[] })[] = [];
  for (const p of paragraphs) {
    if (p.startsWith("- ")) {
      const last = parts.at(-1);
      if (last?.kind === "ul") last.items.push(p.slice(2));
      else parts.push({ kind: "ul", items: [p.slice(2)] });
    } else parts.push({ kind: "p", text: p });
  }
  return parts;
}

export function RichText({ heading, paragraphs }: Omit<RichTextBlock, "type">) {
  return (
    <Section>
      <div className="max-w-reading">
        {heading && <SectionHeading>{heading}</SectionHeading>}
        <div className={`prose-content ${heading ? "mt-6" : ""}`}>
          {toParts(paragraphs).map((part, i) =>
            part.kind === "p" ? (
              <p key={i}>{part.text}</p>
            ) : (
              <ul key={i}>
                {part.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ),
          )}
        </div>
      </div>
    </Section>
  );
}
