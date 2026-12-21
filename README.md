# smart-web-builder

A Next.js site that non-technical owners edit by chatting with Claude: content, design and code.

The site itself (in `app/`) is untouched; this repo adds the editing system around it.

## How it fits together

| Piece | Where | What it does |
| --- | --- | --- |
| Block catalogue | `lib/blocks/schemas.ts`, `components/blocks/` | The sections a page is built from, each with a zod schema; new ones are added via `change-design` |
| Storybook | `.storybook/`, `components/blocks/*.stories.tsx` | Visual catalogue of every block and variant (`npm run storybook`) |
| Examples | `lib/blocks/examples.ts` | One source for stories and for schema tests |
| Rules for Claude | `CLAUDE.md` | Brand voice for a lender, what may change, how to work |
| Skills | `.claude/skills/` | `edit-content`, `add-page`, `add-article`, `reorder-blocks`, `change-design`, `publish`, `rollback` |
| Hooks | `.claude/settings.json`, `.claude/hooks/` | Block pushes to `main` and force-pushes; re-check content after each edit. `guard-paths.mjs` still limits edits to `content/` and `public/` unless `.sahaya-dev` exists |
| Checks | `scripts/check-blocks.mts` | Content must match the catalogue; every block has a component, story and examples |
| CI | `.github/workflows/ci.yml` | Lint, types, block check, build, Storybook build |
| Release | `scripts/release.mts`, `.github/workflows/release.yml` | Publish = version tag checked and merged to `main`; rollback restores the whole site; draft kept in step |
| Draft preview | `lib/content/`, `app/api/draft-version/`, `components/draft/` | Reads `content/` live from the `draft` branch, polls for new commits, Option-click copies a block reference |
| Install by URL | `SETUP.md` | What the site owner pastes into Claude |

## Branches and deployments

- `main` is the live site. Only the release workflow changes its content.
- `draft` is where Claude commits edits, content or code. CI must pass before a publish.
- Vercel project **smart-web-builder** (live): https://smart-web-builder.vercel.app, production branch `main`.
- Vercel project **smart-web-builder-draft** (draft preview): https://smart-web-builder-draft-git-draft-creativearindams-projects.vercel.app
  (the `draft` branch's own deployment, so draft code changes show too; the project's production domain
  https://smart-web-builder-draft.vercel.app follows its production branch instead),
  same repo, env `DRAFT_MODE=1`, `GITHUB_REPO=arindam-viamagus/smart-web-builder`, `DRAFT_BRANCH=draft`,
  plus two secrets set by hand: `GITHUB_TOKEN` (fine-grained, read-only Contents on this repo) and
  `DRAFT_PASSWORD` (checked by `proxy.ts`, which shows a password page and then sets a 30-day signed cookie; changing it signs everyone out). On Hobby, Vercel's own deployment
  protection doesn't cover the production domain, so the password is what keeps drafts private.
- `vercel.json` pins the framework to Next.js (otherwise Vercel detects Storybook's Vite).
- Both projects are on the Hobby plan, which is for non-commercial use: move the live site to Pro before launch.

## Developing

```bash
npm install
touch .sahaya-dev     # lifts the site-owner hooks on your machine (git-ignored)
npm run dev           # the site
npm run storybook     # the block catalogue
npm run check         # lint, types, block check
```

### Adding a block

Add its schema to `lib/blocks/schemas.ts` (and the union), a component in
`components/blocks/`, a case in `BlockRenderer.tsx`, examples in `lib/blocks/examples.ts`,
and a story. `npm run check:blocks` fails until all of them exist.

### Not yet wired (site work, intentionally left out)

The pages in `app/` don't read `content/` yet. When the site is rebuilt from blocks:
render `content/pages/*.json` through `BlockRenderer` using `getPage()` from
`lib/content/current.ts`, import `components/blocks/tokens.css`, and render
`<DraftLayer />` in the layout when `DRAFT_MODE=1`.

## GitHub settings to apply once

- Protect `main`: require the CI check; allow GitHub Actions to push (release workflow).
- Create the `draft` branch from `main`.
