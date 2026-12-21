import type { RichTextBlock } from "@/lib/blocks/schemas";
import { Container, SectionHeading } from "./Container";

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
    <Container className="py-12">
      <div className="max-w-3xl">
        {heading && <SectionHeading>{heading}</SectionHeading>}
        <div className="mt-4 space-y-4 text-base leading-relaxed text-ink">
          {toParts(paragraphs).map((part, i) =>
            part.kind === "p" ? (
              <p key={i}>{part.text}</p>
            ) : (
              <ul key={i} className="list-disc space-y-1 pl-6">
                {part.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ),
          )}
        </div>
      </div>
    </Container>
  );
}
