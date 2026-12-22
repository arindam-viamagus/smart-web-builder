// Search checks for every page, run by scripts/check-blocks.mts (after each content
// edit, before each commit and in CI). The rules are explained in the `seo` skill.
import type { Page, Site } from "../blocks/schemas.ts";

const BRAND = "Sahayya Finserve";
const HEADERS = ["PageHeader", "Hero", "HeroCarousel"];
const SMALL_WORDS = new Set(["a", "an", "and", "the", "for", "in", "of", "or", "to", "with", "your"]);

/** Lowercase words without small words or a plural "s", so "Home Loans" matches "home loan". */
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((w) => w && !SMALL_WORDS.has(w))
    .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));

const covers = (text: string, phrase: string) => {
  const have = new Set(words(text));
  return words(phrase).every((w) => have.has(w));
};

/** Every address a piece of content links to: `href` fields and Markdown links. */
function links(value: unknown): string[] {
  if (typeof value === "string") return [...value.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
  if (Array.isArray(value)) return value.flatMap(links);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => (k === "href" && typeof v === "string" ? [v] : links(v)));
  }
  return [];
}

export function checkSeo(pages: Map<string, Page>, site: Site | null, publicFileExists: (path: string) => boolean): string[] {
  const errors: string[] = [];
  const seen = { title: new Map<string, string>(), description: new Map<string, string>(), "main keyword": new Map<string, string>() };
  const linked = new Set<string>(["home"]);

  const checkLinks = (where: string, content: unknown, self?: string) => {
    for (const href of links(content)) {
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      const path = decodeURIComponent(href.split(/[?#]/)[0]);
      const slug = path.replace(/^\/|\/$/g, "") || "home";
      if (pages.has(slug)) {
        if (slug !== self) linked.add(slug);
      } else if (!publicFileExists(path)) errors.push(`${where}: the link ${href} goes nowhere`);
    }
  };

  if (site) checkLinks("content/site.json", site);

  for (const [slug, page] of pages) {
    const where = `content/pages/${slug}.json`;
    const add = (message: string) => errors.push(`${where}: ${message}`);
    checkLinks(where, page.blocks, slug);

    const main = page.keywords?.[0];
    for (const [kind, value] of [["title", page.title], ["description", page.description], ["main keyword", main]] as const) {
      if (!value) continue;
      const other = seen[kind].get(value.toLowerCase());
      if (other) add(`same ${kind} as ${other}; each page needs its own`);
      else seen[kind].set(value.toLowerCase(), slug);
    }

    const fullTitle = slug === "home" ? page.title : `${page.title} – ${BRAND}`;
    if (fullTitle.length > 65) add(`title is ${fullTitle.length} characters with "– ${BRAND}" added; keep it to 65 so search results don't cut it`);
    if (page.description.length < 70 || page.description.length > 160) add(`description is ${page.description.length} characters; aim for 70 to 160`);

    const headers = page.blocks.filter((b) => HEADERS.includes(b.type));
    if (headers.length !== 1 || headers[0] !== page.blocks[0]) add("needs exactly one PageHeader or Hero, as the first section (it is the page's main heading)");

    if (!main) {
      add("needs `keywords`: the phrases people search for, most important first");
    } else {
      if (!covers(fullTitle, main)) add(`title should contain the main keyword "${main}"`);
      if (!covers(page.description, main)) add(`description should contain the main keyword "${main}"`);
      const first = page.blocks[0];
      const heading = first.type === "HeroCarousel" ? first.slides[0].heading : "heading" in first ? (first.heading ?? "") : "";
      if (!page.keywords!.some((k) => covers(`${heading} ${BRAND}`, k))) add("the main heading should contain one of the page's keywords");
    }

    if (slug.startsWith("articles/") && !page.published) add("articles need a `published` date (YYYY-MM-DD)");
  }

  for (const slug of pages.keys()) {
    if (!linked.has(slug)) errors.push(`content/pages/${slug}.json: nothing links to this page; add a link from a related page or the menu`);
  }
  return errors;
}
