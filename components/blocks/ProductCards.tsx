import type { ProductCardsBlock } from "@/lib/blocks/schemas";
import { ButtonLink } from "./ButtonLink";
import { Container, SectionHeading } from "./Container";

export function ProductCards({ heading, cards }: Omit<ProductCardsBlock, "type">) {
  return (
    <Container className="py-12">
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="flex flex-col rounded-card border border-line bg-surface p-6">
            <h3 className="text-lg font-semibold text-brand-strong">{card.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{card.summary}</p>
            {card.points.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm text-ink">
                {card.points.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {pt}
                  </li>
                ))}
              </ul>
            )}
            {card.link && (
              <div className="mt-auto pt-5">
                <ButtonLink {...card.link} variant="secondary" />
              </div>
            )}
          </article>
        ))}
      </div>
    </Container>
  );
}
