import type { HeroBlock } from "@/lib/blocks/schemas";
import { GableFrame } from "@/components/art/GableFrame";
import { Skyline } from "@/components/art/Skyline";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

// Keeps hyphenated words such as "self-employed" on one line.
const keepHyphens = (s: string) =>
  s.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

export function Hero({ eyebrow, heading, body, primary, secondary, tone = "light", image, caption }: Omit<HeroBlock, "type">) {
  const brand = tone === "brand" || !!image;
  return (
    <div className={`relative overflow-hidden ${brand ? "bg-surface-inverse-deep text-fg-inverse" : "bg-surface-subtle"}`}>
      <Skyline now className={`pointer-events-none absolute inset-x-0 bottom-0 aspect-[1200/222] min-h-40 w-full ${brand ? "text-fg-inverse/15" : "text-line-strong"}`} />
      <Container className={`relative ${image ? "grid items-center gap-14 pt-12 pb-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:pt-14 lg:pb-24" : "py-20 sm:py-28"}`}>
        <div className="max-w-3xl">
          {eyebrow && <p className={`mb-4 text-base font-semibold ${brand ? "text-accent-inverse" : "text-accent"}`}>{eyebrow}</p>}
          <h1 className={`text-[2.5rem] leading-[1.06] font-semibold tracking-tight text-balance sm:text-6xl sm:leading-[1.05] 2xl:text-7xl 2xl:leading-[1.02] ${brand ? "text-fg-inverse" : "text-fg-heading"}`}>
            {keepHyphens(heading)}
          </h1>
          {body && <p className={`mt-6 max-w-xl text-lg leading-relaxed sm:text-xl sm:leading-relaxed ${brand ? "text-fg-inverse-muted" : "text-fg-muted"}`}>{body}</p>}
          {(primary || secondary) && (
            <div className="mt-9 flex flex-wrap gap-3">
              {primary && <ButtonLink {...primary} variant={brand ? "highlight" : "primary"} />}
              {secondary && <ButtonLink {...secondary} variant={brand ? "outline" : "secondary"} />}
            </div>
          )}
        </div>
        {image && (
          <div className="relative mx-auto w-full max-w-sm lg:max-w-[28rem]">
            <GableFrame image={image} sizes="(min-width: 1024px) 448px, (min-width: 420px) 384px, 90vw" preload now />
            {caption && (
              <p className="absolute bottom-6 -left-3 rounded-control bg-surface px-5 py-3.5 font-display text-lg font-semibold text-fg-heading shadow-raised sm:-left-8">
                {caption}
              </p>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}
