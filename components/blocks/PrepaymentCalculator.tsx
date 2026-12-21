"use client";

import { useId, useState } from "react";
import type { PrepaymentCalculatorBlock } from "@/lib/blocks/schemas";
import { dueDatesCrossed, emi, inr, monthsToRepay, outstanding } from "@/lib/finance";
import { CalculatorShell, RangeField, Result, TenureUnit, fieldLabel, inputClass } from "@/components/ui/CalculatorParts";
import { Section } from "./Container";

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function PrepaymentCalculator({
  heading = "Loan Calculator",
  disclaimer,
}: Partial<Omit<PrepaymentCalculatorBlock, "type">>) {
  const id = useId();
  const [amount, setAmount] = useState(500000);
  const [unit, setUnit] = useState<"months" | "years">("years");
  const [tenure, setTenure] = useState(10);
  const [rate, setRate] = useState(12);
  const [disbursed, setDisbursed] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return iso(d);
  });
  const [dueDay, setDueDay] = useState(10);
  const [prepayOn, setPrepayOn] = useState(() => iso(new Date()));
  const [prepay, setPrepay] = useState(100000);
  const [option, setOption] = useState<"reduce-emi" | "reduce-tenure">("reduce-emi");

  const months = unit === "years" ? tenure * 12 : tenure;
  const monthly = emi(amount, rate, months);
  const paid = Math.min(months - 1, dueDatesCrossed(new Date(disbursed), new Date(prepayOn), dueDay));
  const balance = outstanding(amount, rate, months, paid);
  const remaining = months - paid;
  const after = balance - prepay;

  let error = "";
  if (!disbursed || !prepayOn) error = "Enter the disbursement and prepayment dates.";
  else if (new Date(prepayOn) < new Date(disbursed)) error = "The prepayment date must be after the disbursement date.";
  else if (prepay > amount) error = "Prepayment amount cannot exceed the loan amount.";
  else if (after < 0) error = `Prepayment amount cannot exceed the balance of ${inr(balance)}.`;

  const switchUnit = (u: "months" | "years") => {
    if (u === unit) return;
    setTenure(u === "months" ? tenure * 12 : Math.max(1, Math.round(tenure / 12)));
    setUnit(u);
  };

  let results;
  if (error) {
    results = <p className="text-fg-inverse">{error}</p>;
  } else if (option === "reduce-emi") {
    const newEmi = after > 0 ? emi(after, rate, remaining) : 0;
    const saved = (monthly - newEmi) * remaining - prepay;
    results = (
      <>
        <Result label="Actual EMI" value={inr(monthly)} />
        <Result label="EMI with prepayment" value={inr(newEmi)} large />
        <Result label="Savings per month" value={inr(monthly - newEmi)} />
        <Result label="Total interest saved" value={inr(Math.max(0, saved))} />
      </>
    );
  } else {
    const exact = monthsToRepay(after, rate, monthly);
    const newMonths = Math.ceil(exact);
    const saved = monthly * remaining - prepay - monthly * exact;
    results = (
      <>
        <Result label="Actual tenure" value={`${months} months`} />
        <Result label="Remaining tenure after prepayment" value={`${newMonths} months`} large />
        <Result label="Tenure reduced by" value={`${remaining - newMonths} months`} />
        <Result label="Balance to be paid" value={inr(after)} />
        <Result label="Total interest saved" value={inr(Math.max(0, saved))} />
      </>
    );
  }

  return (
    <Section tone="subtle">
      <CalculatorShell
        heading={heading}
        disclaimer={disclaimer}
        inputs={
          <>
            <RangeField label="Loan Amount (Rs)" prefix="₹" value={amount} onChange={setAmount} min={50000} max={100000000} step={50000} showWords />
            <RangeField
              label="Loan Tenure"
              value={tenure}
              onChange={setTenure}
              min={unit === "years" ? 1 : 12}
              max={unit === "years" ? 20 : 240}
              step={1}
              suffix={unit === "years" ? "yrs" : "mo"}
              addon={<TenureUnit unit={unit} onChange={switchUnit} />}
            />
            <RangeField label="Rate of Interest (%)" suffix="%" value={rate} onChange={setRate} min={1} max={30} step={0.05} />
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor={`${id}-d`} className={fieldLabel}>
                  Disbursement Date
                </label>
                <input id={`${id}-d`} type="date" value={disbursed} onChange={(e) => setDisbursed(e.target.value)} className={`mt-2 ${inputClass}`} />
              </div>
              <div>
                <label htmlFor={`${id}-due`} className={fieldLabel}>
                  EMI Due Date
                </label>
                <select id={`${id}-due`} value={dueDay} onChange={(e) => setDueDay(Number(e.target.value))} className={`mt-2 ${inputClass}`}>
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${id}-p`} className={fieldLabel}>
                  Proposed Prepayment Date
                </label>
                <input id={`${id}-p`} type="date" value={prepayOn} onChange={(e) => setPrepayOn(e.target.value)} className={`mt-2 ${inputClass}`} />
              </div>
            </div>
            <RangeField label="Prepayment Amount (Rs)" prefix="₹" value={prepay} onChange={setPrepay} min={0} max={amount} step={1000} showWords />
            <fieldset>
              <legend className={fieldLabel}>I wish to:</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    ["reduce-emi", "Reduce EMI"],
                    ["reduce-tenure", "Reduce Tenure"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center gap-2 rounded-control border px-3 py-2 text-sm font-medium ${option === value ? "border-action bg-action-soft text-fg-heading" : "border-line text-fg"}`}
                  >
                    <input type="radio" name={`${id}-opt`} value={value} checked={option === value} onChange={() => setOption(value)} className="accent-[var(--color-action)]" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        }
        results={results}
      />
    </Section>
  );
}
