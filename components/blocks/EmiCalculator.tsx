"use client";

import { useId, useState } from "react";
import type { EmiCalculatorBlock } from "@/lib/blocks/schemas";
import { Container, SectionHeading } from "./Container";

export function emi(principal: number, annualRate: number, years: number) {
  const r = annualRate / 12 / 100;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function EmiCalculator({
  heading = "Estimate your monthly EMI",
  defaultAmount = 2500000,
  defaultRate = 9,
  defaultYears = 20,
  disclaimer,
}: Partial<Omit<EmiCalculatorBlock, "type">>) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [years, setYears] = useState(defaultYears);
  const id = useId();
  const monthly = emi(amount, rate, years);
  const total = monthly * years * 12;

  const field = (label: string, value: number, set: (n: number) => void, min: number, max: number, step: number, fmt: string) => (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={`${id}-${label}`} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="text-sm font-semibold text-brand-strong">{fmt}</span>
      </div>
      <input
        id={`${id}-${label}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--color-brand)]"
      />
    </div>
  );

  return (
    <Container className="py-12">
      <SectionHeading>{heading}</SectionHeading>
      <div className="mt-6 grid gap-6 rounded-card border border-line bg-surface p-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          {field("Loan amount", amount, setAmount, 100000, 20000000, 50000, inr.format(amount))}
          {field("Interest rate (% a year)", rate, setRate, 5, 20, 0.05, `${rate.toFixed(2)}%`)}
          {field("Tenure (years)", years, setYears, 1, 30, 1, `${years} years`)}
        </div>
        <div className="flex min-w-56 flex-col justify-center rounded-card bg-brand-soft p-6" aria-live="polite">
          <p className="text-sm text-muted">Monthly EMI</p>
          <p className="text-3xl font-semibold text-brand-strong">{inr.format(Math.round(monthly))}</p>
          <p className="mt-4 text-sm text-muted">Total payable</p>
          <p className="text-lg font-semibold text-ink">{inr.format(Math.round(total))}</p>
        </div>
      </div>
      {disclaimer && <p className="mt-3 text-xs leading-relaxed text-muted">{disclaimer}</p>}
    </Container>
  );
}
