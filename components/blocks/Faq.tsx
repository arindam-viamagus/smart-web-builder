import type { FaqBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { Section, SectionHeading } from "./Container";

// Native <details>: works without JavaScript and with the keyboard.
export function Faq({ heading = "Frequently asked questions", intro, items }: Omit<FaqBlock, "type" | "heading"> & { heading?: string }) {
  return (
    <Section>
      <div className="max-w-reading">
        <SectionHeading>{heading}</SectionHeading>
        {intro && <Markdown source={intro} className="mt-6" />}
        <div className="mt-8 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-fg-heading hover:bg-surface-subtle [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-brand-soft text-lg leading-none text-action transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <Markdown source={item.a} className="px-5 pb-5 text-[0.9375rem]" />
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
