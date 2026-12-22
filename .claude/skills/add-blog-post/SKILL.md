---
name: add-blog-post
description: Write and add a blog post or article to the website, in the standard blog layout, with search (SEO), share (og) tags and pictures handled. Use when the site owner asks for a blog post, blog page, article, guide or explainer about a topic, or gives text to publish as one.
---

# Add a blog post

Every post is `content/pages/blog/<slug>.json` and uses the same layout. The layout,
share tags, schema, sitemap and the list on `/blog` are automatic; you supply content.

## 1. Ask first

Ask these together, in plain words, with the question tool if you have one. Skip what
the person already told you. Don't research, write or download anything before the answers.

1. **The blog:** what is it about, who is it for, and what should the reader be able to
   do or decide after it? Suggest an angle if they only gave a topic.
2. **The words:** "Shall I research and write it, or will you give me the text?"
3. **The pictures:** "Shall I find stock photos, will you give me pictures (a file or a
   link), or no pictures?" Ask the same about video only if they mention one.

## 2. The words

**You research and write:**
- Do the keyword research in the `seo` skill, then research the facts. Prefer official
  sources: RBI, NHB, Income Tax Department, state government sites. Open each page and
  read it; never cite from a search summary or from memory.
- Put every source you used in `sources` (label: publisher and page name).
- Write it in your own words. Don't copy sentences from other sites.
- Show the person an outline (heading, sections, sources) and wait for their yes, then write.

**They give the text:**
- Keep their words and meaning. Split it into sections and fix spelling and layout only.
- List for them anything that breaks the brand voice, promises an outcome, or states a
  rate, fee, rule or figure without a source. Agree each change; don't alter it silently.
- Still do the keyword research. Suggest a title and headings that fit it.

**Always** (the lender rules in CLAUDE.md win over everything here):
- No rates, fees, tenures or eligibility rules unless the person gave them in this chat.
- Regulation or tax facts: give the source and ask the person to confirm them.
- `author` only if the person names a real one. Never invent one, or quotes or customer stories.

## 3. The pictures and videos

Visitors only get WebP pictures and WebM videos. Accept any format and convert it:

```
npm run media:add -- <file or direct https link> --name blog/<slug>-<what-it-shows>
```

- It makes the WebP (or the WebM and its WebP poster), resized, without location details.
  Never copy a JPG, PNG or MP4 into `public/`; the check refuses it. Videos need ffmpeg.
- **Stock:** find two or three on Pexels or Unsplash that suit an Indian reader. Show the
  person the links and let them choose before you download. Add `--credit <photo page link>`,
  which records it in `docs/photo-credits.md`. Never present the people as customers or staff.
- **A link from the person:** ask whether they have the right to use it, unless it is
  their own. A page link (YouTube, Google Photos) won't work; ask for the file.
- **None:** leave `cover` out. The layout has a version without a photo.
- Cover: landscape, at least 1600px wide, subject near the middle (it is cropped to 2:1).
- `alt` says what the picture shows. Charts and diagrams get `"imageFit": "contain"`.
- A video needs a `label`. If someone speaks, also add a `.vtt` captions file.

## 4. The file

```json
{
  "title": "About 46 characters, main phrase first",
  "description": "70 to 160 characters with the main phrase; also shown on the /blog card",
  "keywords": ["main phrase", "related phrase"],
  "published": "YYYY-MM-DD (today)",
  "blocks": [
    {
      "type": "BlogPost",
      "heading": "Plain main heading that uses a keyword",
      "intro": "Answers the reader's question in one or two sentences.",
      "cover": { "src": "/images/blog/….webp", "alt": "What the photo shows" },
      "keyPoints": ["Three to five short takeaways"],
      "sections": [
        {
          "heading": "A question or topic the reader has",
          "markdown": "Short paragraphs, lists, tables. ### for smaller headings.",
          "image": { "src": "/images/blog/….webp", "alt": "…" },
          "caption": "Optional"
        },
        {
          "heading": "A section with a video",
          "markdown": "…",
          "video": { "src": "/videos/blog/….webm", "poster": "/images/blog/…-poster.webp", "label": "What the video shows" }
        }
      ],
      "sources": [{ "label": "Publisher: page name", "href": "https://…" }]
    },
    { "type": "Faq", "heading": "Common questions", "items": [{ "q": "…", "a": "…" }] },
    {
      "type": "ProductCards",
      "heading": "Related pages",
      "cards": [{ "title": "Home Loan", "summary": "…", "illustration": "home", "link": { "label": "Home Loan", "href": "/home-loan" } }]
    },
    { "type": "Cta", "heading": "Talk to us", "body": "…", "action": { "label": "Contact us", "href": "/contact" } }
  ]
}
```

- Three to seven sections. As long as the answer needs, no padding.
- Leave `Faq` out if there are no real questions beyond the post itself.
- Three related cards look best: the loan page, a calculator, another post.
- A calculator or `RateTable` may go between `BlogPost` and `Faq` when it helps.
- Link from the text to the loan page or calculator it helps with, and add a link **to**
  the post from one related page.
- Revising a post later: keep `published`, set `updated` to today.

**First post only:** there is no Blog page until there is a post to list. Also create
`content/pages/blog.json` with the content below, and add `{ "label": "Blog", "href": "/blog" }`
just before Contact in `nav` in `content/site.json`.

```json
{
  "title": "Home and property loan blog",
  "description": "The Sahayya Finserve home and property loan blog: plain guides to loans, building a home and repayment for self-employed borrowers.",
  "keywords": ["property loan blog", "home loan blog"],
  "blocks": [
    { "type": "PageHeader", "heading": "Home and property loan blog", "crumb": "Blog" },
    { "type": "BlogList", "intro": "Plain guides to loans, building a home and repayment." }
  ]
}
```

Removing the last post means removing both again. Redirect a removed post's address
(`seo` skill, section 4).

## 5. Finish

1. `npm run media:share` makes the 1200x630 JPG that apps show when the page is shared
   (some, such as LinkedIn, don't show WebP). Look at it: no heads cut off.
2. `npm run check:blocks` and `npm run build`. Fix what they report. The check complains
   until the pictures, post, Blog page and menu link are all there.
3. Add the page to `docs/page-inventory.md`.
4. Commit on `draft` ("Add blog post about …") and `git push origin draft`. Follow "After
   every push to draft" in CLAUDE.md and open `<draft preview URL>/blog/<slug>`.
5. Tell the person the title and description Google will show, the main search phrase,
   the facts they still need to confirm, and that nothing is live until they say "publish".
