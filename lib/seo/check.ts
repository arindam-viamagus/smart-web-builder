// Search checks for every page, run by scripts/check-blocks.mts (after each content
// edit, before each commit and in CI). The rules are explained in the `seo` skill.
import type { Page, Site } from "../blocks/schemas.ts";
import { BLOG, isBlogPost } from "../blog.ts";

const BRAND = "Sahayya Finserve";
const HEADERS = ["PageHeader", "Hero", "HeroCarousel", "BlogPost"];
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
    if (headers.length !== 1 || headers[0] !== page.blocks[0]) add("needs exactly one PageHeader, Hero or BlogPost, as the first section (it is the page's main heading)");

    if (!main) {
      add("needs `keywords`: the phrases people search for, most important first");
    } else {
      if (!covers(fullTitle, main)) add(`title should contain the main keyword "${main}"`);
      if (!covers(page.description, main)) add(`description should contain the main keyword "${main}"`);
      const first = page.blocks[0];
      const heading = first.type === "HeroCarousel" ? first.slides[0].heading : "heading" in first ? (first.heading ?? "") : "";
      if (!page.keywords!.some((k) => covers(`${heading} ${BRAND}`, k))) add("the main heading should contain one of the page's keywords");
    }

    // Every blog post has the same layout; see the `add-blog-post` skill.
    const types = page.blocks.map((b) => b.type);
    if (isBlogPost(slug)) {
      if (!page.published) add("blog posts need a `published` date (YYYY-MM-DD)");
      if (types[0] !== "BlogPost") add("a blog post starts with the BlogPost block");
      if (types.at(-2) !== "ProductCards" || types.at(-1) !== "Cta") add("a blog post ends with ProductCards (related pages), then a Cta");
    } else if (types.includes("BlogPost")) add("the BlogPost block is only for pages in content/pages/blog/");
    if (types.includes("BlogList") !== (slug === BLOG)) add("the BlogList block belongs on content/pages/blog.json, and only there");
  }

  // The Blog page and its menu link exist exactly when there are posts to list.
  const posts = [...pages.keys()].filter(isBlogPost);
  const inMenu = site ? links(site.nav).includes(`/${BLOG}`) : true;
  if (posts.length > 0) {
    if (!pages.has(BLOG)) errors.push("There are blog posts but no Blog page; add content/pages/blog.json (see the `add-blog-post` skill)");
    else posts.forEach((slug) => linked.add(slug));
    if (!inMenu) errors.push("There are blog posts but no /blog link in the menu; add it to nav in content/site.json");
  } else if (pages.has(BLOG)) errors.push("The Blog page has no posts to list; remove content/pages/blog.json and its menu link");

  for (const slug of pages.keys()) {
    if (!linked.has(slug)) errors.push(`content/pages/${slug}.json: nothing links to this page; add a link from a related page or the menu`);
  }
  return errors;
}
