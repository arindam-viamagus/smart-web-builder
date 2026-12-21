import type { ContactDetailsBlock } from "@/lib/blocks/schemas";
import { Container, SectionHeading } from "./Container";

export function ContactDetails({ heading = "Contact us", items }: Omit<ContactDetailsBlock, "type" | "heading"> & { heading?: string }) {
  return (
    <Container className="py-12">
      <SectionHeading>{heading}</SectionHeading>
      <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-card border border-line bg-surface p-5">
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="mt-1 font-medium text-ink">
              {item.href ? (
                <a href={item.href} className="text-brand underline-offset-4 hover:underline">
                  {item.value}
                </a>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}
