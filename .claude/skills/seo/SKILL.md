---
name: seo
description: Keyword research, titles, descriptions, headings, internal links and schema (structured data) for the website's pages. Use when adding a page, article or section, when rewording a title or heading, or when the site owner mentions SEO, Google, search ranking, keywords, schema or a Lighthouse report.
---

# Search (SEO), keywords and schema

`npm run check:blocks` enforces the measurable rules below (`lib/seo/check.ts`).
Never loosen a check to make a page pass; fix the page.

## 1. Research the keywords

1. Say in one line who the page is for and what they want to do.
2. Search the web for that need in India (two or three searches). Note the words that
   lenders, banks and "people also ask" questions use. Include the everyday name and
   the industry name ("home construction loan" and "self-construction loan").
3. Check that no other page already has that main phrase:
   `grep -A1 '"keywords"' -r content/pages`. If one does, improve that page instead,
   or pick a more specific phrase. Two pages must not compete for one phrase.
4. Save 1 to 8 phrases in the page's `keywords`, most important first. Visitors don't
   see them. They guide the wording and go into the page's schema. Google does not rank
   pages by a keyword list, so the words must also be in the visible text.
5. Web searches show wording, not search volumes. Never state a volume or ranking you
   haven't seen in a real tool (Search Console, Keyword Planner). Offer to use the
   person's own export if they have one.

A keyword must be true of the business. Don't target "lowest interest rate", "instant
approval", "without income proof", a city without a branch, or another lender's name.

## 2. Write the page around them

- **Title:** main phrase first, 65 characters or fewer including the
  "– Sahayya Finserve" that is added automatically (so about 46 of your own).
- **Description:** 70 to 160 characters, contains the main phrase, says what the reader
  gets. Unique to the page. No promises; figures only if the page shows them.
- **Main heading:** the first section is the only `PageHeader`, `Hero` or `BlogPost`. Its heading
  says plainly what the page is, using one of the keywords. No slogans.
- **Section headings:** describe the section. Use a related phrase where it reads
  naturally. Don't repeat the main phrase in every heading.
- **First paragraph:** answer the reader's question in the first two sentences.
- **Faq:** real questions people ask, answered on the page. Don't repeat the same
  question on several pages.
- **Links:** link to the page from at least one related page or the menu, and link out
  to related pages. Link text names the destination, never "click here".
- **Images:** `alt` says what the picture shows; empty only if it is decoration.
- Read it aloud. If a phrase is there only for a search engine, take it out.

**Share (og) tags** are automatic on every page: title, description, address and a
1200x630 picture made from the page's main photo. After changing that photo, run
`npm run media:share`. The check fails if the picture is missing.

## 3. Schema (structured data)

`lib/seo/jsonld.ts` builds it from the page's blocks. Don't paste schema into content.

| Page has | Schema it gets |
| --- | --- |
| Any page | WebPage, WebSite, Organization, BreadcrumbList |
| A slug listed in `LOAN_PRODUCTS` | LoanOrCredit, with amount and tenure read from the FeatureList text |
| `Faq` | FAQPage |
| A calculator block | WebApplication |
| `PeopleGrid` | Person |
| `BranchLocator` | FinancialService, one per branch |
| `blog/<slug>` | BlogPosting, with dates, author, sources and any video |

- **New loan product:** add its slug to `LOAN_PRODUCTS` and `SITEMAP_PRIORITY` in
  `lib/seo/config.ts`.
- **New kind of block:** add a case to `blockToMarkdown` in `lib/seo/text.ts` so AI
  assistants can read it. Add schema in `jsonld.ts` only if schema.org has a type that
  fits, using only properties that type has.
- **New branch in another city:** check `BRANCH_CITY` in `jsonld.ts` and `areaServed`
  in `lib/seo/config.ts`.
- Schema may only restate what the page shows. Never add ratings, reviews, rates or
  offers that visitors can't see. Never invent any.
- **Translated text supplied for a legal page:** remove it from `UNTRANSLATED_PAGES`.

## 4. Moving or removing a page

Add a permanent redirect from the old address in `next.config.ts`, and remove links to
it. Update `docs/page-inventory.md`.

## 5. Reading a Lighthouse report

- The draft preview always fails "Page is blocked from indexing". That is deliberate:
  unpublished pages must stay out of Google. Never remove that block. Judge the SEO
  score on the live site.
- Items from `vercel.live` are the preview toolbar, not the website.
