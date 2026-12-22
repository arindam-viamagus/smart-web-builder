// Structured data (schema.org JSON-LD) for every page, built from the page's own
// blocks. Search engines and AI assistants read it to understand who the company
// is, what each loan product is, the FAQs, the calculators and the branches.
// It only restates what the page already shows: no rates, fees or promises.
import type { Block, Page } from "@/lib/blocks/schemas";
import { absoluteUrl, LOAN_PRODUCTS, ORG, SITE_URL } from "./config";
import { pageCrumb, pageHeading, plainText } from "./text";

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const LANG: Record<string, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN", ta: "ta-IN", te: "te-IN", ml: "ml-IN" };

export function pagePath(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
}

/** The first photo on a page, used for sharing previews and structured data. */
export function pageImage(page: Page): string | undefined {
  for (const b of page.blocks) {
    // The home page opener is a tall photo; sharing previews use the wide default image.
    if (b.type === "Hero" && b.image) return undefined;
    if (b.type === "PageHeader" && b.image) return b.image.src;
    if (b.type === "HeroCarousel") return b.slides[0].image.src;
    if (b.type === "MediaText") return b.image.src;
  }
  return undefined;
}

export function pageLanguage(page: Page): string {
  const prose = page.blocks.find((b) => b.type === "Prose" && b.lang !== "en");
  return prose?.type === "Prose" ? LANG[prose.lang] : "en-IN";
}

const postalAddress = { "@type": "PostalAddress", ...ORG.address };

function organization(): Node {
  return {
    "@type": ["FinancialService", "Organization"],
    "@id": ORG_ID,
    name: ORG.name,
    legalName: ORG.legalName,
    alternateName: ORG.alternateName,
    description: ORG.description,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl(ORG.logo) },
    image: absoluteUrl(ORG.image),
    email: ORG.email,
    address: postalAddress,
    geo: { "@type": "GeoCoordinates", ...ORG.geo },
    areaServed: ORG.areaServed.map((name) => ({ "@type": "State", name, containedInPlace: { "@type": "Country", name: "India" } })),
    knowsAbout: ORG.knowsAbout,
    sameAs: ORG.sameAs,
    identifier: [
      { "@type": "PropertyValue", propertyID: "CIN", value: ORG.cin },
      { "@type": "PropertyValue", propertyID: "GSTIN", value: ORG.gst },
    ],
    taxID: ORG.gst,
    currenciesAccepted: "INR",
    contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", email: ORG.email, areaServed: "IN" }],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Loan products",
      itemListElement: Object.keys(LOAN_PRODUCTS).map((slug) => ({
        "@type": "Offer",
        itemOffered: { "@id": `${absoluteUrl(pagePath(slug))}#product` },
      })),
    },
  };
}

function website(): Node {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: SITE_URL,
    name: ORG.name,
    alternateName: ORG.legalName,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

function breadcrumbs(page: Page, url: string, slug: string): Node | null {
  if (slug === "home") return null;
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: pageCrumb(page), item: url },
    ],
  };
}

function loanProduct(page: Page, url: string, slug: string): Node | null {
  const product = LOAN_PRODUCTS[slug];
  if (!product) return null;
  const features = page.blocks.flatMap((b) => (b.type === "FeatureList" ? b.items.map((i) => `${i.title}: ${i.text}`) : []));
  const lists = page.blocks.flatMap((b) => (b.type === "Checklists" ? b.groups : []));
  const eligibility = lists.find((g) => /eligib/i.test(g.heading));
  const documents = lists.find((g) => /document/i.test(g.heading));
  const intro = page.blocks.find((b) => b.type === "RichText");
  return {
    "@type": "LoanOrCredit",
    "@id": `${url}#product`,
    name: product.name,
    alternateName: pageHeading(page),
    description: intro?.type === "RichText" ? intro.paragraphs.join(" ") : page.description,
    url,
    loanType: product.loanType,
    category: product.category,
    currency: "INR",
    provider: { "@id": ORG_ID },
    brand: { "@id": ORG_ID },
    areaServed: ORG.areaServed.map((name) => ({ "@type": "State", name })),
    image: pageImage(page) ? absoluteUrl(pageImage(page)!) : undefined,
    additionalProperty: features.map((f) => ({ "@type": "PropertyValue", name: f.split(":")[0], value: f.slice(f.indexOf(":") + 1).trim() })),
    ...(eligibility && { audience: { "@type": "Audience", audienceType: "Self-employed and salaried individuals in India", description: eligibility.items.join("; ") } }),
    ...(slug === "loan-against-property" && { requiredCollateral: "Property with a clear and marketable title" }),
    ...(documents && { termsOfService: `Documents needed: ${documents.items.join("; ")}. All terms are subject to eligibility and Sahayya Finserve's credit policy.` }),
  };
}

function faqPage(blocks: Block[], url: string): Node | null {
  const items = blocks.flatMap((b) => (b.type === "Faq" ? b.items : []));
  if (items.length === 0) return null;
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: plainText(i.a) },
    })),
  };
}

const CALCULATORS: Partial<Record<Block["type"], string>> = {
  EmiCalculator: "Loan EMI Calculator",
  PrepaymentCalculator: "Loan Prepayment Calculator",
  AprCalculator: "Loan APR Calculator",
};

function calculators(page: Page, url: string): Node[] {
  return page.blocks
    .filter((b) => CALCULATORS[b.type])
    .map((b, i) => ({
      "@type": "WebApplication",
      "@id": `${url}#calculator${i ? `-${i + 1}` : ""}`,
      name: `Sahayya ${CALCULATORS[b.type]}`,
      description: `${page.description} Results are indicative and subject to eligibility.`,
      url,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      provider: { "@id": ORG_ID },
    }));
}

function people(page: Page, url: string): Node[] {
  return page.blocks.flatMap((b) =>
    b.type === "PeopleGrid"
      ? b.people.map((p) => ({
          "@type": "Person",
          name: p.name,
          jobTitle: p.role,
          worksFor: { "@id": ORG_ID },
          image: p.image ? absoluteUrl(p.image.src) : undefined,
          description: p.bio ? plainText(p.bio).slice(0, 500) : undefined,
          mainEntityOfPage: url,
        }))
      : [],
  );
}

function branches(page: Page): Node[] {
  return page.blocks.flatMap((b) =>
    b.type === "BranchLocator"
      ? b.branches.map((br) => ({
          "@type": "FinancialService",
          name: br.name === "Head Office" ? `${ORG.name} – Head Office, Bangalore` : `${ORG.name} – ${br.name} Branch`,
          parentOrganization: { "@id": ORG_ID },
          address: { "@type": "PostalAddress", streetAddress: br.address.replace(/^Sahayya Finserve Private Limited,\s*/, ""), addressRegion: br.state, addressCountry: "IN" },
          geo: { "@type": "GeoCoordinates", latitude: br.lat, longitude: br.lng },
          email: ORG.email,
          image: absoluteUrl(ORG.logo),
        }))
      : [],
  );
}

function webPage(page: Page, url: string, slug: string): Node {
  const type = slug === "contact" ? "ContactPage" : ["about-us", "our-team", "board-of-directors"].includes(slug) ? "AboutPage" : "WebPage";
  const image = pageImage(page);
  const product = LOAN_PRODUCTS[slug];
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: slug === "home" ? page.title : `${page.title} – ${ORG.name}`,
    headline: pageHeading(page),
    description: page.description,
    inLanguage: pageLanguage(page),
    isPartOf: { "@id": SITE_ID },
    about: { "@id": product ? `${url}#product` : ORG_ID },
    publisher: { "@id": ORG_ID },
    ...(image && { primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(image) } }),
    ...(slug !== "home" && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
    ...(product && { mainEntity: { "@id": `${url}#product` } }),
  };
}

/** The same document in other languages, from the page's language links. */
export function languageVersions(page: Page): Record<string, string> | undefined {
  const tabs = page.blocks.find((b) => b.type === "LinkTabs");
  if (tabs?.type !== "LinkTabs") return undefined;
  const codes: Record<string, string> = { English: LANG.en, Hindi: LANG.hi, Kannada: LANG.kn, Tamil: LANG.ta, Telugu: LANG.te, Malayalam: LANG.ml };
  const versions = tabs.items.filter((i) => codes[i.label]).map((i) => [codes[i.label], i.href]);
  if (versions.length < 2) return undefined;
  const english = tabs.items.find((i) => i.label === "English");
  return Object.fromEntries([...versions, ...(english ? [["x-default", english.href]] : [])]);
}

/** The full JSON-LD graph for one page. */
export function pageJsonLd(page: Page, slug: string): Node {
  const url = absoluteUrl(pagePath(slug));
  const nodes = [
    organization(),
    website(),
    webPage(page, url, slug),
    breadcrumbs(page, url, slug),
    loanProduct(page, url, slug),
    faqPage(page.blocks, url),
    ...calculators(page, url),
    ...people(page, url),
    ...branches(page),
  ].filter((n): n is Node => n !== null);
  // Drop empty values so the output stays clean.
  return JSON.parse(JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }));
}
