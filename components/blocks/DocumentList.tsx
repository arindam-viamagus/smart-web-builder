import type { DocumentListBlock } from "@/lib/blocks/schemas";
import { SmartLink } from "@/components/ui/SmartLink";
import { Section, SectionHeading } from "./Container";

const fileType = (href: string) => href.match(/\.(pdf|docx?)$/i)?.[1].toUpperCase();

export function DocumentList({ heading, groups, columns = 1 }: Omit<DocumentListBlock, "type" | "columns"> & { columns?: 1 | 2 | 3 }) {
  const grid = columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : columns === 2 ? "md:grid-cols-2" : "";
  return (
    <Section>
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <div className={`grid gap-x-8 gap-y-10 ${grid} ${heading ? "mt-10" : ""}`}>
        {groups.map((g, gi) => (
          <div key={g.heading ?? gi}>
            {g.heading && <h3 className="mb-4 text-lg font-semibold text-fg-heading">{g.heading}</h3>}
            <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
              {g.items.map((item) => {
                const type = fileType(item.href);
                return (
                  <li key={item.href}>
                    <SmartLink href={item.href} className="flex items-center gap-4 px-5 py-4 text-fg hover:bg-surface-subtle">
                      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-action" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                        <path d="M14 3v5h5M9 13h6M9 17h6" />
                      </svg>
                      <span className="flex-1 font-medium">{item.label}</span>
                      {type && (
                        <span className="rounded bg-surface-brand-soft px-2 py-0.5 text-xs font-semibold text-fg-heading">
                          {type}
                          <span className="sr-only">, opens in a new tab</span>
                        </span>
                      )}
                    </SmartLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
