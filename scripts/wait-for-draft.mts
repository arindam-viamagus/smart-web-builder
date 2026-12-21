// Wait for the draft preview to finish building after a push to `draft`.
// Vercel reports each build to GitHub as a commit status; this polls it.
//
//   npm run wait:draft            waits for the build of the current commit
//
// Exit codes: 0 = draft preview updated, 1 = build failed, 2 = timed out or unknown.
import { execFileSync } from "node:child_process";

const DRAFT_URL = process.env.DRAFT_URL || "https://smart-web-builder-draft.vercel.app";
const CONTEXT = process.env.DRAFT_STATUS_CONTEXT || "Vercel – smart-web-builder-draft";
const TIMEOUT_MS = Number(process.env.DRAFT_WAIT_TIMEOUT_MS || 10 * 60 * 1000);
const INTERVAL_MS = 5000;

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const sha = process.argv[2] || git("rev-parse", "HEAD");
const remote = git("remote", "get-url", "origin");
const repo = remote.match(/github\.com[:/](.+?)(?:\.git)?$/)?.[1];
if (!repo) {
  console.error("✗ Couldn't tell which GitHub repository this is.");
  process.exit(2);
}

function token(): string | undefined {
  if (process.env.GH_TOKEN || process.env.GITHUB_TOKEN) return process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || undefined;
  } catch {
    return undefined;
  }
}
const auth = token();

async function latestState(): Promise<{ state: string; url?: string } | undefined> {
  const res = await fetch(`https://api.github.com/repos/${repo}/commits/${sha}/statuses?per_page=100`, {
    headers: { Accept: "application/vnd.github+json", ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const statuses = (await res.json()) as { context: string; state: string; target_url?: string }[];
  const s = statuses.find((x) => x.context === CONTEXT); // newest first
  return s && { state: s.state, url: s.target_url };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const start = Date.now();
let announced = false;

while (Date.now() - start < TIMEOUT_MS) {
  let s;
  try {
    s = await latestState();
  } catch (e) {
    console.error(`… couldn't read build status (${(e as Error).message}), retrying`);
  }
  if (s?.state === "success") {
    console.log(`✓ Draft preview updated: ${DRAFT_URL}`);
    process.exit(0);
  }
  if (s?.state === "failure" || s?.state === "error") {
    console.error(`✗ Draft build failed. Build log: ${s.url ?? "see Vercel"}`);
    process.exit(1);
  }
  if (!announced) {
    console.log(`… Draft build in progress for ${sha.slice(0, 7)}`);
    announced = true;
  }
  await sleep(INTERVAL_MS);
}
console.error(`✗ Still no finished build after ${Math.round(TIMEOUT_MS / 60000)} minutes.`);
process.exit(2);
