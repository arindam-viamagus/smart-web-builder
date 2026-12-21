import type { PeopleGridBlock } from "@/lib/blocks/schemas";
import { Markdown } from "@/components/ui/Markdown";
import { PersonCard } from "@/components/ui/PersonCard";
import { Picture } from "@/components/ui/Picture";
import { Section, SectionHeading } from "./Container";

export function PeopleGrid({ heading, people }: Omit<PeopleGridBlock, "type">) {
  return (
    <Section tone="subtle">
      {heading && <SectionHeading align="center">{heading}</SectionHeading>}
      <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-4 ${heading ? "mt-10" : ""}`}>
        {people.map((p) => (
          <li key={p.name}>
            <PersonCard
              name={p.name}
              role={p.role}
              photo={p.image ? <Picture image={{ ...p.image, alt: "" }} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-top" /> : undefined}
              bio={p.bio ? <Markdown source={p.bio} /> : undefined}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
