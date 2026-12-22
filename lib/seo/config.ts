// Search and AI settings for the whole site: the public address, and the
// company facts used in structured data (schema.org) and llms.txt.
// Every fact here is copied from content/site.json and content/pages/contact.json.
// Never add rates, fees or registration numbers that the site owner has not given.

import { DEFAULT_SHARE_IMAGE } from "@/lib/media";

/** The public address of the live site. All canonical links and the sitemap use it. */
export const SITE_URL = "https://www.sahayyafinserve.com";

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

export const ORG = {
  name: "Sahayya Finserve",
  legalName: "Sahayya Finserve Private Limited",
  alternateName: ["Sahayya Finserve Pvt Ltd", "SFPL", "Sahayya"],
  description:
    "Sahayya Finserve Private Limited is a non-banking finance company (NBFC) in India that offers loans against property, home loans, plot purchase + construction loans and self-construction loans, with a primary focus on self-employed customers. It works through a branch-led model with personalised, face-to-face service.",
  email: "contact@sahayyafinserve.com",
  logo: "/images/sahayya-finserve-logo.webp",
  image: DEFAULT_SHARE_IMAGE,
  cin: "U65999KA2020PTC132242",
  gst: "29ABDCS3583MIZO",
  address: {
    streetAddress: "#65, Shrinijaya Arcade, 1st Floor, Opp Punjab National Bank, T Dasarahalli",
    addressLocality: "Bangalore",
    addressRegion: "Karnataka",
    postalCode: "560057",
    addressCountry: "IN",
  },
  geo: { latitude: 13.04394, longitude: 77.51142 },
  sameAs: ["https://www.linkedin.com/company/sahayya-finserve-pvt-ltd/"],
  areaServed: ["Karnataka", "Andhra Pradesh", "Telangana", "Haryana"],
  knowsAbout: [
    "Loan against property",
    "Home loan",
    "Home loan balance transfer",
    "Home loan top-up",
    "Plot purchase and construction loan",
    "Self-construction loan",
    "Home construction loan",
    "Loans for self-employed customers",
    "EMI calculation",
  ],
} as const;

/** The loan product pages, and how each is described in structured data. */
export const LOAN_PRODUCTS: Record<string, { name: string; loanType: string; category: string }> = {
  "loan-against-property": { name: "Loan Against Property", loanType: "Loan against property", category: "Secured loan" },
  "home-loan": { name: "Home Loan", loanType: "Home loan", category: "Home loan" },
  "plot-construction": { name: "Plot Purchase + Construction Loan", loanType: "Plot purchase and construction loan", category: "Home loan" },
  construction: { name: "Self-Construction Loan", loanType: "Home construction loan", category: "Home loan" },
};

/** Legal pages named after a language whose text is still in English (see
 * docs/page-inventory.md). They are not announced to search engines as translations.
 * Remove a page from this list once its translated text is supplied. */
export const UNTRANSLATED_PAGES = [
  "/fair-practice-code-kannada",
  "/fair-practice-code-tamil",
  "/fair-practice-code-malayalam",
  "/mitc-kannada",
  "/mitc-tamil",
];

/** Search priority for the sitemap. Pages not listed get 0.5. */
export const SITEMAP_PRIORITY: Record<string, number> = {
  home: 1,
  "loan-against-property": 0.9,
  "home-loan": 0.9,
  "plot-construction": 0.9,
  construction: 0.9,
  contact: 0.8,
  "sahayyas-loan-emi-calculator": 0.8,
  "sahayyas-loan-prepayment-calculator": 0.7,
  "sahayyas-loan-apr-calculator": 0.7,
  calculator: 0.7,
  "about-us": 0.7,
  "customer-grievance": 0.7,
  blog: 0.6,
};

/** AI search and assistant crawlers that are explicitly welcome to read the site. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
  "Meta-ExternalAgent",
  "DuckAssistBot",
  "cohere-ai",
];
