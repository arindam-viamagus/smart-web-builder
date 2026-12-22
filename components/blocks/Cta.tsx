import type { CtaBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Cta({ heading, body, action }: Omit<CtaBlock, "type">) {
  return (
    <Container className="py-section-sm">
      <div className="relative overflow-hidden rounded-frame bg-surface-accent px-7 py-14 text-fg-inverse sm:px-14 sm:py-20">
        {/* Rooflines, one behind the other. */}
        <svg aria-hidden viewBox="0 0 600 300" preserveAspectRatio="xMaxYMax slice" className="draw pointer-events-none absolute inset-y-0 right-0 h-full w-full text-accent-inverse/25 md:w-2/3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} className="ln" pathLength={1} d={`M${120 + i * 46} 300V${190 + i * 34}L360 ${30 + i * 48}L${600 - i * 46} ${190 + i * 34}V300`} />
          ))}
        </svg>
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-[2.75rem] sm:leading-[1.1]">{heading}</h2>
            {body && <p className="mt-4 max-w-xl text-lg text-fg-inverse-muted">{body}</p>}
          </div>
          <div className="shrink-0">
            <ButtonLink {...action} variant="highlight" />
          </div>
        </div>
      </div>
    </Container>
  );
}
