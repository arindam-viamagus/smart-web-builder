"use client";

import { useId, useMemo, useState } from "react";
import type { BranchLocatorBlock } from "@/lib/blocks/schemas";
import { fieldLabel, inputClass } from "@/components/ui/CalculatorParts";
import { Section, SectionHeading } from "./Container";

// Lists branches by state with directions in Google Maps. No map script is
// loaded on the page, which keeps it fast.
export function BranchLocator({ heading, branches }: Omit<BranchLocatorBlock, "type">) {
  const id = useId();
  const states = useMemo(() => [...new Set(branches.map((b) => b.state))].sort(), [branches]);
  const [state, setState] = useState("");
  const shown = state ? branches.filter((b) => b.state === state) : branches;

  return (
    <Section tone="subtle">
      <SectionHeading>{heading}</SectionHeading>
      <div className="mt-8 max-w-xs">
        <label htmlFor={id} className={fieldLabel}>
          Select State
        </label>
        <select id={id} value={state} onChange={(e) => setState(e.target.value)} className={`mt-2 ${inputClass}`}>
          <option value="">All states</option>
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {shown.map((b) => (
          <li key={`${b.state}-${b.name}`} className="flex flex-col rounded-card border border-line bg-surface p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">{b.state}</p>
            <h3 className="mt-1 text-lg font-semibold text-fg-heading">{b.name}</h3>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">{b.address}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto pt-4 text-sm font-semibold text-action underline-offset-4 hover:underline"
            >
              Open in Google Maps <span aria-hidden>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
