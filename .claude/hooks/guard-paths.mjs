#!/usr/bin/env node
// PreToolUse hook: site-owner sessions may only edit content/ and public/.
// Developers create an (ignored) `.sahaya-dev` file in the repo root to lift this.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
if (existsSync(path.join(root, ".sahaya-dev"))) process.exit(0);

const file = input.tool_input?.file_path || input.tool_input?.notebook_path;
if (!file) process.exit(0);
const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join("/");

if (/^(content|public)\//.test(rel) && !rel.includes("..")) process.exit(0);

console.error(
  `Blocked: "${rel}" is outside content/ and public/. Site edits may only change page content and images. ` +
    `If this request needs a design or code change, tell the person it needs the web team and log it in content/requests.md.`,
);
process.exit(2);
