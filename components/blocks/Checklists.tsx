import type { ChecklistsBlock } from "@/lib/blocks/schemas";
import { Section } from "./Container";

const panels = ["bg-surface-accent-soft", "bg-surface-sand", "bg-surface-brand-soft"];

export function Checklists({ groups }: Omit<ChecklistsBlock, "type">) {
  return (
    <Section>
      <div className={`stagger grid gap-6 ${groups.length > 1 ? "md:grid-cols-2" : ""} ${groups.length > 2 ? "lg:grid-cols-3" : ""}`}>
        {groups.map((g, i) => (
          <div key={g.heading} className={`rounded-card p-7 sm:p-10 ${panels[i % panels.length]}`}>
            <h2 className="text-2xl font-semibold tracking-tight text-fg-heading sm:text-3xl">{g.heading}</h2>
            <ul className="mt-7 space-y-4">
              {g.items.map((item) => (
                <li key={item} className="flex gap-3.5 text-fg">
                  <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5 10 17.5 19.5 7" />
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
