---
name: change-design
description: Change how the website looks or works, such as colours, fonts, spacing, layout, animation, a new kind of section, or a change to an existing section's design. Use when the site owner asks for something the existing blocks or content can't do.
---

# Change the design or add a new kind of section

1. Restate the request in plain words and say what you will change ("I'll make the
   brand blue a little darker everywhere" or "I'll add a new 'Steps' section you can
   use on any page"). Ask the person to confirm before you edit code.
2. Pick the smallest change that does the job:
   - **Colours, font, corner radius:** edit the tokens in `components/blocks/tokens.css`.
     Blocks use only these tokens, so keep raw colours and fonts out of components.
     Check that text and buttons still have enough contrast (WCAG AA: 4.5:1 for body text).
   - **An existing section looks or behaves differently:** edit its component in
     `components/blocks/`. If it needs a new option, add the field to its schema in
     `lib/blocks/schemas.ts` (optional, so existing pages stay valid) and an example.
   - **A new kind of section:** add a block. Add its schema to `lib/blocks/schemas.ts`
     (and the union), a component in `components/blocks/`, a case in `BlockRenderer.tsx`,
     examples in `lib/blocks/examples.ts` and a story. Use the tokens for styling.
     Add a case to `lib/seo/text.ts` so search and AI tools can read it, and schema if a
     type fits (see the `seo` skill). Then use it on the page the person asked about.
   - **Something outside the blocks** (site layout, `app/`, config): make the change,
     and keep the draft preview layer, publish and rollback working.
3. Keep it accessible and mobile-friendly: real headings, labels and alt text,
   keyboard focus visible, and no motion without `prefers-reduced-motion` respected.
   Follow the brand voice in CLAUDE.md for any text.
4. Run `npm run check` and `npm run build`. Fix everything they report.
5. Commit on `draft` with a plain-English message ("Add a Steps section and use it on
   home loans") and `git push origin draft`. Then follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser.
6. Tell the person what changed and where to look in the draft preview, and ask them to
   check it on a phone too. Remind them nothing is live until they say "publish", and
   that a published change can be rolled back.
