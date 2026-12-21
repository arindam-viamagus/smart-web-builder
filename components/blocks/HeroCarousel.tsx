"use client";

import { useState } from "react";
import type { HeroCarouselBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

// Slides change only when the visitor asks (no autoplay), for calm and accessibility.
export function HeroCarousel({ slides }: Omit<HeroCarouselBlock, "type">) {
  const [index, setIndex] = useState(0);
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  return (
    <div className="relative bg-surface" role="region" aria-roledescription="carousel" aria-label="Highlights">
      {slides.map((slide, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
          hidden={i !== index}
          className="relative"
        >
          <div className="relative aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
            <Picture image={slide.image} sizes="100vw" preload={i === 0} className="object-[85%_center]" />
          </div>
          <Container className="relative">
            <div className="max-w-xl py-10 lg:flex lg:min-h-[34rem] lg:flex-col lg:justify-center lg:py-16">
              {slide.eyebrow && <p className="text-sm font-semibold tracking-wide text-accent">{slide.eyebrow}</p>}
              {i === 0 ? (
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance text-fg-heading sm:text-5xl sm:leading-tight">{slide.heading}</h1>
              ) : (
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance text-fg-heading sm:text-5xl sm:leading-tight">{slide.heading}</h2>
              )}
              {slide.body && <p className="mt-5 text-lg leading-relaxed text-fg-muted">{slide.body}</p>}
              {slide.action && (
                <div className="mt-8">
                  <ButtonLink {...slide.action} />
                </div>
              )}
            </div>
          </Container>
        </div>
      ))}

      {slides.length > 1 && (
        <Container className="relative">
          <div className="flex items-center gap-3 pb-8 lg:absolute lg:bottom-8 lg:pb-0">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-heading hover:bg-action-soft"
            >
              <span aria-hidden>‹</span>
            </button>
            {/* Each dot sits in a 24px tap area, so it is easy to hit on a phone. */}
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === index}
                className="group grid h-6 min-w-6 place-items-center"
              >
                <span
                  aria-hidden
                  className={`block h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-action" : "w-2.5 bg-line-strong group-hover:bg-fg-subtle"}`}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-heading hover:bg-action-soft"
            >
              <span aria-hidden>›</span>
            </button>
          </div>
        </Container>
      )}
    </div>
  );
}
