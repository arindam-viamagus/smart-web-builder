import type { CtaBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Cta({ heading, body, action }: Omit<CtaBlock, "type">) {
  return (
    <Container className="py-section-sm">
      <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-surface-inverse p-8 text-fg-inverse sm:p-10 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-semibold">{heading}</h2>
          {body && <p className="mt-2 text-fg-inverse-muted">{body}</p>}
        </div>
        <ButtonLink {...action} variant="inverse" />
      </div>
    </Container>
  );
}
