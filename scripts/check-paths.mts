// Content-only check for the draft branch: edits made through Claude may touch
// only content/ and public/. Anything else (components, config, workflows)
// must come from a developer on a separate branch.
// Usage: node scripts/check-paths.mts <base-ref> [head-ref]
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "origin/main";
const head = process.argv[3] ?? "HEAD";
const changed = execFileSync("git", ["diff", "--name-only", `${base}...${head}`], { encoding: "utf8" })
  .split("\n")
  .filter(Boolean);
const allowed = /^(content|public)\//;
const outside = changed.filter((f) => !allowed.test(f));
if (outside.length) {
  console.error(`✗ The draft branch may only change content/ and public/. These files are outside it:\n  ${outside.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ ${changed.length} changed files, all inside content/ or public/`);
