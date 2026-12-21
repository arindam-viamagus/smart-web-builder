#!/usr/bin/env node
// PostToolUse hook: after any edit in content/, re-run the block check and
// hand failures back to Claude so it fixes them before committing.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
const file = String(input.tool_input?.file_path ?? "");
if (!/[\\/]content[\\/].*\.json$/.test(file)) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
try {
  execFileSync("npm", ["run", "-s", "check:blocks"], { cwd: root, stdio: "pipe", encoding: "utf8" });
} catch (e) {
  console.error(`The edit breaks the block rules. Fix it before committing:\n${e.stderr || e.stdout}`);
  process.exit(2);
}
