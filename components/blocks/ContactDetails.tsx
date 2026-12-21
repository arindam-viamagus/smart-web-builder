import type { ContactDetailsBlock } from "@/lib/blocks/schemas";
import { SmartLink } from "@/components/ui/SmartLink";
import { Section, SectionHeading } from "./Container";

const lines = (s: string) => s.split("\n").flatMap((line, i) => (i ? [<br key={i} />, line] : [line]));

export function ContactDetails({ heading = "Contact us", items }: Omit<ContactDetailsBlock, "type" | "heading"> & { heading?: string }) {
  return (
    <Section tone="subtle">
      <SectionHeading>{heading}</SectionHeading>
      <dl className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-card border border-line bg-surface p-6 shadow-card">
            <dt className="text-lg font-semibold text-fg-heading">{item.label}</dt>
            <dd className="mt-3 leading-relaxed text-fg">
              {item.href ? (
                <SmartLink href={item.href} className="text-action underline underline-offset-4 hover:text-action-hover">
                  {lines(item.value)}
                </SmartLink>
              ) : (
                lines(item.value)
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
