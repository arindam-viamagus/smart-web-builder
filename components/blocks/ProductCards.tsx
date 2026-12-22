import type { ProductCardsBlock } from "@/lib/blocks/schemas";
import { LoanScene } from "@/components/art/LoanScene";
import { Picture } from "@/components/ui/Picture";
import { SmartLink } from "@/components/ui/SmartLink";
import { Section, SectionHeading } from "./Container";

type Card = ProductCardsBlock["cards"][number];

const Arrow = () => (
  <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-surface-inverse text-fg-inverse transition-colors group-hover:bg-highlight group-hover:text-highlight-fg">
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  </span>
);

function Art({ card, sizes, tint }: { card: Card; sizes: string; tint: string }) {
  if (card.image) return <Picture image={card.image} sizes={sizes} className="transition-transform duration-700 group-hover:scale-[1.04]" />;
  if (!card.illustration) return null;
  return (
    <div className={`absolute inset-0 px-6 pt-6 ${tint}`}>
      <LoanScene name={card.illustration} className="h-full w-full" />
    </div>
  );
}

export function ProductCards({ heading, intro, layout = "grid", cards }: Omit<ProductCardsBlock, "type" | "layout"> & Partial<Pick<ProductCardsBlock, "layout">>) {
  const mosaic = layout === "mosaic";
  const columns = mosaic ? "lg:grid-cols-12" : cards.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <Section>
      {heading && <SectionHeading>{heading}</SectionHeading>}
      {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fg-muted">{intro}</p>}
      <div className={`stagger grid gap-6 sm:grid-cols-2 ${columns} ${heading ? "mt-12" : ""}`}>
        {cards.map((card, i) => {
          // Wide, narrow / narrow, wide.
          const wide = mosaic && (i % 4 === 0 || i % 4 === 3);
          const span = mosaic ? (wide ? "lg:col-span-7" : "lg:col-span-5") : "";
          const tint = i % 2 ? "bg-surface-sand" : "bg-surface-accent-soft";
          return (
            <article key={card.title} className={`group relative flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-line-sand card-lift ${span}`}>
              {(card.image || card.illustration) && (
                <div className={`relative overflow-hidden ${mosaic ? "aspect-[8/5] lg:aspect-auto lg:h-72" : "aspect-[8/5]"}`}>
                  <Art card={card} tint={tint} sizes={wide ? "(min-width: 1024px) 660px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} />
                </div>
              )}
              <div className="flex flex-1 items-end justify-between gap-6 p-6 sm:p-7">
                <div className="self-start">
                  <h3 className="text-2xl leading-snug font-semibold text-fg-heading">
                    {card.link ? (
                      <SmartLink href={card.link.href} className="after:absolute after:inset-0">
                        {card.title}
                      </SmartLink>
                    ) : (
                      card.title
                    )}
                  </h3>
                  {card.summary && <p className="mt-2 max-w-md leading-relaxed text-fg-muted">{card.summary}</p>}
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
                </div>
                {card.link && <Arrow />}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
