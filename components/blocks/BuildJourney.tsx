"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildJourneyBlock } from "@/lib/blocks/schemas";
import { HouseStages } from "@/components/art/HouseStages";
import { Section, SectionHeading } from "./Container";

// Steps on one side, a home on the other. As each step reaches the middle of the
// screen the home goes up by one stage. On phones, and without JavaScript, the
// finished home is simply shown above the steps.
export function BuildJourney({ heading, intro, steps }: Omit<BuildJourneyBlock, "type">) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(steps.length);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    if (!items.length || !window.matchMedia("(min-width: 1024px)").matches) return;
    let first = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(items.indexOf(hit.target) + 1);
        // Not reached yet when the page opens: start from the empty plot.
        else if (first && entries[0].boundingClientRect.top > window.innerHeight / 2) setActive(1);
        first = false;
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // Three steps skip straight from the foundation to the finished home.
  const stage = active >= steps.length ? 4 : active;

  return (
    <Section tone="subtle">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="self-start lg:sticky lg:top-32">
          <SectionHeading>{heading}</SectionHeading>
          {intro && <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg-muted">{intro}</p>}
          <div className="mt-8 max-w-md rounded-card bg-surface-accent-soft p-6 sm:p-8 lg:max-w-lg">
            <HouseStages stage={stage} />
          </div>
        </div>
        <ol ref={list} className="lg:pt-[10vh]">
          {steps.map((step, i) => (
            <li
              key={step.title}
              data-active={i + 1 === active}
              className="group flex gap-5 border-t border-line-sand py-8 last:border-b sm:gap-7 lg:min-h-[17rem] lg:items-center lg:py-10"
            >
              <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-control bg-surface text-lg font-bold text-accent ring-1 ring-line-sand transition-colors duration-300 lg:group-data-[active=true]:bg-surface-inverse lg:group-data-[active=true]:text-fg-inverse">
                {i + 1}
              </span>
              <div>
                <h3 className="text-2xl font-semibold text-fg-heading">{step.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-fg-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
