---
name: reorder-blocks
description: Move, remove or duplicate sections on a page. Use when the site owner asks to move a section up or down, make something the first section, or remove a section.
---

# Reorder, remove or duplicate sections

1. Open `content/pages/<slug>.json`. Blocks are numbered from 1 in the order they
   appear; a pasted reference `[RateTable #3 · home-loans]` means the third block.
2. Move the whole block object within `blocks`. Don't change its fields.
3. Rules: the `Hero` or `PageHeader` stays first, and there is only one per page (it is the
   page's main heading for search engines); grievance and
   contact details are never removed. Ask before deleting a section that holds
   rates, legal text or contact details.
4. `npm run check:blocks`, commit on `draft` ("Move rate table to the top of Home loans"),
   `git push origin draft`. Then follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser. Tell the person to look at it there.
