// The block catalogue. Every page is a list of these blocks, and nothing else.
// Each schema here has a matching component in components/blocks and a
// Storybook story. To add a new kind of block, a developer adds all three.
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);

const href = z
  .string()
  .regex(/^(\/[a-z0-9\-/#?=&._%]*|https:\/\/\S+|tel:\+?[0-9 ]+|mailto:\S+)$/i, {
    message: "Links must be a site path like /home-loan, an https:// URL, tel: or mailto:",
  });

// Markdown: paragraphs, **bold**, [links](/path), lists, ## headings and | tables |.
// Raw HTML is not allowed, so pages can't carry one-off markup.
const markdown = (max: number) =>
  text(max)
    .refine((s) => !/<\/?[a-z][\w-]*(\s[^>]*)?>/i.test(s), { message: "Use Markdown, not HTML tags" })
    // Pictures go in a block's image field, so they are resized and served as WebP.
    .refine((s) => !/!\[[^\]]*\]\(/.test(s), { message: "Put pictures in the block's image field, not in the text" });

// Images live in public/images and are referenced as /images/<file>. Always WebP:
// `npm run media:add` converts any other format.
export const image = z.object({
  src: z.string().regex(/^\/images\/[A-Za-z0-9._\-/]+\.webp$/, { message: "Images must be /images/<file>.webp (use npm run media:add)" }),
  alt: z.string().trim().max(200), // empty only for purely decorative images
});

// Videos live in public/videos. Always WebM, with a WebP poster.
export const video = z.object({
  src: z.string().regex(/^\/videos\/[A-Za-z0-9._\-/]+\.webm$/, { message: "Videos must be /videos/<file>.webm (use npm run media:add)" }),
  poster: image.shape.src,
  label: text(160), // says what the video shows, for people who can't see it
  captions: z.string().regex(/^\/videos\/[A-Za-z0-9._\-/]+\.vtt$/).optional(), // needed when someone speaks
});

export const link = z.object({ label: text(140), href });

export const heroSchema = z.object({
  type: z.literal("Hero"),
  eyebrow: text(60).optional(),
  heading: text(90),
  body: text(280).optional(),
  primary: link.optional(),
  secondary: link.optional(),
  tone: z.enum(["light", "brand"]).default("light"),
  // A photo turns the brand Hero into the home page opener: text beside a
  // house-shaped photo, over a line drawing of a neighbourhood.
  image: image.optional(),
  caption: text(60).optional(), // a short fact shown on the photo
});

// Home page opener: up to five slides the visitor steps through. No autoplay.
export const heroCarouselSchema = z.object({
  type: z.literal("HeroCarousel"),
  slides: z
    .array(
      z.object({
        eyebrow: text(120).optional(),
        heading: text(120),
        body: text(280).optional(),
        action: link.optional(),
        image,
      }),
    )
    .min(1)
    .max(5),
});

// Opener for every inner page: title, breadcrumb and an optional photo band.
export const pageHeaderSchema = z.object({
  type: z.literal("PageHeader"),
  heading: text(140),
  crumb: text(80).optional(), // the breadcrumb label for this page; defaults to the heading
  image: image.optional(),
});

export const richTextSchema = z.object({
  type: z.literal("RichText"),
  heading: text(90).optional(),
  // Plain paragraphs. A line starting with "- " becomes a bullet.
  paragraphs: z.array(text(1200)).min(1).max(30),
});

// Long documents: policies, MITC, Fair Practice Code, terms.
export const proseSchema = z.object({
  type: z.literal("Prose"),
  heading: text(140).optional(),
  markdown: markdown(250000),
  lang: z.enum(["en", "hi", "kn", "ta", "te", "ml"]).default("en"),
});

// Text beside an image. Tone "brand" puts it on the navy band.
export const mediaTextSchema = z.object({
  type: z.literal("MediaText"),
  heading: text(140).optional(),
  markdown: markdown(4000).optional(),
  image,
  imagePosition: z.enum(["left", "right"]).default("left"),
  tone: z.enum(["default", "subtle", "brand"]).default("default"),
});

export const productCardsSchema = z.object({
  type: z.literal("ProductCards"),
  heading: text(90).optional(),
  intro: text(280).optional(),
  // "mosaic": wide and narrow cards mixed, best with four. "grid": equal columns.
  layout: z.enum(["grid", "mosaic"]).default("grid"),
  cards: z
    .array(
      z.object({
        title: text(60),
        summary: text(220).optional(),
        image: image.optional(),
        // A drawing instead of a photo.
        illustration: z.enum(["property", "plot", "construction", "home"]).optional(),
        points: z.array(text(90)).max(5).default([]),
        link: link.optional(),
      }),
    )
    .min(1)
    .max(6),
});

// "Features and benefits": a title and a sentence each.
export const featureListSchema = z.object({
  type: z.literal("FeatureList"),
  heading: text(90).optional(),
  items: z.array(z.object({ title: text(80), text: text(400) })).min(1).max(12),
});

// Side-by-side checklists, e.g. eligibility and required documents.
export const checklistsSchema = z.object({
  type: z.literal("Checklists"),
  groups: z
    .array(z.object({ heading: text(90), items: z.array(text(200)).min(1).max(15) }))
    .min(1)
    .max(3),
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

const calculatorDisclaimer = text(400).default(
  "*All figures are indicative and based on the details entered.",
);

export const emiCalculatorSchema = z.object({
  type: z.literal("EmiCalculator"),
  heading: text(90).default("Loan Calculator"),
  defaultAmount: z.number().int().min(50000).max(100000000).default(500000),
  defaultRate: z.number().min(1).max(30).default(12),
  defaultYears: z.number().int().min(1).max(30).default(10),
  disclaimer: calculatorDisclaimer,
});

export const prepaymentCalculatorSchema = z.object({
  type: z.literal("PrepaymentCalculator"),
  heading: text(90).default("Loan Calculator"),
  disclaimer: calculatorDisclaimer,
});

export const aprCalculatorSchema = z.object({
  type: z.literal("AprCalculator"),
  heading: text(90).default("Loan APR Calculator"),
  disclaimer: calculatorDisclaimer,
});

export const faqSchema = z.object({
  type: z.literal("Faq"),
  heading: text(90).default("Frequently asked questions"),
  intro: markdown(1500).optional(),
  // Answers are Markdown, so they can carry lists, addresses and links.
  items: z.array(z.object({ q: text(160), a: markdown(5000) })).min(1).max(30),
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
    // A new line in value starts a new line on the page (addresses).
    .array(z.object({ label: text(40), value: text(400), href: href.optional() }))
    .min(1)
    .max(12),
});

// Opens the visitor's own email app with the message filled in. Nothing is stored.
export const contactFormSchema = z.object({
  type: z.literal("ContactForm"),
  heading: text(90).optional(),
  to: z.string().email(),
  submitLabel: text(30).default("Submit"),
});

export const branchLocatorSchema = z.object({
  type: z.literal("BranchLocator"),
  heading: text(120),
  branches: z
    .array(
      z.object({
        state: text(40),
        name: text(60),
        mapLabel: text(60).optional(), // its place on the BranchMap, when that isn't its name
        address: text(300),
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      }),
    )
    .min(1)
    .max(100),
});

// Downloads: policies, agreements, annual returns.
export const documentListSchema = z.object({
  type: z.literal("DocumentList"),
  heading: text(120).optional(),
  groups: z
    .array(z.object({ heading: text(90).optional(), items: z.array(link).min(1).max(40) }))
    .min(1)
    .max(20),
  columns: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
});

export const logoGridSchema = z.object({
  type: z.literal("LogoGrid"),
  heading: text(90).optional(),
  logos: z.array(image.extend({ alt: text(120) })).min(1).max(24),
});

// Team and board: photo cards that open a full biography.
export const peopleGridSchema = z.object({
  type: z.literal("PeopleGrid"),
  heading: text(90).optional(),
  people: z
    .array(
      z.object({
        name: text(80),
        role: text(120),
        image: image.optional(),
        bio: markdown(6000).optional(),
      }),
    )
    .min(1)
    .max(40),
});

// A numbered process, e.g. the grievance escalation path.
export const processStepsSchema = z.object({
  type: z.literal("ProcessSteps"),
  heading: text(120).optional(),
  steps: z
    .array(
      z.object({
        marker: text(3).optional(), // shown in the circle; defaults to the step number
        title: text(120),
        details: z.array(text(240)).max(6).default([]),
        note: text(160).optional(), // shown after the step, e.g. when to escalate
      }),
    )
    .min(2)
    .max(10),
});

// How a loan goes from first talk to repayment, beside a home that is built as
// the visitor scrolls. Three or four steps.
export const buildJourneySchema = z.object({
  type: z.literal("BuildJourney"),
  heading: text(90),
  intro: text(280).optional(),
  steps: z.array(z.object({ title: text(60), text: text(240) })).min(3).max(4),
});

// The branch network: an interactive map of India and the branch places by state. Pins and
// addresses come from the Contact page's BranchLocator, matched by state and place name.
export const branchMapSchema = z.object({
  type: z.literal("BranchMap"),
  heading: text(120),
  body: text(280).optional(),
  action: link.optional(),
  states: z.array(z.object({ name: text(40), places: z.array(text(60)).min(1).max(20) })).min(1).max(12),
});

// A row of links between versions of one document (e.g. languages).
export const linkTabsSchema = z.object({
  type: z.literal("LinkTabs"),
  label: text(60),
  items: z.array(link).min(2).max(10),
});

// One blog post, whole. The page's `published` and `updated` dates are shown with it.
export const blogPostSchema = z.object({
  type: z.literal("BlogPost"),
  heading: text(110),
  intro: text(320), // answers the reader's question in a sentence or two
  author: text(80).optional(), // a real person; defaults to the company
  cover: image.optional(),
  keyPoints: z.array(text(200)).min(2).max(6),
  sections: z
    .array(
      z
        .object({
          heading: text(90),
          markdown: markdown(12000).refine((s) => !/^##?\s/m.test(s), { message: "Inside a section use ### for smaller headings" }),
          // One picture or video, shown after the text.
          image: image.optional(),
          imageFit: z.enum(["cover", "contain"]).default("cover"), // "contain" for charts and diagrams
          video: video.optional(),
          caption: text(200).optional(),
        })
        .refine((s) => !(s.image && s.video), { message: "A section has a picture or a video, not both" }),
    )
    .min(2)
    .max(20),
  sources: z.array(link).max(20).default([]),
});

// The cards on /blog. Posts are found automatically, newest first.
export const blogListSchema = z.object({
  type: z.literal("BlogList"),
  intro: text(280).optional(),
});

export const blockSchema = z.discriminatedUnion("type", [
  heroSchema,
  heroCarouselSchema,
  pageHeaderSchema,
  richTextSchema,
  proseSchema,
  mediaTextSchema,
  productCardsSchema,
  featureListSchema,
  checklistsSchema,
  rateTableSchema,
  emiCalculatorSchema,
  prepaymentCalculatorSchema,
  aprCalculatorSchema,
  faqSchema,
  ctaSchema,
  contactDetailsSchema,
  contactFormSchema,
  branchLocatorSchema,
  documentListSchema,
  logoGridSchema,
  peopleGridSchema,
  processStepsSchema,
  buildJourneySchema,
  branchMapSchema,
  linkTabsSchema,
  blogPostSchema,
  blogListSchema,
]);

export const pageSchema = z.object({
  title: text(70),
  description: text(170),
  // What people type into a search engine to find this page, most important first.
  // Not shown to visitors. Required by scripts/check-blocks.mts; see the `seo` skill.
  keywords: z.array(text(60)).min(1).max(8).optional(),
  // Blog posts only: the dates shown on the post and to search engines (YYYY-MM-DD).
  published: z.iso.date().optional(),
  updated: z.iso.date().optional(),
  blocks: z.array(blockSchema).min(1).max(40),
});

const navChild = link.extend({ children: z.array(link).max(10).optional() });
export const navItem = z.object({
  label: text(40),
  href: href.optional(), // optional for a menu that only opens a dropdown
  children: z.array(navChild).max(12).optional(),
});

export const siteSchema = z.object({
  name: text(60),
  tagline: text(120),
  logo: image,
  nav: z.array(navItem).min(1).max(8),
  footer: z.object({
    address: z.array(text(120)).min(1).max(6),
    email: z.string().email(),
    social: z.array(link).max(6).default([]),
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
export type NavItem = z.infer<typeof navItem>;
export type ImageRef = z.infer<typeof image>;
export type VideoRef = z.infer<typeof video>;
export type LinkRef = z.infer<typeof link>;
export type HeroBlock = z.infer<typeof heroSchema>;
export type HeroCarouselBlock = z.infer<typeof heroCarouselSchema>;
export type PageHeaderBlock = z.infer<typeof pageHeaderSchema>;
export type RichTextBlock = z.infer<typeof richTextSchema>;
export type ProseBlock = z.infer<typeof proseSchema>;
export type MediaTextBlock = z.infer<typeof mediaTextSchema>;
export type ProductCardsBlock = z.infer<typeof productCardsSchema>;
export type FeatureListBlock = z.infer<typeof featureListSchema>;
export type ChecklistsBlock = z.infer<typeof checklistsSchema>;
export type RateTableBlock = z.infer<typeof rateTableSchema>;
export type EmiCalculatorBlock = z.infer<typeof emiCalculatorSchema>;
export type PrepaymentCalculatorBlock = z.infer<typeof prepaymentCalculatorSchema>;
export type AprCalculatorBlock = z.infer<typeof aprCalculatorSchema>;
export type FaqBlock = z.infer<typeof faqSchema>;
export type CtaBlock = z.infer<typeof ctaSchema>;
export type ContactDetailsBlock = z.infer<typeof contactDetailsSchema>;
export type ContactFormBlock = z.infer<typeof contactFormSchema>;
export type BranchLocatorBlock = z.infer<typeof branchLocatorSchema>;
export type DocumentListBlock = z.infer<typeof documentListSchema>;
export type LogoGridBlock = z.infer<typeof logoGridSchema>;
export type PeopleGridBlock = z.infer<typeof peopleGridSchema>;
export type ProcessStepsBlock = z.infer<typeof processStepsSchema>;
export type BuildJourneyBlock = z.infer<typeof buildJourneySchema>;
export type BranchMapBlock = z.infer<typeof branchMapSchema>;
export type LinkTabsBlock = z.infer<typeof linkTabsSchema>;
export type BlogPostBlock = z.infer<typeof blogPostSchema>;
export type BlogListBlock = z.infer<typeof blogListSchema>;

export const BLOCK_TYPES = blockSchema.options.map((o) => o.shape.type.value);
