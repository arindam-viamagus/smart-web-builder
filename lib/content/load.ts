// Loads published page content: JSON files in content/, read at build time and cached.
// The draft preview reads the same files from GitHub instead (see ./github.ts).
import "server-only";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { siteSchema, type Page, type Site } from "@/lib/blocks/schemas";
import { parsePage } from "./parse";

export function slugToSegments(slug: string): string[] {
  return slug === "home" ? [] : slug.split("/");
}

export function segmentsToSlug(segments: string[] | undefined): string {
  return !segments || segments.length === 0 ? "home" : segments.join("/");
}

/* ---------- Published: local files ---------- */

// Only runs at build time (generateStaticParams). The ignore comments stop the
// bundler tracing the whole repo (public/ included) into the server function.
async function listLocalPageSlugs(dir = path.join(process.cwd(), "content", "pages"), prefix = ""): Promise<string[]> {
  const entries = await readdir(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
  const slugs: string[] = [];
  for (const e of entries) {
    if (e.isDirectory()) slugs.push(...(await listLocalPageSlugs(path.join(/*turbopackIgnore: true*/ dir, e.name), `${prefix}${e.name}/`)));
    else if (e.name.endsWith(".json")) slugs.push(prefix + e.name.replace(/\.json$/, ""));
  }
  return slugs.sort();
}

export async function getPublishedSlugs(): Promise<string[]> {
  "use cache";
  return listLocalPageSlugs();
}

export async function getPublishedPage(slug: string): Promise<Page | null> {
  "use cache";
  if (!/^[a-z0-9\-/]+$/.test(slug)) return null;
  const file = path.join(process.cwd(), "content", "pages", `${slug}.json`);
  try {
    return parsePage(await readFile(file, "utf8"), `content/pages/${slug}.json`);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function getPublishedSite(): Promise<Site> {
  "use cache";
  const raw = await readFile(path.join(process.cwd(), "content", "site.json"), "utf8");
  return siteSchema.parse(JSON.parse(raw));
}
