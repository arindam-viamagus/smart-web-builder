import type { ProductCardsBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { SmartLink } from "@/components/ui/SmartLink";
import { Section, SectionHeading } from "./Container";

export function ProductCards({ heading, cards }: Omit<ProductCardsBlock, "type">) {
  return (
    <Section tone="subtle">
      {heading && <SectionHeading align="center">{heading}</SectionHeading>}
      <div className={`grid gap-6 sm:grid-cols-2 ${cards.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} ${heading ? "mt-10" : ""}`}>
        {cards.map((card) => (
          <article key={card.title} className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card card-lift">
            {card.image && (
              <div className="relative aspect-[16/10] overflow-hidden">
                <Picture image={card.image} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
            )}
            <div className="flex flex-1 flex-col p-6">
              <h3 className="border-l-4 border-action pl-3 text-lg font-semibold leading-snug text-fg-heading">{card.title}</h3>
              {card.summary && <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">{card.summary}</p>}
              {card.points.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-sm text-fg">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
              {card.link && (
                <div className="mt-auto pt-6">
                  <SmartLink
                    href={card.link.href}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-action after:absolute after:inset-0 hover:text-action-hover"
                    aria-label={`${card.link.label}: ${card.title}`}
                  >
                    {card.link.label} <span aria-hidden>→</span>
                  </SmartLink>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
