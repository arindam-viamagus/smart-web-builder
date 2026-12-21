// The block catalogue. Every page is a list of these blocks, and nothing else.
// Each schema here has a matching component in components/blocks and a
// Storybook story. To add a new kind of block, a developer adds all three.
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const href = z
  .string()
  .regex(/^(\/[a-z0-9\-/#?=&]*|https:\/\/\S+|tel:\+?[0-9 ]+|mailto:\S+)$/i, {
    message: "Links must be a site path like /home-loans, an https:// URL, tel: or mailto:",
  });

export const link = z.object({ label: text(40), href });

export const heroSchema = z.object({
  type: z.literal("Hero"),
  eyebrow: text(60).optional(),
  heading: text(90),
  body: text(280).optional(),
  primary: link.optional(),
  secondary: link.optional(),
  tone: z.enum(["light", "brand"]).default("light"),
});

export const richTextSchema = z.object({
  type: z.literal("RichText"),
  heading: text(90).optional(),
  // Plain paragraphs. A line starting with "- " becomes a bullet.
  paragraphs: z.array(text(1200)).min(1).max(30),
});

export const productCardsSchema = z.object({
  type: z.literal("ProductCards"),
  heading: text(90).optional(),
  cards: z
    .array(
      z.object({
        title: text(60),
        summary: text(220),
        points: z.array(text(90)).max(5).default([]),
        link: link.optional(),
      }),
    )
    .min(1)
    .max(6),
});

// Rates are legal claims. The note is required so every rate shown says
// where it comes from and when it was last checked.
export const rateTableSchema = z.object({
  type: z.literal("RateTable"),
  heading: text(90).optional(),
  columns: z.array(text(40)).min(2).max(5),
  rows: z.array(z.array(text(60)).min(2).max(5)).min(1).max(20),
  note: text(300),
});

export const emiCalculatorSchema = z.object({
  type: z.literal("EmiCalculator"),
  heading: text(90).default("Estimate your monthly EMI"),
  defaultAmount: z.number().int().min(100000).max(100000000).default(2500000),
  defaultRate: z.number().min(1).max(30).default(9),
  defaultYears: z.number().int().min(1).max(30).default(20),
  disclaimer: text(300).default(
    "This is an estimate for illustration only. Your actual rate and EMI depend on eligibility and are confirmed in your sanction letter.",
  ),
});

export const faqSchema = z.object({
  type: z.literal("Faq"),
  heading: text(90).default("Frequently asked questions"),
  items: z.array(z.object({ q: text(160), a: text(1200) })).min(1).max(30),
});

export const ctaSchema = z.object({
  type: z.literal("Cta"),
  heading: text(90),
  body: text(220).optional(),
  action: link,
});

export const contactDetailsSchema = z.object({
  type: z.literal("ContactDetails"),
  heading: text(90).default("Contact us"),
  items: z
    .array(z.object({ label: text(40), value: text(200), href: href.optional() }))
    .min(1)
    .max(12),
});

export const blockSchema = z.discriminatedUnion("type", [
  heroSchema,
  richTextSchema,
  productCardsSchema,
  rateTableSchema,
  emiCalculatorSchema,
  faqSchema,
  ctaSchema,
  contactDetailsSchema,
]);

export const pageSchema = z.object({
  title: text(70),
  description: text(170),
  blocks: z.array(blockSchema).min(1).max(40),
});

export const siteSchema = z.object({
  name: text(60),
  tagline: text(120),
  nav: z.array(link).min(1).max(8),
  footer: z.object({
    columns: z.array(z.object({ heading: text(40), links: z.array(link).max(10) })).max(4),
    legal: z.array(text(400)).max(8),
  }),
});

export const redirectsSchema = z.array(
  z.object({ source: z.string().startsWith("/"), destination: z.string().startsWith("/") }),
);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type Page = z.infer<typeof pageSchema>;
export type Site = z.infer<typeof siteSchema>;
export type HeroBlock = z.infer<typeof heroSchema>;
export type RichTextBlock = z.infer<typeof richTextSchema>;
export type ProductCardsBlock = z.infer<typeof productCardsSchema>;
export type RateTableBlock = z.infer<typeof rateTableSchema>;
export type EmiCalculatorBlock = z.infer<typeof emiCalculatorSchema>;
export type FaqBlock = z.infer<typeof faqSchema>;
export type CtaBlock = z.infer<typeof ctaSchema>;
export type ContactDetailsBlock = z.infer<typeof contactDetailsSchema>;

export const BLOCK_TYPES = blockSchema.options.map((o) => o.shape.type.value);
