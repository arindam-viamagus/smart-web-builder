"use client";

import { useState } from "react";
import type { EmiCalculatorBlock } from "@/lib/blocks/schemas";
import { emi, inr } from "@/lib/finance";
import { CalculatorShell, RangeField, Result, TenureUnit } from "@/components/ui/CalculatorParts";
import { Section } from "./Container";

export function EmiCalculator({
  heading = "Loan Calculator",
  defaultAmount = 500000,
  defaultRate = 12,
  defaultYears = 10,
  disclaimer,
}: Partial<Omit<EmiCalculatorBlock, "type">>) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [unit, setUnit] = useState<"months" | "years">("years");
  const [tenure, setTenure] = useState(defaultYears);
  const months = unit === "years" ? tenure * 12 : tenure;
  const monthly = emi(amount, rate, months);
  const total = monthly * months;

  const switchUnit = (u: "months" | "years") => {
    if (u === unit) return;
    setTenure(u === "months" ? tenure * 12 : Math.max(1, Math.round(tenure / 12)));
    setUnit(u);
  };

  return (
    <Section tone="subtle">
      <CalculatorShell
        heading={heading}
        disclaimer={disclaimer}
        chart={{ principal: amount, interest: Math.max(0, total - amount) }}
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
          </>
        }
        results={
          <>
            <Result label="Monthly EMI" value={inr(monthly)} large />
            <Result label="Total interest" value={inr(total - amount)} />
            <Result label="Total amount payable" value={inr(total)} />
          </>
        }
      />
    </Section>
  );
}
