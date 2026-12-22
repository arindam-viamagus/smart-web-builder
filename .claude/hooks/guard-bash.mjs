#!/usr/bin/env node
// PreToolUse hook for Bash: stop commands that would bypass the publish flow,
// and warn about ones that may change code files.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
if (existsSync(path.join(root, ".sahaya-dev"))) process.exit(0);

const cmd = String(input.tool_input?.command ?? "");
const rules = [
  [/git\s+push\b[^|;&]*\bmain\b/, "Pushing to main directly is not allowed. Use the publish skill."],
  [/git\s+push\b[^|;&]*(--force(?!-with-lease)|\s-f\b)/, "Force-pushing is not allowed. Use `npm run discard-draft` to reset the draft."],
  [/git\s+(checkout|switch)\b[^|;&]*\bmain\b/, "Stay on the draft branch; main is only changed by the publish flow."],
  [/git\s+(commit|merge|rebase)\b.*--no-verify/, "Skipping checks is not allowed."],
];
for (const [re, msg] of rules) {
  if (re.test(cmd)) {
    console.error(`Blocked: ${msg}`);
    process.exit(2);
  }
}

// Changing code files is allowed, with a warning.
const codeChanges = [
  /(^|[;&|]\s*)(sed|perl|tee|cp|mv|rm)\b[^|;&]*\b(components|lib|app|scripts|\.github|\.claude)\//,
  />\s*(components|lib|app|scripts|\.github|\.claude)\//,
];
if (codeChanges.some((re) => re.test(cmd))) {
  console.log(
    JSON.stringify({
      systemMessage: "Warning: this command may change code or design files, not page content. Check the draft preview before publishing.",
    }),
  );
}
process.exit(0);
