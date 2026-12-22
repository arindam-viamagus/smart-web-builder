// Guardrail check, run in CI and by Claude before every commit.
// 1. Every block in the catalogue has a component, a story and valid examples.
// 2. Every content file (content/site.json, content/pages/**/*.json) uses only
//    catalogue blocks with valid props.
// 3. Every page follows the search rules (lib/seo/check.ts): keywords, titles,
//    descriptions, one main heading, working links.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { BLOCK_TYPES, blockSchema, pageSchema, siteSchema, type Page, type Site } from "../lib/blocks/schemas.ts";
import { examples } from "../lib/blocks/examples.ts";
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

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : name.endsWith(".json") ? [full] : [];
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

if (errors.length) {
  console.error(`✗ Block check failed (${errors.length}):\n\n${errors.join("\n\n")}`);
  process.exit(1);
}
console.log(`✓ ${BLOCK_TYPES.length} blocks in the catalogue, ${pages.length} content pages valid, search checks passed`);
