---
name: add-page
description: Create a new page on the website from catalogue blocks and add it to the navigation if wanted. Use when the site owner asks for a new page, such as a new loan product or a landing page.
---

# Add a page

1. Agree the page's purpose and a short URL slug (lowercase, hyphens: `home-improvement-loan`).
2. Create `content/pages/<slug>.json` with `title` (≤70 chars), `description`
   (≤170 chars, used by search engines) and `blocks`.
3. Build the page from catalogue blocks (if it needs a section the catalogue lacks,
   add it first with the `change-design` skill). A typical product page:
   Hero → RichText → RateTable (only with figures the person supplied) →
   EmiCalculator → Faq → Cta. Look at Storybook or `lib/blocks/examples.ts` for shapes.
4. Ask whether it belongs in the main navigation or the footer; if so, edit `content/site.json`.
5. Follow the brand voice in CLAUDE.md. No invented rates, promises or claims.
6. `npm run check:blocks`, commit on `draft`, `git push origin draft`. Then follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser.
7. Give the person the draft preview link for the new page: `<draft preview URL>/<slug>`.
