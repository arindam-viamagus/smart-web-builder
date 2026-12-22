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
    WithPhoto: {
      type: "Hero",
      heading: "Sample opening line for the home page",
      body: "Sample supporting sentence.",
      primary: { label: "Talk to us", href: "/contact" },
      secondary: { label: "Estimate your EMI", href: "/calculator" },
      tone: "brand",
      image: { src: "/images/tailor-at-work.webp", alt: "A tailor at a sewing machine" },
      caption: "Sample fact",
    },
  },
  HeroCarousel: {
    TwoSlides: {
      type: "HeroCarousel",
      slides: [
        { eyebrow: "Sample eyebrow | Second point", heading: "Sample opening line for the home page", action: { label: "Contact Us", href: "/contact" }, image: { src: "/images/2-3.webp", alt: "" } },
        { heading: "A second slide", body: "Sample supporting sentence.", action: { label: "Contact Us", href: "/contact" }, image: { src: "/images/banner2.webp", alt: "" } },
      ],
    },
  },
  PageHeader: {
    Plain: { type: "PageHeader", heading: "Sample page title", crumb: "Sample page" },
    WithImage: { type: "PageHeader", heading: "Sample product headline over a photo banner", crumb: "Home Loan", image: { src: "/images/Home-Ln.webp", alt: "" } },
  },
  Prose: {
    Document: {
      type: "Prose",
      markdown: "## 1. Introduction\n\nSample paragraph with **bold text** and a [link](/contact).\n\n1. A numbered point\n2. Another point\n   - A nested bullet\n\n| Category | Basis |\n|---|---|\n| Sample | Sample |",
      lang: "en",
    },
  },
  MediaText: {
    Default: { type: "MediaText", heading: "Sample heading", markdown: "- Sample point one\n- Sample point two", image: { src: "/images/why-sahayya.webp", alt: "Sample description of the photo" }, imagePosition: "right", tone: "subtle" },
    Brand: { type: "MediaText", heading: "Sample statement on the brand band", image: { src: "/images/MAP-4-states-7-branches.webp", alt: "Sample map" }, imagePosition: "right", tone: "brand" },
  },
  FeatureList: {
    Default: {
      type: "FeatureList",
      heading: "Features and Benefits",
      items: [
        { title: "Sample feature", text: "One factual sentence about the feature." },
        { title: "Another feature", text: "One factual sentence about the feature." },
        { title: "A third feature", text: "One factual sentence about the feature." },
      ],
    },
  },
  Checklists: {
    TwoLists: {
      type: "Checklists",
      groups: [
        { heading: "Eligibility Criteria", items: ["Sample criterion", "Sample criterion"] },
        { heading: "Required Documents", items: ["Sample document", "Sample document"] },
      ],
    },
  },
  PrepaymentCalculator: {
    Default: { type: "PrepaymentCalculator", heading: "Loan Calculator", disclaimer: "*All figures are indicative and based on the details entered." },
  },
  AprCalculator: {
    Default: { type: "AprCalculator", heading: "Loan APR Calculator", disclaimer: "*All figures are indicative and based on the details entered." },
  },
  ContactForm: {
    Default: { type: "ContactForm", heading: "Write to us", to: "hello@example.com", submitLabel: "Submit" },
  },
  BranchLocator: {
    Default: {
      type: "BranchLocator",
      heading: "Find your nearest branch",
      branches: [
        { state: "Karnataka", name: "Sample branch", address: "Sample address, Bangalore - 560001", lat: 12.97, lng: 77.59 },
        { state: "Telangana", name: "Another branch", address: "Sample address, Hyderabad - 500001", lat: 17.38, lng: 78.48 },
      ],
    },
  },
  DocumentList: {
    TwoColumns: {
      type: "DocumentList",
      heading: "Policies",
      columns: 2,
      groups: [
        { items: [{ label: "Sample policy", href: "/documents/Interest-Rate-Policy.pdf" }, { label: "Sample page link", href: "/policies" }] },
        { items: [{ label: "Another policy", href: "/documents/POSH-Policy.pdf" }] },
      ],
    },
  },
  LogoGrid: {
    Default: { type: "LogoGrid", logos: [{ src: "/images/investor-karur-vysya-bank.webp", alt: "Sample company" }, { src: "/images/investor-motilal-oswal.webp", alt: "Sample company" }] },
  },
  PeopleGrid: {
    Default: {
      type: "PeopleGrid",
      people: [
        { name: "Sample Name", role: "Sample role", image: { src: "/images/Sai-Sravan.webp", alt: "Sample Name" }, bio: "Sample biography paragraph.\n\nA second paragraph." },
        { name: "No Photo", role: "Sample role" },
      ],
    },
  },
  ProcessSteps: {
    Default: {
      type: "ProcessSteps",
      heading: "Sample process",
      steps: [
        { marker: "1", title: "First step", details: ["Sample detail"], note: "If not resolved, go to step 2" },
        { marker: "2", title: "Second step", details: [] },
      ],
    },
  },
  LinkTabs: {
    Languages: {
      type: "LinkTabs",
      label: "Read this document in",
      items: [{ label: "English", href: "/mitc-english" }, { label: "Hindi", href: "/mitc-hindi" }],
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
      layout: "grid",
      cards: [
        { title: "Home loan", summary: "Sample summary of the product.", image: { src: "/images/homeloan-sec-768x456.webp", alt: "" }, points: ["Sample point", "Sample point"], link: { label: "Learn more", href: "/home-loans" } },
        { title: "Home improvement loan", summary: "Sample summary of the product.", points: ["Sample point"], link: { label: "Learn more", href: "/home-improvement" } },
        { title: "Loan against property", summary: "Sample summary of the product.", points: [], link: { label: "Learn more", href: "/lap" } },
      ],
    },
    Mosaic: {
      type: "ProductCards",
      heading: "Our loans",
      intro: "Sample supporting sentence.",
      layout: "mosaic",
      cards: [
        { title: "Loan against property", summary: "Sample summary.", image: { src: "/images/sari-merchant.webp", alt: "" }, points: [], link: { label: "Learn more", href: "/lap" } },
        { title: "Plot loan", summary: "Sample summary.", illustration: "plot", points: [], link: { label: "Learn more", href: "/plot" } },
        { title: "Construction loan", summary: "Sample summary.", illustration: "construction", points: [], link: { label: "Learn more", href: "/construction" } },
        { title: "Home loan", summary: "Sample summary.", image: { src: "/images/family-outdoors.webp", alt: "" }, points: [], link: { label: "Learn more", href: "/home-loan" } },
      ],
    },
  },
  BuildJourney: {
    FourSteps: {
      type: "BuildJourney",
      heading: "Sample journey",
      intro: "Sample supporting sentence.",
      steps: [
        { title: "First step", text: "One factual sentence." },
        { title: "Second step", text: "One factual sentence." },
        { title: "Third step", text: "One factual sentence." },
        { title: "Fourth step", text: "One factual sentence." },
      ],
    },
  },
  BranchMap: {
    Default: {
      type: "BranchMap",
      heading: "Sample branch heading",
      body: "Sample supporting sentence.",
      action: { label: "Find a branch", href: "/contact" },
      image: { src: "/images/branch-map.webp", alt: "Sample map" },
      pins: [{ x: 35, y: 83 }],
      states: [{ name: "Karnataka", places: ["Sample place"] }, { name: "Telangana", places: ["Sample place", "Another place"] }],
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
      heading: "Loan Calculator",
      defaultAmount: 500000,
      defaultRate: 12,
      defaultYears: 10,
      disclaimer: "*All figures are indicative and based on the details entered.",
    },
  },
  Faq: {
    Default: {
      type: "Faq",
      heading: "Frequently asked questions",
      items: [
        { q: "Sample question one?", a: "Sample answer. Keep answers factual and avoid promises.\n\n- Answers can include bullets\n- and [links](/contact)" },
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
  BlogPost: {
    WithCover: {
      type: "BlogPost",
      heading: "Sample blog post with a cover photo",
      intro: "Sample introduction that answers the reader's question in a sentence or two.",
      cover: { src: "/images/modern-home.webp", alt: "A modern two-storey home" },
      keyPoints: ["Sample point one", "Sample point two", "Sample point three"],
      sections: [
        { heading: "First sample section", markdown: "Sample paragraph with **bold text** and a [link](/contact).\n\n### A smaller heading\n\n- A point\n- Another point", imageFit: "cover", image: { src: "/images/bricklayers.webp", alt: "Bricklayers building a wall" }, caption: "Sample caption" },
        { heading: "Second sample section", markdown: "Sample paragraph.\n\n| Item | Basis |\n|---|---|\n| Sample | Sample |", imageFit: "cover" },
      ],
      sources: [{ label: "Sample source", href: "https://example.com/" }],
    },
    TextOnly: {
      type: "BlogPost",
      heading: "Sample blog post without pictures",
      intro: "Sample introduction.",
      keyPoints: ["Sample point one", "Sample point two"],
      sections: [
        { heading: "First sample section", markdown: "Sample paragraph with **bold text** and a [link](/contact).\n\n### A smaller heading\n\n- A point\n- Another point", imageFit: "cover" },
        { heading: "Second sample section", markdown: "Sample paragraph.\n\n| Item | Basis |\n|---|---|\n| Sample | Sample |", imageFit: "cover" },
      ],
      sources: [],
    },
  },
  BlogList: {
    Default: { type: "BlogList", intro: "Sample introduction to the blog." },
  },
};
