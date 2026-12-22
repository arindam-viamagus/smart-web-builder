// Turns page content into plain text (for structured data) and Markdown (for
// llms.txt), so search engines and AI assistants read exactly what visitors see.
import type { Block, Page } from "@/lib/blocks/schemas";
import { absoluteUrl } from "./config";

/** Markdown to plain text: drops emphasis, keeps link text, flattens lists and tables. */
export function plainText(md: string): string {
  return md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(^|\W)[*_](\S[^*_]*)[*_](?=\W|$)/g, "$1$2")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\|?\s*:?-{2,}.*$/gm, "")
    .replace(/\s*\|\s*/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Site paths in Markdown links become full addresses, so they work outside the site. */
function absoluteLinks(md: string): string {
  return md.replace(/\]\((\/[^)\s]*)\)/g, (_, p: string) => `](${absoluteUrl(p)})`);
}

const link = (l: { label: string; href: string }) =>
  `[${l.label}](${l.href.startsWith("/") ? absoluteUrl(l.href) : l.href})`;

function blockToMarkdown(b: Block): string {
  switch (b.type) {
    case "Hero":
      return [`## ${b.heading}`, b.body].filter(Boolean).join("\n\n");
    case "HeroCarousel":
      return b.slides.map((s) => [`## ${s.heading}`, s.body].filter(Boolean).join("\n\n")).join("\n\n");
    case "PageHeader":
      return "";
    case "RichText":
      return [b.heading && `## ${b.heading}`, ...b.paragraphs].filter(Boolean).join("\n\n");
    case "Prose":
      return [b.heading && `## ${b.heading}`, absoluteLinks(b.markdown)].filter(Boolean).join("\n\n");
    case "MediaText":
      return [b.heading && `## ${b.heading}`, b.markdown && absoluteLinks(b.markdown)].filter(Boolean).join("\n\n");
    case "ProductCards":
      return [
        b.heading && `## ${b.heading}`,
        b.intro,
        ...b.cards.map((c) =>
          [`### ${c.title}`, c.summary, ...c.points.map((p) => `- ${p}`), c.link && link(c.link)].filter(Boolean).join("\n"),
        ),
      ]
        .filter(Boolean)
        .join("\n\n");
    case "FeatureList":
      return [b.heading && `## ${b.heading}`, b.items.map((i) => `- **${i.title}:** ${i.text}`).join("\n")].filter(Boolean).join("\n\n");
    case "Checklists":
      return b.groups.map((g) => `## ${g.heading.replace(/:$/, "")}\n\n${g.items.map((i) => `- ${i}`).join("\n")}`).join("\n\n");
    case "RateTable":
      return [
        b.heading && `## ${b.heading}`,
        `| ${b.columns.join(" | ")} |\n| ${b.columns.map(() => "---").join(" | ")} |\n${b.rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}`,
        b.note,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "EmiCalculator":
    case "PrepaymentCalculator":
    case "AprCalculator":
      return `_${b.type.replace("Calculator", "")} calculator: an interactive tool on this page. All figures are indicative and subject to eligibility._`;
    case "Faq":
      return [`## ${b.heading}`, b.intro && absoluteLinks(b.intro), ...b.items.map((i) => `### ${i.q}\n\n${absoluteLinks(i.a)}`)]
        .filter(Boolean)
        .join("\n\n");
    case "Cta":
      return [`## ${b.heading}`, b.body, link(b.action)].filter(Boolean).join("\n\n");
    case "ContactDetails":
      return [`## ${b.heading}`, ...b.items.map((i) => `**${i.label}:** ${i.value.replace(/\n/g, ", ")}`)].join("\n\n");
    case "ContactForm":
      return "";
    case "BranchLocator":
      return [`## Branches`, ...b.branches.map((br) => `- **${br.name} (${br.state}):** ${br.address}`)].join("\n");
    case "DocumentList":
      return [
        b.heading && `## ${b.heading}`,
        ...b.groups.map((g) => [g.heading && `### ${g.heading}`, g.items.map((i) => `- ${link(i)}`).join("\n")].filter(Boolean).join("\n\n")),
      ]
        .filter(Boolean)
        .join("\n\n");
    case "LogoGrid":
      return [b.heading && `## ${b.heading}`, b.logos.map((l) => `- ${l.alt}`).join("\n")].filter(Boolean).join("\n\n");
    case "PeopleGrid":
      return [
        b.heading && `## ${b.heading}`,
        ...b.people.map((p) => [`### ${p.name}`, p.role, p.bio && absoluteLinks(p.bio)].filter(Boolean).join("\n\n")),
      ]
        .filter(Boolean)
        .join("\n\n");
    case "ProcessSteps":
      return [
        b.heading && `## ${b.heading}`,
        b.steps.map((s, i) => [`${i + 1}. **${s.title}**`, ...s.details.map((d) => `   - ${d}`), s.note && `   - ${s.note}`].filter(Boolean).join("\n")).join("\n"),
      ]
        .filter(Boolean)
        .join("\n\n");
    case "BuildJourney":
      return [`## ${b.heading}`, b.intro, b.steps.map((s, i) => `${i + 1}. **${s.title}:** ${s.text}`).join("\n")].filter(Boolean).join("\n\n");
    case "BranchMap":
      return [`## ${b.heading}`, b.body, b.states.map((s) => `- **${s.name}:** ${s.places.join(", ")}`).join("\n"), b.action && link(b.action)]
        .filter(Boolean)
        .join("\n\n");
    case "LinkTabs":
      return `Other versions: ${b.items.map(link).join(", ")}`;
    case "BlogPost":
      return [
        b.intro,
        `## Key points\n\n${b.keyPoints.map((p) => `- ${p}`).join("\n")}`,
        ...b.sections.map((s) => `## ${s.heading}\n\n${absoluteLinks(s.markdown)}`),
        b.sources.length > 0 && `## Sources\n\n${b.sources.map((s) => `- ${link(s)}`).join("\n")}`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "BlogList":
      return b.intro ?? "";
    default:
      return "";
  }
}

/** The main heading visitors see on a page. */
export function pageHeading(page: Page): string {
  for (const b of page.blocks) {
    if (b.type === "PageHeader" || b.type === "Hero" || b.type === "BlogPost") return b.heading;
    if (b.type === "HeroCarousel") return b.slides[0].heading;
  }
  return page.title;
}

/** The label the breadcrumb shows for a page. */
export function pageCrumb(page: Page): string {
  const header = page.blocks.find((b) => b.type === "PageHeader");
  return header?.type === "PageHeader" ? (header.crumb ?? header.heading) : pageHeading(page);
}

/** A whole page as Markdown, for AI assistants. */
export function pageToMarkdown(page: Page, url: string): string {
  const body = page.blocks.map(blockToMarkdown).filter((s) => s.trim()).join("\n\n");
  return `# ${pageHeading(page)}\n\nURL: ${url}\n\n> ${page.description}\n\n${body}\n`;
}
