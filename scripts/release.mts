// Release commands Claude runs for the site owner. Plain git only, so they work
// in a Claude Code cloud session as well as on a developer machine.
//
// Publish and rollback commit release-request.json to the draft; CI
// (.github/workflows/release-request.yml) does the rest and creates the version tag.
// Cloud sessions can push branches but not tags, so don't push tags from here.
//
//   publish "<plain-English note>"  CI merges the draft into main (live) as the next version
//   versions                        list published versions with their notes
//   rollback <vN>                   ask CI to restore the live site to version vN
//   discard-draft                   throw away unpublished draft edits
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: "inherit" });
const DRAFT = "draft"; // release-request.yml listens on this branch
const REQUEST = "release-request.json";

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
  git("fetch", "--quiet", "origin", DRAFT);
  if (git("rev-list", "--count", "HEAD..FETCH_HEAD") !== "0") fail("The draft has newer edits on GitHub. Run git pull --no-rebase --no-edit origin draft first.");
}

// `at` makes a repeated request (after failed checks) a new change, so CI runs again.
function request(tag: string, note: string, message: string) {
  writeFileSync(REQUEST, JSON.stringify({ tag, note, at: new Date().toISOString() }, null, 2) + "\n");
  git("add", REQUEST);
  git("commit", "-m", message);
  try {
    run("git", ["push", "origin", DRAFT]);
  } catch {
    // Take the request back, or a later push of ordinary edits would carry it out.
    git("reset", "--keep", "HEAD~1");
    fail("GitHub refused the request, so nothing was sent and the live site is unchanged.");
  }
}

const [cmd, ...rest] = process.argv.slice(2);

switch (cmd) {
  case "publish": {
    const note = rest.join(" ").trim();
    if (!note) fail('Give a short note, e.g. publish "New FAQ, rate table updated"');
    requireCleanDraft();
    run("npm", ["run", "-s", "check"]);
    const latest = versionTags()[0];
    const next = `v${latest ? Number(latest.slice(1)) + 1 : 1}`;
    request(next, note, `Ask to publish ${next}: ${note}`);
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
    requireCleanDraft();
    const tag = `rollback/${target}/${Date.now()}`;
    request(tag, `Roll back to ${target}`, `Ask to roll the live site back to ${target}`);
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
