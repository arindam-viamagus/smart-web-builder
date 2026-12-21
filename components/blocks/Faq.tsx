import type { FaqBlock } from "@/lib/blocks/schemas";
import { Container, SectionHeading } from "./Container";

export function Faq({ heading = "Frequently asked questions", items }: Omit<FaqBlock, "type" | "heading"> & { heading?: string }) {
  return (
    <Container className="py-12">
      <SectionHeading>{heading}</SectionHeading>
      <div className="mt-6 divide-y divide-line rounded-card border border-line bg-surface">
        {items.map((item) => (
          <details key={item.q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
              {item.q}
              <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </Container>
  );
}
