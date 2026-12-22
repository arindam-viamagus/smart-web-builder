// Guardrail check, run in CI and by Claude before every commit.
// 1. Every block in the catalogue has a component, a story and valid examples.
// 2. Every content file (content/site.json, content/pages/**/*.json) uses only
//    catalogue blocks with valid props.
// 3. Every page follows the search rules (lib/seo/check.ts): keywords, titles,
//    descriptions, one main heading, working links.
// 4. Pictures are WebP and videos are WebM, every file used exists, and every page
//    has its sharing picture (lib/media.ts).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { BLOCK_TYPES, blockSchema, pageSchema, siteSchema, type Page, type Site } from "../lib/blocks/schemas.ts";
import { branchMapProblems, listedBranches } from "../lib/blocks/branches.ts";
import { examples } from "../lib/blocks/examples.ts";
import { isWrongFormat, pageShareImage } from "../lib/media.ts";
import { checkSeo } from "../lib/seo/check.ts";

const root = path.resolve(import.meta.dirname, "..");
const errors: string[] = [];

for (const type of BLOCK_TYPES) {
  for (const file of [`${type}.tsx`, `${type}.stories.tsx`]) {
    if (!existsSync(path.join(root, "components/blocks", file))) errors.push(`Missing components/blocks/${file}`);
  }
  const variants = examples[type as keyof typeof examples] ?? {};
  if (Object.keys(variants).length === 0) errors.push(`No examples for ${type} in lib/blocks/examples.ts`);
  for (const [name, ex] of Object.entries(variants)) {
    const r = blockSchema.safeParse(ex);
    if (!r.success) errors.push(`Example ${type}.${name} is invalid:\n${r.error.message}`);
  }
}

function walk(dir: string, keep = (name: string) => name.endsWith(".json")): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full, keep) : keep(name) ? [full] : [];
  });
}

let site: Site | null = null;
const sitePath = path.join(root, "content/site.json");
if (existsSync(sitePath)) {
  const r = siteSchema.safeParse(JSON.parse(readFileSync(sitePath, "utf8")));
  if (!r.success) errors.push(`content/site.json is invalid:\n${r.error.message}`);
  else site = r.data;
}

const validPages = new Map<string, Page>();
const pages = walk(path.join(root, "content/pages"));
for (const file of pages) {
  const rel = path.relative(root, file);
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    errors.push(`${rel} is not valid JSON: ${(e as Error).message}`);
    continue;
  }
  const r = pageSchema.safeParse(json);
  if (!r.success) errors.push(`${rel} breaks the block rules:\n${r.error.message}`);
  else validPages.set(path.relative(path.join(root, "content/pages"), file).split(path.sep).join("/").replace(/\.json$/, ""), r.data);
}

// Links can only be judged once every page has loaded.
if (validPages.size === pages.length) {
  errors.push(...checkSeo(validPages, site, (p) => existsSync(path.join(root, "public", p))));
}

// The branch map takes its pins and addresses from the Contact page.
const contact = validPages.get("contact");
for (const [slug, page] of validPages) {
  for (const b of page.blocks) {
    if (b.type === "BranchMap") errors.push(...branchMapProblems(b, contact ? listedBranches(contact) : []).map((p) => `content/pages/${slug}.json: ${p}`));
  }
}

const publicDir = path.join(root, "public");
for (const file of walk(publicDir, () => true)) {
  const rel = `/${path.relative(publicDir, file).split(path.sep).join("/")}`;
  if (isWrongFormat(rel)) errors.push(`public${rel}: pictures must be WebP and videos WebM. Convert it with npm run media:add, then delete this file`);
}

/** Every picture, video and captions file a piece of content uses. */
function mediaFiles(value: unknown): string[] {
  if (typeof value === "string") return /^\/(images|videos)\/\S+$/.test(value) ? [value] : [];
  return value && typeof value === "object" ? Object.values(value).flatMap(mediaFiles) : [];
}
for (const [where, content] of [["content/site.json", site], ...[...validPages].map(([slug, page]) => [`content/pages/${slug}.json`, page])] as [string, unknown][]) {
  for (const src of new Set(mediaFiles(content))) {
    if (!existsSync(path.join(publicDir, src))) errors.push(`${where}: ${src} doesn't exist in public/`);
  }
}
for (const [slug, page] of validPages) {
  if (!existsSync(path.join(publicDir, pageShareImage(page)))) errors.push(`content/pages/${slug}.json: no sharing picture for its photo; run npm run media:share`);
}

if (errors.length) {
  console.error(`✗ Block check failed (${errors.length}):\n\n${errors.join("\n\n")}`);
  process.exit(1);
}
console.log(`✓ ${BLOCK_TYPES.length} blocks in the catalogue, ${pages.length} content pages valid, search and media checks passed`);
