import type { FeatureListBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

// Each feature gets a line icon that suits its title; anything else gets the house.
const icons: [RegExp, string][] = [
  [/rate|interest|apr|cost|saving|transparen/i, "M6 18 18 6M8 9.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5ZM16 18a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Z"],
  [/repay|tenure|flexib|schedule|plan/i, "M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5ZM4 10.5h16M8 4v4M16 4v4M9 15l2 2 4-4"],
  [/quick|swift|fast|time|processing|instant/i, "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2"],
  [/transfer|switch|compar/i, "M4 9h14M14.5 5.5 18 9l-3.5 3.5M20 15H6M9.5 11.5 6 15l3.5 3.5"],
  [/top-?up|additional|extra/i, "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 8v8M8 12h8"],
  [/fund|amount|loan|financ|money/i, "M7 5h10M7 9h10M7 5h3.5a4 4 0 0 1 0 8H7l7 7"],
  [/document|paper|hassle|simple|easy|user/i, "M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8ZM14 3.5V8h4.5M9 13h6M9 16.5h4"],
];
const house = "M4 11 12 4.5 20 11M6 9.5V19.5h12V9.5M10 19.5V14h4v5.5";

export function FeatureList({ heading, items }: Omit<FeatureListBlock, "type">) {
  return (
    <Section tone="subtle">
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <ul className={`stagger grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 ${heading ? "mt-12" : ""}`}>
        {items.map((item) => (
          <li key={item.title} className="border-t border-line-sand py-8">
            <span aria-hidden className="grid h-12 w-12 place-items-center rounded-control bg-surface-accent-soft text-accent">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={icons.find(([re]) => re.test(item.title))?.[1] ?? house} />
              </svg>
            </span>
            <h3 className="mt-5 text-xl font-semibold text-fg-heading">{item.title}</h3>
            <p className="mt-2 leading-relaxed text-fg-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
