---
name: add-page
description: Create a new page on the website from catalogue blocks and add it to the navigation if wanted. Use when the site owner asks for a new page, such as a new loan product or a landing page.
---

# Add a page

1. Agree the page's purpose and a short URL slug (lowercase, hyphens: `home-improvement-loan`).
2. Follow the `seo` skill: research the search phrases first, then create
   `content/pages/<slug>.json` with `title` (about 46 chars), `description` (70 to 160
   chars), `keywords` (main phrase first) and `blocks`. For a new loan product, also add
   it to `LOAN_PRODUCTS` in `lib/seo/config.ts` so it gets loan schema.
3. Build the page from catalogue blocks (if it needs a section the catalogue lacks,
   add it first with the `change-design` skill). A typical product page:
   PageHeader → RichText → RateTable (only with figures the person supplied) →
   EmiCalculator → Faq → Cta. Look at Storybook or `lib/blocks/examples.ts` for shapes.
   Convert pictures with `npm run media:add`, then run `npm run media:share`.
4. Ask whether it belongs in the main navigation or the footer; if so, edit `content/site.json`.
   Either way, link to it from at least one related page, and add it to `docs/page-inventory.md`.
5. Follow the brand voice in CLAUDE.md. No invented rates, promises or claims.
6. `npm run check:blocks`, commit on `draft`, `git push origin draft`. Then follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser.
7. Give the person the draft preview link for the new page: `<draft preview URL>/<slug>`.
