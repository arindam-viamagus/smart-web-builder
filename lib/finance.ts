// Loan maths shared by the calculators. Pure functions, no UI.

/** Monthly EMI for principal p, annual rate in %, n months. */
export function emi(p: number, annualRate: number, n: number) {
  const r = annualRate / 1200;
  if (n <= 0) return 0;
  if (r === 0) return p / n;
  const f = (1 + r) ** n;
  return (p * r * f) / (f - 1);
}

/** Principal still owed after k EMIs. */
export function outstanding(p: number, annualRate: number, n: number, k: number) {
  const r = annualRate / 1200;
  const e = emi(p, annualRate, n);
  if (r === 0) return Math.max(0, p - e * k);
  const f = (1 + r) ** k;
  return Math.max(0, p * f - (e * (f - 1)) / r);
}

/** Months needed to repay balance b at a fixed instalment e. */
export function monthsToRepay(b: number, annualRate: number, e: number) {
  const r = annualRate / 1200;
  if (b <= 0) return 0;
  if (r === 0) return b / e;
  const x = 1 - (b * r) / e;
  return x <= 0 ? Infinity : -Math.log(x) / Math.log(1 + r);
}

/** EMI due dates passed between disbursement and a later date (same rule as the old site). */
export function dueDatesCrossed(disbursed: Date, on: Date, dueDay: number) {
  let months = (on.getFullYear() - disbursed.getFullYear()) * 12 + on.getMonth() - disbursed.getMonth();
  if (on.getDate() < dueDay) months -= 1;
  return Math.max(0, months);
}

/** Annual percentage rate: the yearly rate at which the EMIs repay only the amount received. */
export function apr(p: number, annualRate: number, n: number, upfront: number) {
  const e = emi(p, annualRate, n);
  const net = p - upfront;
  if (net <= 0) return null;
  const pv = (r: number) => (r <= 0 ? e * n : (e * (1 - (1 + r) ** -n)) / r);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > net) lo = mid;
    else hi = mid;
  }
  return { apr: ((lo + hi) / 2) * 1200, emi: e, net, total: e * n };
}

const inrFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const inr = (n: number) => inrFormat.format(Math.round(n));

const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""}`);
const three = (n: number) =>
  `${n >= 100 ? `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? " " : ""}` : ""}${n % 100 ? two(n % 100) : ""}`;

/** 2500000 -> "Twenty Five Lakh" (Indian numbering). */
export function inWords(value: number) {
  let n = Math.floor(value);
  if (!Number.isFinite(n) || n <= 0) return "";
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7);
  n %= 1e7;
  const lakh = Math.floor(n / 1e5);
  n %= 1e5;
  const thousand = Math.floor(n / 1e3);
  n %= 1e3;
  if (crore) parts.push(`${crore >= 100 ? inWords(crore) : two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (n) parts.push(three(n));
  return parts.join(" ");
}
