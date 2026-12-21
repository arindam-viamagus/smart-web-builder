import type { FeatureListBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

export function FeatureList({ heading, items }: Omit<FeatureListBlock, "type">) {
  return (
    <Section tone="subtle">
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <ul className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${heading ? "mt-10" : ""}`}>
        {items.map((item) => (
          <li key={item.title} className="rounded-card border border-line bg-surface p-6 shadow-card">
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-accent text-fg-inverse">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                <path d="M7.6 13.2 4.4 10l-1.1 1.1 4.3 4.3 9.1-9.1-1.1-1.1z" />
              </svg>
            </span>
            <h3 className="mt-4 text-lg font-semibold text-fg-heading">{item.title}</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
