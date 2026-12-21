import type { HeroBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

export function Hero({ eyebrow, heading, body, primary, secondary, tone = "light" }: Omit<HeroBlock, "type">) {
  const brand = tone === "brand";
  return (
    <div className={brand ? "bg-surface-inverse text-fg-inverse" : "bg-surface-brand-soft"}>
      <Container className="py-16 sm:py-24">
        <div className="max-w-3xl">
          {eyebrow && (
            <p className={`mb-3 text-sm font-semibold uppercase tracking-wide ${brand ? "text-fg-inverse-muted" : "text-accent"}`}>
              {eyebrow}
            </p>
          )}
          <h1 className={`text-3xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-tight ${brand ? "text-fg-inverse" : "text-fg-heading"}`}>
            {heading}
          </h1>
          {body && <p className={`mt-5 text-lg leading-relaxed ${brand ? "text-fg-inverse-muted" : "text-fg-muted"}`}>{body}</p>}
          {(primary || secondary) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {primary && <ButtonLink {...primary} variant={brand ? "inverse" : "primary"} />}
              {secondary && <ButtonLink {...secondary} variant="secondary" />}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
