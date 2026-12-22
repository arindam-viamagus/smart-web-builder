import type { FaqBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { Section, SectionHeading } from "./Container";

// Native <details>: works without JavaScript and with the keyboard.
export function Faq({ heading = "Frequently asked questions", intro, items }: Omit<FaqBlock, "type" | "heading"> & { heading?: string }) {
  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="self-start lg:sticky lg:top-32">
          <SectionHeading>{heading}</SectionHeading>
          {intro && <Markdown source={intro} className="mt-6" />}
        </div>
        <div className="border-t border-line-strong">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-line-strong">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-fg-heading hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-accent transition-transform duration-200 group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <Markdown source={item.a} className="max-w-reading pb-7" />
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
