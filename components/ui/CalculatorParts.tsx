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
    <div>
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
        className="mt-3 w-full accent-[var(--color-action)]"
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
}: {
  heading: string;
  inputs: ReactNode;
  results: ReactNode;
  disclaimer?: string;
}) {
  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="text-center text-2xl font-semibold text-fg-heading sm:text-3xl">{heading}</h2>
      <div className="mt-8 grid overflow-hidden rounded-card border border-line bg-surface shadow-card lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-7 p-6 sm:p-8">{inputs}</div>
        <div className="bg-surface-inverse p-6 text-fg-inverse sm:p-8" aria-live="polite">
          {results}
        </div>
      </div>
      {disclaimer && <p className="mt-3 text-center text-sm text-fg-subtle">{disclaimer}</p>}
    </div>
  );
}

export function Result({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return (
    <div className="border-b border-white/15 py-4 first:pt-0 last:border-0 last:pb-0">
      <p className="text-sm text-fg-inverse-muted">{label}</p>
      <p className={`mt-1 font-semibold tabular-nums ${large ? "text-3xl" : "text-xl"}`}>{value}</p>
    </div>
  );
}
