import type { CtaBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Cta({ heading, body, action }: Omit<CtaBlock, "type">) {
  return (
    <Container className="py-12">
      <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-brand-soft p-8 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-semibold text-brand-strong">{heading}</h2>
          {body && <p className="mt-2 text-muted">{body}</p>}
        </div>
        <ButtonLink {...action} />
      </div>
    </Container>
  );
}
