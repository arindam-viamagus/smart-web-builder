"use client";

import { useEffect, useState } from "react";
import type { HeroCarouselBlock } from "@/lib/blocks/schemas";
import { Picture } from "@/components/ui/Picture";
import { ButtonLink } from "./ButtonLink";
import { Container } from "./Container";

// Slides move on every 6 seconds. Autoplay stops while the visitor points at or
// tabs into the carousel, when they press pause, and when their device asks for
// reduced motion. Using the arrows or dots restarts the 6-second timer.
const AUTOPLAY_MS = 6000;

export function HeroCarousel({ slides }: Omit<HeroCarouselBlock, "type">) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const canAutoplay = slides.length > 1 && !reducedMotion;
  const running = canAutoplay && playing && !hovered && !focused;

  // Keyed on index, so any change of slide (automatic or by the visitor) restarts the timer.
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, slides.length]);

  return (
    <div
      className="relative overflow-hidden bg-surface"
      role="region"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div aria-live={running ? "off" : "polite"}>
      {slides.map((slide, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
          hidden={i !== index}
          className="relative"
        >
          {/* The banner photos fade to white on their left side. The photo fills the
              whole banner and the text sits on that white area. On phones the photo
              (its right-hand part) shows on top and the text below. */}
          <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
            <Picture image={slide.image} sizes="100vw" preload={i === 0} className="object-right" />
            <span aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-surface via-surface/70 to-transparent lg:block lg:w-1/2" />
          </div>
          <Container className="relative">
            <div className="max-w-xl pt-8 pb-4 lg:flex lg:min-h-[38rem] lg:flex-col lg:justify-center lg:py-20">
              {slide.eyebrow && (
                <p className="inline-block self-start rounded-full bg-surface-brand-soft px-4 py-1.5 text-sm font-medium text-fg-heading">
                  {slide.eyebrow}
                </p>
              )}
              {i === 0 ? (
                <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance text-fg-heading sm:text-5xl sm:leading-[1.1] lg:text-6xl">{slide.heading}</h1>
              ) : (
                <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-balance text-fg-heading sm:text-5xl sm:leading-[1.1] lg:text-6xl">{slide.heading}</h2>
              )}
              {slide.body && <p className="mt-6 text-lg leading-relaxed text-fg-muted">{slide.body}</p>}
              {slide.action && (
                <div className="mt-9">
                  <ButtonLink {...slide.action} />
                </div>
              )}
            </div>
          </Container>
        </div>
      ))}
      </div>

      {slides.length > 1 && (
        <Container className="relative">
          <div className="flex items-center gap-3 pt-4 pb-10 lg:absolute lg:bottom-10 lg:p-0">
            {canAutoplay && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-heading transition-colors hover:bg-action hover:text-action-fg"
              >
                {playing ? (
                  <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                    <rect x="3" y="2" width="3.5" height="12" rx="1" />
                    <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
                  </svg>
                ) : (
                  <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                    <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
                  </svg>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-heading transition-colors hover:bg-action hover:text-action-fg"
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
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-heading transition-colors hover:bg-action hover:text-action-fg"
            >
              <span aria-hidden>›</span>
            </button>
          </div>
        </Container>
      )}
    </div>
  );
}
