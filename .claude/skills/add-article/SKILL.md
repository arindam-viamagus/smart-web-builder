---
name: add-article
description: Write and add an article or blog post to the website's articles section. Use when the site owner asks for an article, blog post, guide or explainer.
---

# Add an article

1. Agree the topic, the reader and the one question the article answers.
2. Follow the `seo` skill: research the search phrases, then create
   `content/pages/articles/<slug>.json`:
   - `title` (about 46 chars), `description` (70 to 160 chars), `keywords` (main phrase
     first) and `published` (today, YYYY-MM-DD). Set `updated` when you revise it later.
   - Blocks: a `Hero` (tone `light`, no buttons or one), then `RichText` sections
     with headings, optionally a `Faq`, and end with a `Cta`.
3. Write in the brand voice from CLAUDE.md: plain, factual, helpful; explain terms;
   no promises; no rates unless the person gave them in this chat.
4. If you state a fact about regulation or tax, say where it comes from and ask the
   person to confirm it. Mark anything unverified for them before publishing.
5. Link to the article from a related page, and link from it to the loan page or
   calculator it helps with.
6. `npm run check:blocks`, commit on `draft`, `git push origin draft`. Then follow "After every push to draft" in CLAUDE.md: say the update is in progress,
   run `npm run wait:draft`, and when it is done open or reload the draft preview in
   Claude's built-in browser. Open `<draft preview URL>/articles/<slug>` and share that link.
