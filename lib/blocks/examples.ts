// One example per allowed variant of every block. Storybook renders these,
// and `npm run check:blocks` validates them against the schemas, so the
// catalogue and the rules can never drift apart.
// Text is neutral sample copy, not real rates or claims.
import type { Block } from "./schemas.ts";

type Examples = { [T in Block["type"]]: Record<string, Extract<Block, { type: T }>> };

export const examples: Examples = {
  Hero: {
    Light: {
      type: "Hero",
      eyebrow: "Home loans",
      heading: "A home loan that fits your plans",
      body: "Sample copy. Explain who the loan is for and what makes applying simple.",
      primary: { label: "Check eligibility", href: "/eligibility" },
      secondary: { label: "Talk to us", href: "/contact" },
      tone: "light",
    },
    Brand: {
      type: "Hero",
      heading: "Sample heading on the brand background",
      body: "Use the brand tone sparingly, at most once per page.",
      primary: { label: "Apply now", href: "/apply" },
      tone: "brand",
    },
  },
  RichText: {
    Paragraphs: {
      type: "RichText",
      heading: "About this loan",
      paragraphs: [
        "Sample paragraph. Plain, careful language that a first-time borrower understands.",
        "- Bullet lines start with a dash and a space",
        "- Consecutive bullets form one list",
        "A closing paragraph.",
      ],
    },
  },
  ProductCards: {
    Three: {
      type: "ProductCards",
      heading: "Our loans",
      cards: [
        { title: "Home loan", summary: "Sample summary of the product.", points: ["Sample point", "Sample point"], link: { label: "Learn more", href: "/home-loans" } },
        { title: "Home improvement loan", summary: "Sample summary of the product.", points: ["Sample point"], link: { label: "Learn more", href: "/home-improvement" } },
        { title: "Loan against property", summary: "Sample summary of the product.", points: [], link: { label: "Learn more", href: "/lap" } },
      ],
    },
  },
  RateTable: {
    Default: {
      type: "RateTable",
      heading: "Interest rates",
      columns: ["Product", "Rate (p.a.)", "Processing fee"],
      rows: [
        ["Home loan", "To be confirmed", "To be confirmed"],
        ["Loan against property", "To be confirmed", "To be confirmed"],
      ],
      note: "Every rate shown must come from the approved rate sheet. State the date it was last checked here.",
    },
  },
  EmiCalculator: {
    Default: {
      type: "EmiCalculator",
      heading: "Estimate your monthly EMI",
      defaultAmount: 2500000,
      defaultRate: 9,
      defaultYears: 20,
      disclaimer: "This is an estimate for illustration only. Your actual rate and EMI depend on eligibility and are confirmed in your sanction letter.",
    },
  },
  Faq: {
    Default: {
      type: "Faq",
      heading: "Frequently asked questions",
      items: [
        { q: "Sample question one?", a: "Sample answer. Keep answers factual and avoid promises." },
        { q: "Sample question two?", a: "Sample answer." },
      ],
    },
  },
  Cta: {
    Default: {
      type: "Cta",
      heading: "Ready to talk about your loan?",
      body: "Sample supporting line.",
      action: { label: "Contact us", href: "/contact" },
    },
  },
  ContactDetails: {
    Default: {
      type: "ContactDetails",
      heading: "Contact us",
      items: [
        { label: "Phone", value: "Sample number", href: "tel:+910000000000" },
        { label: "Email", value: "Sample address", href: "mailto:hello@example.com" },
        { label: "Grievance officer", value: "Name and contact, copied from the current site" },
      ],
    },
  },
};
