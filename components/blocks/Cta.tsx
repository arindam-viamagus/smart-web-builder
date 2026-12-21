import type { CtaBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Cta({ heading, body, action }: Omit<CtaBlock, "type">) {
  return (
    <Container className="py-section-sm">
      <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-frame bg-gradient-to-br from-surface-inverse to-surface-inverse-strong p-8 text-fg-inverse shadow-raised sm:p-12 md:flex-row md:items-center">
        <span aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border-[2.5rem] border-fg-inverse/5" />
        <div className="relative">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{heading}</h2>
          {body && <p className="mt-2 text-fg-inverse-muted">{body}</p>}
        </div>
        <div className="relative shrink-0">
          <ButtonLink {...action} variant="inverse" />
        </div>
      </div>
    </Container>
  );
}
