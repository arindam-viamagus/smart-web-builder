// Works out what is under the pointer on the draft preview and describes it in
// a form Claude can act on: the component, the files behind it and an XPath.

const SOURCE = "[data-component], [data-block]";

// Components that don't live in components/ui/<Name>.tsx.
const FILES: Record<string, string> = {
  SiteHeader: "components/site/SiteHeader.tsx",
  SiteFooter: "components/site/SiteFooter.tsx",
  DesktopNav: "components/site/SiteNav.tsx",
  MobileNav: "components/site/SiteNav.tsx",
  ButtonLink: "components/blocks/ButtonLink.tsx",
  RangeField: "components/ui/CalculatorParts.tsx",
  TenureUnit: "components/ui/CalculatorParts.tsx",
  CalculatorShell: "components/ui/CalculatorParts.tsx",
  Result: "components/ui/CalculatorParts.tsx",
};

export type Target = { el: Element; text: Text | null };

export type Description = {
  /** Component names from the section inwards, e.g. ["Faq", "Markdown"]. */
  components: string[];
  tag: string;
  snippet: string;
  /** One line, e.g. [Faq #4 · home] <h3> "How do I prepay?" */
  short: string;
  /** Everything Claude needs, over several lines, as a Markdown code block. */
  full: string;
};

/** Fenced with more backticks than the text contains, so nothing in it can end the block early. */
function codeBlock(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return `${fence}text\n${text}\n${fence}`;
}

const REPOSITORY = "arindam-viamagus/smart-web-builder";

const newSessionPrompt = ({ full }: Description) =>
  encodeURIComponent(`My request: \n\nIt is about this part of the draft preview:\n\n${full}`);

/**
 * Opens a new Claude cloud session with the selection filled in; the person adds
 * their request and sends it. Parameters: https://code.claude.com/docs/en/web-quickstart
 * ("Pre-fill sessions"). It can't choose a branch; CLAUDE.md tells Claude to switch to the draft.
 */
export const newSessionUrl = (info: Description) =>
  `https://claude.ai/code?prompt=${newSessionPrompt(info)}&repositories=${encodeURIComponent(REPOSITORY)}`;

/**
 * The same in the Claude desktop app. Its links can't select a repository or a cloud
 * session, so the person picks those: https://support.claude.com/en/articles/14729294
 */
export const desktopSessionUrl = (info: Description) => `claude://code/new?q=${newSessionPrompt(info)}`;

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max).trimEnd()}…` : s);

function textAt(el: Element, x: number, y: number): Text | null {
  const range = document.createRange();
  for (const node of el.childNodes) {
    if (!(node instanceof Text) || !node.data.trim()) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return node;
    }
  }
  return null;
}

const ownText = (el: Element) =>
  [...el.childNodes].find((n): n is Text => n instanceof Text && n.data.trim() !== "") ?? null;

function isPainted(el: Element) {
  const { backgroundColor, backgroundImage } = getComputedStyle(el);
  return backgroundImage !== "none" || !/^(transparent|rgba\(.*, 0\))$/.test(backgroundColor);
}

function outermostSvg(svg: Element): Element {
  const outer = svg.parentElement?.closest("svg");
  return outer ? outermostSvg(outer) : svg;
}

/** The smallest useful thing at a point: a piece of text, a picture, a control or a box. */
export function targetAt(x: number, y: number): Target | null {
  const stack = document.elementsFromPoint(x, y);
  const top = stack[0];
  if (!top || top === document.documentElement || top === document.body || top.closest("[data-draft-layer]")) return null;

  // Cards stretch an invisible link over their text, so look through anything
  // unpainted in the same section before settling for the top element.
  const scope = top.closest("dialog, [data-block], header, footer, aside") ?? document.body;
  for (const el of stack) {
    if (!scope.contains(el)) break;
    if (el.localName === "svg") continue; // its empty area; a drawn shape is a child of it
    const svg = el.closest("svg");
    if (svg) return { el: outermostSvg(svg), text: null };
    if (el.matches("img, video, input, select, textarea")) return { el, text: null };
    const text = textAt(el, x, y);
    if (text) return { el, text };
    if (isPainted(el)) break;
  }
  return { el: top, text: ownText(top) };
}

function step(el: Element): string {
  const name = el.localName;
  const same = [...(el.parentElement?.children ?? [])].filter((c) => c.localName === name);
  const at = same.length > 1 ? `[${same.indexOf(el) + 1}]` : "";
  // SVG elements are in their own namespace, so a plain name would not match them.
  return el instanceof HTMLElement ? `${name}${at}` : `*[name()='${name}']${at}`;
}

/** Starts at the section when there is one, so it survives changes elsewhere on the page. */
function xpathOf({ el, text }: Target): string {
  const steps: string[] = [];
  let root = "";
  for (let node: Element | null = el; node; node = node.parentElement) {
    const index = node.getAttribute("data-block-index");
    if (index) {
      root = `//section[@data-block-index='${index}']`;
      break;
    }
    steps.unshift(step(node));
  }
  let path = [root, ...steps].join("/");
  if (text) {
    const all = [...el.childNodes].filter((n) => n instanceof Text);
    path += all.length > 1 ? `/text()[${all.indexOf(text) + 1}]` : "/text()";
  }
  return path;
}

function imageFile(el: Element): string {
  if (!(el instanceof HTMLImageElement)) return "";
  const url = new URL(el.currentSrc || el.src, location.href);
  return url.searchParams.get("url") ?? url.pathname; // next/image keeps the original in ?url=
}

export function describe(target: Target): Description {
  const { el, text } = target;
  const block = el.closest<HTMLElement>("[data-block]");
  const page = block?.dataset.page ?? (location.pathname.replace(/^\/|\/$/g, "") || "home");

  const components: { name: string; file: string }[] = [];
  for (let n = el.closest<HTMLElement>(SOURCE); n; n = n.parentElement?.closest<HTMLElement>(SOURCE) ?? null) {
    const name = n.dataset.component ?? n.dataset.block!;
    const file = n.dataset.component ? (FILES[name] ?? `components/ui/${name}.tsx`) : `components/blocks/${name}.tsx`;
    components.unshift({ name, file });
  }

  const tag = el.localName;
  const image = imageFile(el);
  const words = clean(el instanceof HTMLElement ? el.innerText : "");
  const label = clean(el.getAttribute("alt") || el.getAttribute("aria-label") || "");
  const snippet = clip(words || label || image, 80);

  const where = block
    ? `[${block.dataset.block} #${block.dataset.blockIndex} · ${page}]`
    : `[${components[0]?.name ?? "Page"} · ${page}]`;
  const short = `${where} <${tag}>${snippet ? ` "${snippet}"` : ""}`;

  const lines = [short];
  if (components.length) {
    lines.push(`Component: ${[...components].reverse().map((c) => `${c.name} (${c.file})`).join(", inside ")}`);
  }
  const search = text ? `, search for "${clip(clean(text.data), 200)}"` : image ? `, search for "${image}"` : "";
  if (block) {
    lines.push(`Content: content/pages/${page}.json, blocks[${Number(block.dataset.blockIndex) - 1}]${search}`);
  } else if (components.length) {
    lines.push(`Content: content/site.json${search}`);
  }
  const href = el.closest("a")?.getAttribute("href");
  if (href) lines.push(`Link: ${href}`);
  lines.push(`XPath: ${xpathOf(target)}`);

  return { components: components.map((c) => c.name), tag, snippet, short, full: codeBlock(lines.join("\n")) };
}
