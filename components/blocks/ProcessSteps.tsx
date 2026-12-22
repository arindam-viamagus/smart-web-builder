import type { ProcessStepsBlock } from "@/lib/blocks/schemas";
import { Section, SectionHeading } from "./Container";

export function ProcessSteps({ heading, steps }: Omit<ProcessStepsBlock, "type">) {
  // Without a section heading above them, the steps sit directly under the page title.
  const Title = heading ? "h3" : "h2";
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        {heading && <SectionHeading align="center">{heading}</SectionHeading>}
        <ol className={`relative ${heading ? "mt-10" : ""}`}>
          {steps.map((step, i) => (
            <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden className="absolute top-12 bottom-0 left-6 w-px bg-line-strong" />}
              <span aria-hidden className="relative grid h-12 w-12 shrink-0 place-items-center rounded-control bg-surface-inverse text-lg font-semibold text-fg-inverse">
                {step.marker ?? i + 1}
              </span>
              <div className="flex-1">
              <div className="rounded-card border border-line bg-surface p-6">
                <Title className="text-lg font-semibold text-fg-heading">{step.title}</Title>
                {step.details.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[0.9375rem] text-fg-muted">
                    {step.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
              {step.note && <p className="mt-3 text-sm font-semibold text-fg-heading">{step.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
