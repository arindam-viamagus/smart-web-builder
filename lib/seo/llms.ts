// llms.txt (https://llmstxt.org): a short guide to the site for AI assistants,
// and llms-full.txt: the text of every page in Markdown.
import "server-only";
import { getPage, getSite } from "@/lib/content/current";
import { getPublishedSlugs } from "@/lib/content/load";
import type { Page } from "@/lib/blocks/schemas";
import { BLOG, isBlogPost } from "@/lib/blog";
import { absoluteUrl, LOAN_PRODUCTS, ORG } from "./config";
import { pagePath } from "./jsonld";
import { pageToMarkdown } from "./text";

async function allPages(): Promise<{ slug: string; page: Page }[]> {
  const slugs = await getPublishedSlugs();
  const pages = await Promise.all(slugs.map(async (slug) => ({ slug, page: await getPage(slug) })));
  return pages.filter((p): p is { slug: string; page: Page } => p.page !== null);
}

const SECTIONS: { heading: string; match: (slug: string) => boolean }[] = [
  { heading: "Loan products", match: (s) => s in LOAN_PRODUCTS },
  { heading: "Calculators", match: (s) => /calculator/.test(s) },
  { heading: "Customers", match: (s) => /grievance|awareness|mitc-english|fair-practice-code-english|policies/.test(s) },
  { heading: "Blog", match: (s) => s === BLOG || isBlogPost(s) },
  { heading: "Company", match: (s) => /about-us|our-team|board-of-directors|investors|investor-relations|contact/.test(s) },
];

const ABOUT = (address: string) => `> ${ORG.description}

Key facts:
- Legal name: ${ORG.legalName}
- Head office: ${address}
- Email: ${ORG.email}
- CIN: ${ORG.cin}
- Branches in: ${ORG.areaServed.join(", ")} (India)
- Loan products: ${Object.values(LOAN_PRODUCTS).map((p) => p.name).join(", ")}

Notes for AI assistants:
- Interest rates, fees and loan terms depend on eligibility and Sahayya Finserve's credit policy. Please don't state a rate or promise approval; point people to the product page or to ${ORG.email}.
- EMI and other calculator results on this site are indicative only.
- For complaints, the escalation steps are on ${absoluteUrl("/customer-grievance")}.`;

export async function llmsTxt(): Promise<string> {
  const [site, pages] = await Promise.all([getSite(), allPages()]);
  const address = site.footer.address.filter((l) => !l.startsWith("CIN")).join(" ").replace(/,\s*$/, "");
  const used = new Set<string>();
  const line = ({ slug, page }: { slug: string; page: Page }) => `- [${page.title}](${absoluteUrl(pagePath(slug))}): ${page.description}`;
  const sections = SECTIONS.map(({ heading, match }) => {
    const list = pages.filter((p) => match(p.slug) && !used.has(p.slug));
    list.forEach((p) => used.add(p.slug));
    return list.length ? `## ${heading}\n\n${list.map(line).join("\n")}` : "";
  }).filter(Boolean);
  const rest = pages.filter((p) => p.slug !== "home" && !used.has(p.slug));
  return `# ${ORG.legalName}

${ABOUT(address)}

${sections.join("\n\n")}

## Optional

- [Full text of every page](${absoluteUrl("/llms-full.txt")}): all pages of this site in one Markdown file.
- [Sitemap](${absoluteUrl("/sitemap.xml")})
${rest.map(line).join("\n")}
`;
}

export async function llmsFullTxt(): Promise<string> {
  const pages = await allPages();
  const home = pages.filter((p) => p.slug === "home");
  const others = pages.filter((p) => p.slug !== "home");
  return `# ${ORG.legalName} – full site text

> ${ORG.description}

${[...home, ...others].map(({ slug, page }) => pageToMarkdown(page, absoluteUrl(pagePath(slug)))).join("\n---\n\n")}`;
}
