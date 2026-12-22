---
name: edit-content
description: Change text, links, images, FAQs, rates or any other content on an existing page of the website. Use when the site owner asks to update, fix, reword, add to or remove something on a page.
---

# Edit content on a page

1. Find the page: `content/pages/<slug>.json` (`home.json` is the home page). If the
   person pasted a reference like `[Faq #4 · home-loans]`, it's block 4 (from 1) of
   `content/pages/home-loans.json`.
2. Check the block's allowed fields in `lib/blocks/schemas.ts`. Change only those
   fields. Keep within the length limits.
3. Rates, fees, eligibility, legal and registration text: only use figures the person
   gave you in this chat. Ask for the source and date, and put the date in the
   RateTable `note`. Never estimate or round a rate.
4. Images and videos: accept any format, as a file or a link, and convert it with
   `npm run media:add -- <file or https link> --name <new-name>` (add `--lossless` for
   logos). It makes the WebP picture or WebM video. Reference it as `/images/<new-name>.webp`.
   Never reuse a file name, so caches pick up the new picture. If it is the page's main
   photo, run `npm run media:share` too, so the page is shared with the right picture.
5. If you change a title, description or heading, or add a section, follow the `seo`
   skill: keep the page's main keyword in place, use descriptive headings and link text,
   and update `keywords` if the page's subject changed.
6. Run `npm run check:blocks` and fix anything it reports.
7. Commit on `draft` with a plain-English message and `git push origin draft`.
8. Follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser. Tell the person, in one or two sentences, what changed
   and that the draft preview shows it now. Remind them nothing is live until they say "publish".

If the request needs a style, colour, layout or block that isn't in the catalogue,
use the `change-design` skill instead.
