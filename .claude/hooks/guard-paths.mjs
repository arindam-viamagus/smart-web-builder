#!/usr/bin/env node
// PreToolUse hook: warns (never blocks) when an edit goes outside content/ and public/.
// Developers create an (ignored) `.sahaya-dev` file in the repo root to silence this.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
if (existsSync(path.join(root, ".sahaya-dev"))) process.exit(0);

const file = input.tool_input?.file_path || input.tool_input?.notebook_path;
if (!file) process.exit(0);
const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join("/");

if (/^(content|public)\//.test(rel) && !rel.includes("..")) process.exit(0);

console.log(
  JSON.stringify({
    systemMessage: `Warning: "${rel}" is a code or design file, not page content. Check the draft preview before publishing.`,
  }),
);
