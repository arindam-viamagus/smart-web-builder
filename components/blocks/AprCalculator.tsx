"use client";

import { useState } from "react";
import type { AprCalculatorBlock } from "@/lib/blocks/schemas";
import { apr, inr } from "@/lib/finance";
import { CalculatorShell, RangeField, Result } from "@/components/ui/CalculatorParts";
import { Section } from "./Container";

export function AprCalculator({ heading = "Loan APR Calculator", disclaimer }: Partial<Omit<AprCalculatorBlock, "type">>) {
  const [amount, setAmount] = useState(1000000);
  const [months, setMonths] = useState(120);
  const [rate, setRate] = useState(16);
  const [charges, setCharges] = useState(20000);
  const out = apr(amount, rate, months, charges);

  return (
    <Section tone="subtle">
      <CalculatorShell
        heading={heading}
        disclaimer={disclaimer}
        inputs={
          <>
            <RangeField label="Loan Amount (₹)" prefix="₹" value={amount} onChange={setAmount} min={50000} max={10000000} step={10000} showWords />
            <RangeField label="Loan Tenure (Months)" suffix="mo" value={months} onChange={setMonths} min={12} max={240} step={1} />
            <RangeField label="Rate of Interest (%)" suffix="%" value={rate} onChange={setRate} min={8} max={30} step={0.05} />
            <RangeField label="Upfront Charges (₹)" prefix="₹" value={charges} onChange={setCharges} min={0} max={500000} step={1000} />
          </>
        }
        results={
          out ? (
            <>
              <Result label="Annual Percentage Rate (APR)" value={`${out.apr.toFixed(2)}%`} large />
              <Result label="Monthly EMI" value={inr(out.emi)} />
              <Result label="Amount You Receive" value={inr(out.net)} />
              <Result label="Total Amount Payable" value={inr(out.total)} />
            </>
          ) : (
            <p>Upfront charges must be less than the loan amount.</p>
          )
        }
      />
    </Section>
  );
}
