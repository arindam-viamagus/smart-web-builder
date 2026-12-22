// Wait for the draft preview or the live site to finish updating.
// Vercel reports each build to GitHub as a commit status; this polls it.
//
//   npm run wait:draft            waits for the draft build of the current commit
//   npm run wait:live [-- <tag>]  waits for a publish or rollback: the Release job that
//                                 merges it into main, then the live Vercel build of main.
//                                 Without a tag it follows the newest publish/rollback.
//
// Exit codes: 0 = updated, 1 = failed, 2 = timed out or unknown,
// 3 = GitHub refused to show the status (the build itself may be fine).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const TARGETS = {
  draft: { url: "https://smart-web-builder-draft.vercel.app", context: "Vercel – smart-web-builder-draft", name: "Draft preview" },
  live: { url: "https://smart-web-builder.vercel.app", context: "Vercel – smart-web-builder", name: "Live site" },
} as const;

const [which, arg] = process.argv.slice(2) as [keyof typeof TARGETS, string | undefined];
const target = TARGETS[which];
if (!target) fail("Say draft or live.", 2);

const TIMEOUT_MS = Number(process.env.DEPLOY_WAIT_TIMEOUT_MS || 10 * 60 * 1000);
const INTERVAL_MS = 5000;
const MAX_REFUSED = 4;
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const repo = git("remote", "get-url", "origin").match(/github\.com[:/](.+?)(?:\.git)?$/)?.[1];
if (!repo) fail("Couldn't tell which GitHub repository this is.", 2);

function fail(msg: string, code = 1): never {
  console.error(`✗ ${msg}`);
  process.exit(code);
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

// The GitHub CLI goes first: in a Claude cloud session GitHub is only reachable, signed in,
// through the session's proxy. gh uses that proxy; Node's fetch doesn't, and gets a 401.
function viaGh<T>(path: string): T | undefined {
  try {
    const out = execFileSync("gh", ["api", `repos/${repo}/${path}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 30_000,
      maxBuffer: 50 * 1024 * 1024,
    });
    return JSON.parse(out) as T;
  } catch {
    return undefined; // gh is missing, signed out or failed: use fetch
  }
}

class AccessError extends Error {}

async function api<T>(path: string): Promise<T> {
  const fromGh = viaGh<T>(path);
  if (fromGh !== undefined) return fromGh;
  const res = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
    signal: AbortSignal.timeout(30_000),
  });
  if ([401, 403, 404].includes(res.status)) throw new AccessError(`GitHub answered ${res.status}`);
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return (await res.json()) as T;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const start = Date.now();
const timeLeft = () => Date.now() - start < TIMEOUT_MS;

// Poll fn until it returns a value; it returns undefined while still waiting.
async function poll<T>(fn: () => Promise<T | undefined>): Promise<T> {
  let refused = 0;
  while (timeLeft()) {
    try {
      const v = await fn();
      refused = 0;
      if (v !== undefined) return v;
    } catch (e) {
      refused = e instanceof AccessError ? refused + 1 : 0;
      // Waiting longer won't help, and the build may already be done.
      if (refused >= MAX_REFUSED) {
        fail(`Can't read the build status (${(e as Error).message}). This says nothing about the build itself.`, 3);
      }
      console.error(`… couldn't read status (${(e as Error).message}), retrying`);
    }
    await sleep(INTERVAL_MS);
  }
  fail(`Still not finished after ${Math.round(TIMEOUT_MS / 60000)} minutes.`, 2);
}

type Run = { head_branch: string; head_sha: string; status: string; conclusion: string | null; html_url: string; path: string };

// The commit that asked for this publish or rollback, if it was asked for from this checkout.
function requestCommit(tag: string): string | undefined {
  try {
    if (JSON.parse(readFileSync("release-request.json", "utf8")).tag !== tag) return undefined;
    return git("log", "-1", "--format=%H", "--", "release-request.json");
  } catch {
    return undefined;
  }
}

// Live: first wait for the release job of the publish/rollback to finish.
if (which === "live") {
  const asked = arg && requestCommit(arg);
  let announced = false;
  const run = await poll(async () => {
    const { workflow_runs } = await api<{ workflow_runs: Run[] }>("actions/runs?event=push&per_page=30");
    const releases = workflow_runs.filter(
      (r) =>
        (r.path.endsWith("/release-request.yml") && (arg ? r.head_sha === asked : true)) ||
        (r.path.endsWith("/release.yml") && (arg ? r.head_branch === arg : /^(v\d+|rollback\/)/.test(r.head_branch))),
    );
    const r = releases[0]; // newest first
    if (!r) return undefined;
    if (!announced) {
      console.log(`… Release ${arg ?? r.head_branch}: running checks before it goes live`);
      announced = true;
    }
    return r.status === "completed" ? r : undefined;
  });
  if (run.conclusion !== "success") {
    fail(`The release job for ${arg ?? run.head_branch} failed, so the live site was not changed. Details: ${run.html_url}`);
  }
}

// Which commit to follow: the current commit for draft, the new tip of main for live.
const sha = which === "draft" ? arg || git("rev-parse", "HEAD") : (await api<{ sha: string }>("commits/main")).sha;

let announced = false;
const status = await poll(async () => {
  const statuses = await api<{ context: string; state: string; target_url?: string }[]>(
    `commits/${sha}/statuses?per_page=100`,
  );
  const s = statuses.find((x) => x.context === target.context); // newest first
  if (s && s.state !== "pending") return s;
  if (!announced) {
    console.log(`… ${target.name} build in progress for ${sha.slice(0, 7)}`);
    announced = true;
  }
  return undefined;
});

if (status.state === "success") {
  console.log(`✓ ${target.name} updated: ${target.url}`);
  process.exit(0);
}
fail(`${target.name} build failed. Build log: ${status.target_url ?? "see Vercel"}`);
