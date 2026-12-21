// Release commands Claude runs for the site owner. Plain git only, so they work
// in a Claude Code cloud session as well as on a developer machine.
//
//   publish "<plain-English note>"  tag the draft as the next version; CI merges it to main (live)
//   versions                        list published versions with their notes
//   rollback <vN>                   ask CI to restore the live site to version vN
//   discard-draft                   throw away unpublished draft edits
import { execFileSync } from "node:child_process";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: "inherit" });
const DRAFT = process.env.DRAFT_BRANCH || "draft";

function fail(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

function versionTags(): string[] {
  git("fetch", "--tags", "--quiet", "origin");
  return git("tag", "-l", "v*", "--sort=-v:refname").split("\n").filter((t) => /^v\d+$/.test(t));
}

function requireCleanDraft() {
  if (git("rev-parse", "--abbrev-ref", "HEAD") !== DRAFT) fail(`Switch to the ${DRAFT} branch first.`);
  if (git("status", "--porcelain")) fail("There are uncommitted edits. Commit them to the draft first.");
}

const [cmd, ...rest] = process.argv.slice(2);

switch (cmd) {
  case "publish": {
    const note = rest.join(" ").trim();
    if (!note) fail('Give a short note, e.g. publish "New FAQ, rate table updated"');
    requireCleanDraft();
    run("npm", ["run", "-s", "check"]);
    run("git", ["push", "origin", DRAFT]);
    const latest = versionTags()[0];
    const next = `v${latest ? Number(latest.slice(1)) + 1 : 1}`;
    git("tag", "-a", next, "-m", note);
    run("git", ["push", "origin", next]);
    console.log(`✓ ${next} sent for publishing: "${note}". The live site updates once checks pass (about 1–2 minutes).`);
    break;
  }
  case "versions": {
    const tags = versionTags();
    if (!tags.length) console.log("Nothing has been published yet.");
    for (const t of tags) {
      const date = git("log", "-1", "--format=%cs", t);
      const note = git("tag", "-l", t, "--format=%(contents:subject)");
      console.log(`${t.padEnd(5)} ${date}  ${note}`);
    }
    break;
  }
  case "rollback": {
    const target = rest[0];
    if (!target || !/^v\d+$/.test(target)) fail("Say which version, e.g. rollback v2. Run versions to see them.");
    if (!versionTags().includes(target)) fail(`${target} doesn't exist. Run versions to see them.`);
    const tag = `rollback/${target}/${Date.now()}`;
    git("tag", tag, target);
    run("git", ["push", "origin", tag]);
    console.log(`✓ Asked to roll the live site back to ${target} (tag ${tag}). It updates once checks pass (about 1–2 minutes).`);
    break;
  }
  case "discard-draft": {
    if (git("rev-parse", "--abbrev-ref", "HEAD") !== DRAFT) fail(`Switch to the ${DRAFT} branch first.`);
    git("fetch", "--quiet", "origin", "main");
    git("reset", "--hard", "origin/main");
    run("git", ["push", "--force-with-lease", "origin", DRAFT]);
    console.log("✓ The draft now matches the live site again.");
    break;
  }
  default:
    fail("Commands: publish <note> | versions | rollback <vN> | discard-draft");
}
