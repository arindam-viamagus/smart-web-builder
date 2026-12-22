---
name: rollback
description: Roll the live website back to an earlier published version. Use when the site owner says roll back, undo the last publish, restore yesterday's version, or the live site looks wrong after publishing.
---

# Roll back the live site

1. Run `npm run versions` and help the person pick the version to restore
   ("yesterday's" = the latest version dated before today).
2. Confirm in plain words: "The live site will go back to v2 (‘New FAQ’, 18 Dec).
   Changes published after that will be undone on the live site."
3. On an up-to-date `draft`, run `npm run rollback -- v<N>`. It commits a rollback request
   to `draft` (it does not publish unpublished edits). CI restores the live site (content and design) to that
   version and the draft follows it, so the next publish doesn't bring the change back.
4. Say "Updation is in progress. The live site is going back to v<N>." Then follow
   "After every publish or rollback" in CLAUDE.md: run `npm run wait:live -- <tag>` with
   the rollback tag the command printed, and when it is done tell them and open or
   reload the live site in Claude's built-in browser. If it's urgent, the web team can
   also use Vercel's instant rollback on the production deployment in seconds.
