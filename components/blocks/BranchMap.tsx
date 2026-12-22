import type { BranchMapBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { ButtonLink } from "./ButtonLink";
import { Section, SectionHeading } from "./Container";

// Where the branches are: a map with a soft ring on each one, and the same
// places written out, so nobody has to read the map.
export function BranchMap({ heading, body, action, image, pins, states }: Omit<BranchMapBlock, "type" | "pins"> & Partial<Pick<BranchMapBlock, "pins">>) {
  return (
    <Section tone="deep">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <SectionHeading inverse>{heading}</SectionHeading>
          {body && <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg-inverse-muted">{body}</p>}
          <dl className="stagger mt-9 grid grid-cols-2 gap-x-8 border-b border-fg-inverse/15">
            {states.map((s) => (
              <div key={s.name} className="border-t border-fg-inverse/15 py-4">
                <dt className="text-lg font-semibold text-fg-inverse">{s.name}</dt>
                <dd className="mt-1 text-[0.9375rem] text-accent-inverse">{s.places.join(", ")}</dd>
              </div>
            ))}
          </dl>
          {action && (
            <div className="mt-9">
              <ButtonLink {...action} variant="highlight" />
            </div>
          )}
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[36rem]">
          <Picture image={image} sizes="(min-width: 1024px) 576px, 100vw" fit="contain" />
          {pins && pins.length > 0 && (
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
              {pins.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="2.4" className="pin-ring fill-none stroke-highlight" strokeWidth=".6" style={{ animationDelay: `${i * 260}ms` }} />
              ))}
            </svg>
          )}
        </div>
      </div>
    </Section>
  );
}
