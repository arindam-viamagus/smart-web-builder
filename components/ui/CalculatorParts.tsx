"use client";

import { useId, type ReactNode } from "react";
import { inWords } from "@/lib/finance";

// Building blocks shared by the EMI, prepayment and APR calculators, so all
// three look and behave the same.

export const fieldLabel = "text-sm font-medium text-fg";
export const inputClass =
  "w-full rounded-control border border-line bg-surface px-3 py-2 text-[0.9375rem] text-fg tabular-nums focus:border-action focus:outline-none focus-visible:outline-2 focus-visible:outline-focus";

export function RangeField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
  showWords = false,
  addon,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  showWords?: boolean;
  addon?: ReactNode;
}) {
  const id = useId();
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const fmt = (n: number) => n.toLocaleString("en-IN");
  return (
    <div data-component="RangeField">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor={id} className={fieldLabel}>
          {label}
        </label>
        <div className="flex items-center gap-2">
          {addon}
          <div className="flex w-44 items-center rounded-control border border-line bg-surface focus-within:border-action">
            {prefix && <span className="pl-3 text-sm text-fg-subtle">{prefix}</span>}
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n)) onChange(n);
              }}
              onBlur={() => onChange(clamp(value))}
              className="w-full bg-transparent px-3 py-2 text-right text-[0.9375rem] text-fg tabular-nums focus:outline-none"
            />
            {suffix && <span className="pr-3 text-sm text-fg-subtle">{suffix}</span>}
          </div>
        </div>
      </div>
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={clamp(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-[var(--color-accent)]"
      />
      <div className="mt-1 flex justify-between text-xs text-fg-subtle">
        <span>
          {prefix}
          {fmt(min)}
          {suffix ? ` ${suffix}` : ""}
        </span>
        {showWords && value > 0 && <span className="text-fg-muted">({inWords(value)})</span>}
        <span>
          {prefix}
          {fmt(max)}
          {suffix ? ` ${suffix}` : ""}
        </span>
      </div>
    </div>
  );
}

export function TenureUnit({ unit, onChange }: { unit: "months" | "years"; onChange: (u: "months" | "years") => void }) {
  return (
    <select
      data-component="TenureUnit"
      aria-label="Tenure unit"
      value={unit}
      onChange={(e) => onChange(e.target.value as "months" | "years")}
      className="rounded-control border border-line bg-surface px-2 py-2 text-sm text-fg focus:border-action focus:outline-none"
    >
      <option value="months">Months</option>
      <option value="years">Years</option>
    </select>
  );
}

export function CalculatorShell({
  heading,
  inputs,
  results,
  disclaimer,
  chart,
}: {
  heading: string;
  inputs: ReactNode;
  results: ReactNode;
  disclaimer?: string;
  /** Splits the total into principal and interest in a ring. */
  chart?: { principal: number; interest: number };
}) {
  return (
    <div data-component="CalculatorShell" className="mx-auto max-w-6xl">
      <h2 className="text-center text-3xl font-semibold tracking-tight text-fg-heading sm:text-[2.75rem] sm:leading-[1.1]">{heading}</h2>
      <div className="mt-12 grid overflow-hidden rounded-frame bg-surface ring-1 ring-line-sand lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-9 p-6 sm:p-10">{inputs}</div>
        <div className="bg-surface-inverse-deep p-6 text-fg-inverse sm:p-10" aria-live="polite">
          {chart && <SplitRing {...chart} />}
          {results}
        </div>
      </div>
      {disclaimer && <p className="mt-3 text-center text-sm text-fg-subtle">{disclaimer}</p>}
    </div>
  );
}

function SplitRing({ principal, interest }: { principal: number; interest: number }) {
  const total = principal + interest;
  const share = total > 0 ? principal / total : 1;
  const ring = "fill-none transition-[stroke-dasharray] duration-500";
  return (
    <div className="mb-8 flex items-center gap-7">
      <svg aria-hidden viewBox="0 0 120 120" className="h-32 w-32 shrink-0 -rotate-90">
        <circle cx="60" cy="60" r="48" className="fill-none stroke-highlight" strokeWidth="17" />
        <circle cx="60" cy="60" r="48" pathLength={1} className={`${ring} stroke-accent-inverse`} strokeWidth="17" strokeDasharray={`${share} 1`} />
      </svg>
      <ul className="space-y-3 text-sm text-fg-inverse-muted">
        <li className="flex items-center gap-2.5">
          <span aria-hidden className="h-3 w-3 rounded-sm bg-accent-inverse" />
          Loan amount, {Math.round(share * 100)}%
        </li>
        <li className="flex items-center gap-2.5">
          <span aria-hidden className="h-3 w-3 rounded-sm bg-highlight" />
          Interest, {100 - Math.round(share * 100)}%
        </li>
      </ul>
    </div>
  );
}

export function Result({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return (
    <div data-component="Result" className="border-b border-white/15 py-4 first:pt-0 last:border-0 last:pb-0">
      <p className="text-sm text-fg-inverse-muted">{label}</p>
      <p className={`mt-1 font-semibold tabular-nums ${large ? "font-display text-4xl text-highlight" : "text-xl"}`}>{value}</p>
    </div>
  );
}
