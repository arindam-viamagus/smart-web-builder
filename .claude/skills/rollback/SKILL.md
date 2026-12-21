---
name: rollback
description: Roll the live website back to an earlier published version. Use when the site owner says roll back, undo the last publish, restore yesterday's version, or the live site looks wrong after publishing.
---

# Roll back the live site

1. Run `npm run versions` and help the person pick the version to restore
   ("yesterday's" = the latest version dated before today).
2. Confirm in plain words: "The live site will go back to v2 (‘New FAQ’, 18 Dec).
   Changes published after that will be undone on the live site."
3. Run `npm run rollback -- v<N>`. CI restores the live site (content and design) to that
   version and the draft follows it, so the next publish doesn't bring the change back.
4. Tell them it takes about two minutes. If it's urgent, the web team can also
   use Vercel's instant rollback on the production deployment in seconds.
