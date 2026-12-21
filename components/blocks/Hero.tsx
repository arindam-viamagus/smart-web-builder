import type { HeroBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Hero({ eyebrow, heading, body, primary, secondary, tone = "light" }: Omit<HeroBlock, "type">) {
  const brand = tone === "brand";
  return (
    <div className={brand ? "bg-brand text-white" : "bg-surface"}>
      <Container className="py-16 sm:py-24">
        <div className="max-w-3xl">
          {eyebrow && (
            <p className={`mb-3 text-sm font-semibold uppercase tracking-wide ${brand ? "text-brand-soft" : "text-accent"}`}>
              {eyebrow}
            </p>
          )}
          <h1 className={`text-3xl font-semibold tracking-tight sm:text-5xl ${brand ? "text-white" : "text-brand-strong"}`}>
            {heading}
          </h1>
          {body && <p className={`mt-5 text-lg leading-relaxed ${brand ? "text-brand-soft" : "text-muted"}`}>{body}</p>}
          {(primary || secondary) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {primary && <ButtonLink {...primary} />}
              {secondary && <ButtonLink {...secondary} variant="secondary" />}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
