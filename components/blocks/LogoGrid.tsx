import type { LogoGridBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { Section, SectionHeading } from "./Container";

export function LogoGrid({ heading, logos }: Omit<LogoGridBlock, "type">) {
  return (
    <Section>
      {heading && <SectionHeading align="center">{heading}</SectionHeading>}
      <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${heading ? "mt-10" : ""}`}>
        {logos.map((logo) => (
          <li key={logo.src} className="rounded-card border border-line bg-surface p-8 shadow-card">
            <div className="relative h-24">
              <Picture image={logo} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" fit="contain" />
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
