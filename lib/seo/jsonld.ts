// Structured data (schema.org JSON-LD) for every page, built from the page's own
// blocks. Search engines and AI assistants read it to understand who the company
// is, what each loan product is, the FAQs, the calculators and the branches.
// It only restates what the page already shows: no rates, fees or promises.
import type { Block, Page } from "@/lib/blocks/schemas";
import { absoluteUrl, LOAN_PRODUCTS, ORG, SITE_URL, UNTRANSLATED_PAGES } from "./config";
import { BLOG, isBlogPost, postBlock, readingMinutes, wordCount } from "@/lib/blog";
import { pagePhoto, pageShareImage } from "@/lib/media";
import { pageCrumb, pageHeading, plainText } from "./text";

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const LANG: Record<string, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN", ta: "ta-IN", te: "te-IN", ml: "ml-IN" };

export function pagePath(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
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
  const trail = [
    { name: "Home", item: absoluteUrl("/") },
    ...(isBlogPost(slug) ? [{ name: "Blog", item: absoluteUrl(pagePath(BLOG)) }] : []),
    { name: pageCrumb(page), item: url },
  ];
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })),
  };
}

/** The loan amount and longest tenure, read from the page's own feature text so
 * structured data can never state a figure the page doesn't show. */
function loanTerms(text: string): Node {
  const unit = (u: string) => (/crore/i.test(u) ? 10_000_000 : 100_000);
  const amount = text.match(/₹\s*([\d.]+)\s*(lakhs?|crores?)\s*(?:to|–|-)\s*₹\s*([\d.]+)\s*(lakhs?|crores?)/i);
  const years = text.match(/tenures?[^.]*?up to (\d+) years/i);
  return {
    ...(amount && {
      amount: {
        "@type": "MonetaryAmount",
        currency: "INR",
        minValue: Number(amount[1]) * unit(amount[2]),
        maxValue: Number(amount[3]) * unit(amount[4]),
      },
    }),
    ...(years && { loanTerm: { "@type": "QuantitativeValue", maxValue: Number(years[1]), unitCode: "ANN", unitText: "years" } }),
  };
}

function loanProduct(page: Page, url: string, slug: string): Node | null {
  const product = LOAN_PRODUCTS[slug];
  if (!product) return null;
  const features = page.blocks.flatMap((b) => (b.type === "FeatureList" ? b.items.map((i) => i.text) : []));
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
    image: pagePhoto(page) ? absoluteUrl(pagePhoto(page)!.src) : undefined,
    ...loanTerms(features.join(" ")),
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
          "@id": `${url}#${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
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

// Branches named after something other than their city.
const BRANCH_CITY: Record<string, string> = { "Head Office": "Bangalore", "LB Nagar": "Hyderabad" };

function branches(page: Page, url: string): Node[] {
  return page.blocks.flatMap((b) =>
    b.type === "BranchLocator"
      ? b.branches.map((br) => ({
          "@type": "FinancialService",
          "@id": `${url}#branch-${br.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          url,
          name: br.name === "Head Office" ? `${ORG.name} – Head Office, Bangalore` : `${ORG.name} – ${br.name} Branch`,
          parentOrganization: { "@id": ORG_ID },
          address: { "@type": "PostalAddress", streetAddress: br.address.replace(/^Sahayya Finserve Private Limited,\s*/, ""), addressLocality: BRANCH_CITY[br.name] ?? br.name, addressRegion: br.state, postalCode: br.address.match(/\b\d{6}\b/)?.[0], addressCountry: "IN" },
          geo: { "@type": "GeoCoordinates", latitude: br.lat, longitude: br.lng },
          email: ORG.email,
          image: absoluteUrl(ORG.logo),
        }))
      : [],
  );
}

function article(page: Page, url: string, slug: string): Node | null {
  const post = isBlogPost(slug) && postBlock(page);
  if (!post) return null;
  const cover = pagePhoto(page)?.src;
  const videos = post.sections.flatMap((s) => (s.video ? [s.video] : []));
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.heading,
    description: page.description,
    image: [...(cover ? [cover] : []), pageShareImage(page)].map(absoluteUrl),
    inLanguage: pageLanguage(page),
    datePublished: page.published,
    dateModified: page.updated ?? page.published,
    keywords: page.keywords,
    articleSection: "Blog",
    wordCount: wordCount(post),
    timeRequired: `PT${readingMinutes(post)}M`,
    author: post.author ? { "@type": "Person", name: post.author, worksFor: { "@id": ORG_ID } } : { "@id": ORG_ID },
    citation: post.sources.length ? post.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: absoluteUrl(s.href) })) : undefined,
    video: videos.length
      ? videos.map((v) => ({
          "@type": "VideoObject",
          name: v.label,
          description: v.label,
          contentUrl: absoluteUrl(v.src),
          thumbnailUrl: absoluteUrl(v.poster),
          uploadDate: page.published,
        }))
      : undefined,
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };
}

const WEB_PAGE_TYPE: Record<string, string> = {
  contact: "ContactPage",
  "about-us": "AboutPage",
  "our-team": "AboutPage",
  "board-of-directors": "AboutPage",
  investors: "AboutPage",
  calculator: "CollectionPage",
  blog: "CollectionPage",
  policies: "CollectionPage",
  "investor-relations": "CollectionPage",
};

function webPage(page: Page, url: string, slug: string): Node {
  const type = WEB_PAGE_TYPE[slug] ?? "WebPage";
  const image = pagePhoto(page)?.src;
  const product = LOAN_PRODUCTS[slug];
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: slug === "home" ? page.title : `${page.title} – ${ORG.name}`,
    headline: pageHeading(page),
    description: page.description,
    keywords: page.keywords,
    inLanguage: pageLanguage(page),
    isPartOf: { "@id": SITE_ID },
    about: { "@id": product ? `${url}#product` : ORG_ID },
    publisher: { "@id": ORG_ID },
    ...(image && { primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(image) } }),
    ...(slug !== "home" && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
    ...(product && { mainEntity: { "@id": `${url}#product` } }),
    ...(isBlogPost(slug) && { mainEntity: { "@id": `${url}#article` } }),
  };
}

/** The same document in other languages, from the page's language links. */
export function languageVersions(page: Page, path: string): Record<string, string> | undefined {
  if (UNTRANSLATED_PAGES.includes(path)) return undefined;
  const tabs = page.blocks.find((b) => b.type === "LinkTabs");
  if (tabs?.type !== "LinkTabs") return undefined;
  const codes: Record<string, string> = { English: LANG.en, Hindi: LANG.hi, Kannada: LANG.kn, Tamil: LANG.ta, Telugu: LANG.te, Malayalam: LANG.ml };
  const versions = tabs.items.filter((i) => codes[i.label] && !UNTRANSLATED_PAGES.includes(i.href)).map((i) => [codes[i.label], i.href]);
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
    ...branches(page, url),
    article(page, url, slug),
  ].filter((n): n is Node => n !== null);
  // Drop empty values so the output stays clean.
  return JSON.parse(JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }));
}
