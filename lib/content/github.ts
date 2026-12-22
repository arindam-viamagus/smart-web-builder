// Draft preview (DRAFT_MODE=1): reads content/ live from the draft branch on
// GitHub on every request, so edits show up within seconds without a rebuild.
import "server-only";
import { siteSchema, type Page, type Site } from "@/lib/blocks/schemas";
import { parsePage } from "./parse";

export const isDraftMode = () => process.env.DRAFT_MODE === "1";


function githubConfig() {
  const repo = process.env.GITHUB_REPO;
  const token = process.env.GITHUB_TOKEN;
  const branch = process.env.DRAFT_BRANCH || "draft";
  if (!repo || !token) {
    throw new Error("DRAFT_MODE needs GITHUB_REPO (owner/name) and GITHUB_TOKEN (read-only, contents) set.");
  }
  return { repo, token, branch };
}

async function github(pathname: string, accept = "application/vnd.github+json") {
  const { token } = githubConfig();
  return fetch(`https://api.github.com${pathname}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: accept, "X-GitHub-Api-Version": "2022-11-28" },
    cache: "no-store",
  });
}

/** The draft branch's latest commit. The preview polls this to know when to refresh. */
export async function getDraftCommit(): Promise<{ sha: string; message: string; date: string }> {
  const { repo, branch } = githubConfig();
  const res = await github(`/repos/${repo}/commits/${encodeURIComponent(branch)}`);
  if (!res.ok) throw new Error(`GitHub commit lookup failed: ${res.status}`);
  const json = await res.json();
  return { sha: json.sha, message: json.commit.message, date: json.commit.committer.date };
}

async function getDraftFile(relPath: string): Promise<string | null> {
  const { repo, branch } = githubConfig();
  const res = await github(
    `/repos/${repo}/contents/${relPath.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(branch)}`,
    "application/vnd.github.raw+json",
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read of ${relPath} failed: ${res.status}`);
  return res.text();
}

export async function getDraftPage(slug: string): Promise<Page | null> {
  if (!/^[a-z0-9\-/]+$/.test(slug)) return null;
  const raw = await getDraftFile(`content/pages/${slug}.json`);
  return raw === null ? null : parsePage(raw, `draft: content/pages/${slug}.json`);
}

/** The blog posts on the draft branch right now. */
export async function getDraftBlogSlugs(): Promise<string[]> {
  const { repo, branch } = githubConfig();
  const res = await github(`/repos/${repo}/contents/content/pages/blog?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub listing of blog posts failed: ${res.status}`);
  const files: { name: string }[] = await res.json();
  return files.filter((f) => f.name.endsWith(".json")).map((f) => `blog/${f.name.replace(/\.json$/, "")}`);
}

export async function getDraftSite(): Promise<Site> {
  const raw = await getDraftFile("content/site.json");
  if (raw === null) throw new Error("content/site.json is missing on the draft branch");
  return siteSchema.parse(JSON.parse(raw));
}
