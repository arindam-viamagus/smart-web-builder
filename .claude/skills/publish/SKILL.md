---
name: publish
description: Publish the draft to the live website as a new numbered version, list versions, show what changed, or throw away the draft. Use when the site owner says publish, go live, show versions, what changed, or discard my draft.
---

# Publish, versions and discarding the draft

## Publish
1. Show what will go live: `git fetch origin && git diff --stat origin/main...draft`
   and summarise it in plain words (pages, sections and design changes). Don't show the diff.
2. Ask the person to confirm, and agree a short note ("New FAQ, rate updated").
3. Run `npm run publish:site -- "<note>"`. It checks the content
   and commits a publish request to `draft`. GitHub then merges `draft` into `main`, runs
   the checks and the build, updates `main` with the next version tag (v1, v2, …), and
   Vercel puts `main` on the live site. This works in cloud sessions too: never push a
   version tag yourself, they are refused there.
4. Tell them the version number and "Updation is in progress. The live site is being
   updated." Then follow "After every publish or rollback" in CLAUDE.md: run
   `npm run wait:live -- v<N>`, and when it is done tell them it is live and open or
   reload the live site in Claude's built-in browser.

## Versions / "what changed?"
- `npm run versions` lists versions with dates and notes. Summarise them.
- "What changed since last week?": `git log --since="1 week ago" --oneline origin/main -- content`
  and describe it in plain words.

## Throw away the draft
- Confirm first: this deletes every unpublished edit. Then `npm run discard-draft`.

Never push to `main`, merge into it, or force-push yourself. Hooks will block it.
