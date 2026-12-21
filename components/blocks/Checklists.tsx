import type { ChecklistsBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

export function Checklists({ groups }: Omit<ChecklistsBlock, "type">) {
  return (
    <Section>
      <div className={`grid gap-10 ${groups.length > 1 ? "md:grid-cols-2" : ""} ${groups.length > 2 ? "lg:grid-cols-3" : ""}`}>
        {groups.map((g) => (
          <div key={g.heading}>
            <SectionHeading>{g.heading}</SectionHeading>
            <ul className="mt-6 space-y-3">
              {g.items.map((item) => (
                <li key={item} className="flex gap-3 text-fg">
                  <svg aria-hidden viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0 text-accent" fill="currentColor">
                    <path d="M7.6 13.2 4.4 10l-1.1 1.1 4.3 4.3 9.1-9.1-1.1-1.1z" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
