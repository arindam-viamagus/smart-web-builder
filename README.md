# smart-web-builder

A Next.js site that non-technical owners edit by chatting with Claude: content, design and code.

The site itself (in `app/`) is untouched; this repo adds the editing system around it.

## First step: add the `/website` plugin to your Claude account

Everyone who edits the site does this once, before their first session. It adds the Website
panel beside the chat: site links, build status, and Publish and Roll back buttons.

1. Open https://claude.ai/customize/plugins (in Claude: **Customize**, then **Plugins**).
2. Under personal plugins, click **+**, then **Add marketplace**. If asked where from,
   choose **Add from a repository**.
3. Enter `arindam-viamagus/smart-web-builder` and confirm.
4. Find **website-publishing** in that marketplace and add it.
5. Start a new cloud session with this repository selected, then type `/website` if the panel
   isn't open. Sessions already open don't pick it up.

On a Team or Enterprise plan, an owner of the Claude organization may need to allow this.
Without the panel, editing and publishing still work by typing. Next, follow
[SETUP.md](SETUP.md).

## How it fits together

| Piece | Where | What it does |
| --- | --- | --- |
| Block catalogue | `lib/blocks/schemas.ts`, `components/blocks/` | The sections a page is built from, each with a zod schema; new ones are added via `change-design` |
| Storybook | `.storybook/`, `components/blocks/*.stories.tsx` | Visual catalogue of every block and variant (`npm run storybook`) |
| Examples | `lib/blocks/examples.ts` | One source for stories and for schema tests |
| Rules for Claude | `CLAUDE.md` | Brand voice for a lender, what may change, how to work |
| Skills | `.claude/skills/` | `edit-content`, `add-page`, `add-blog-post`, `reorder-blocks`, `change-design`, `seo`, `publish`, `rollback` |
| Hooks | `.claude/settings.json`, `.claude/hooks/` | Block pushes to `main` and force-pushes; re-check content after each edit. edits outside `content/` and `public/` are allowed with a warning (silenced by `.sahaya-dev`) |
| Checks | `scripts/check-blocks.mts` | Content must match the catalogue; every block has a component, story and examples; every page passes the search rules in `lib/seo/check.ts` |
| CI | `.github/workflows/ci.yml` | Lint, types, block check, build, Storybook build |
| Release | `scripts/release.mts`, `.github/workflows/release-request.yml`, `.github/workflows/release.yml` | Publish = a request committed to `draft`; CI merges `draft` into `main`, checks it, tags the version, and Vercel deploys `main`; rollback restores the whole site; draft kept in step |
| Draft preview | `lib/content/`, `app/api/draft-version/`, `components/draft/` | Reads `content/` live from the `draft` branch, polls for new commits, Option-click copies a reference or starts a new Claude cloud session with it |
| Install by URL | `SETUP.md` | What the site owner pastes into Claude |

## Branches and deployments

- `main` is the live site. Only the release workflow changes its content.
- `draft` is where Claude commits edits, content or code. CI must pass before a publish.
- There are no other long-lived branches. Cloud sessions start on a `claude/...` branch, but
  Claude switches to `draft`, runs the checks and pushes only there ("Only two branches" in `CLAUDE.md`).
- Two Vercel projects deploy this one repo: **smart-web-builder** (live) and
  **smart-web-builder-draft** (draft preview). See [Vercel setup](#vercel-setup).

## Vercel setup

Both projects are in the `creativearindams-projects` team and connected to
`arindam-viamagus/smart-web-builder`. `vercel.json` pins the framework to Next.js
(otherwise Vercel detects Storybook's Vite), so leave Framework Preset alone.

| | Live | Draft preview |
| --- | --- | --- |
| Project | `smart-web-builder` | `smart-web-builder-draft` |
| Address | https://smart-web-builder.vercel.app | https://smart-web-builder-draft.vercel.app |
| Production branch | `main` | `main` (keep it; don't switch to `draft`) |
| Address follows | production (`main`) | the `draft` branch (a preview deployment) |
| Environment variables | none | see below |

### Live project (`smart-web-builder`)

1. **Settings → Environments → Production → Branch Tracking:** branch is `main`.
2. **Settings → Domains:** `smart-web-builder.vercel.app` connected to Production.
3. No environment variables. Without `DRAFT_MODE` the proxy does nothing, so the live site is public.

### Draft preview project (`smart-web-builder-draft`)

1. **Settings → Environments → Production → Branch Tracking:** branch is `main`.
   Pushes to `draft` make preview deployments.
2. **Settings → Domains:** edit `smart-web-builder-draft.vercel.app`, choose
   *Connect to an environment → Preview*, and pick branch `draft`. Save. The address then
   always shows the newest `draft` deployment. Text and image edits show within seconds,
   because the draft reads `content/` from GitHub live. Code and design changes need a build
   (about a minute).
3. **Settings → Environment Variables:** add each one for **both Production and Preview**.
   Preview deployments only get variables scoped to Preview.

   | Name | Value |
   | --- | --- |
   | `DRAFT_MODE` | `1` |
   | `GITHUB_REPO` | `arindam-viamagus/smart-web-builder` |
   | `DRAFT_BRANCH` | `draft` |
   | `GITHUB_TOKEN` (secret) | fine-grained GitHub token, this repo only, *Contents: read-only* |
   | `DRAFT_PASSWORD` (secret) | the draft password you give the site owner; use a long one |

   After changing a variable, redeploy the latest `draft` deployment
   (Deployments → … → Redeploy) or push to `draft`.
4. **Draft password:** `proxy.ts` shows a password page and then sets a 30-day signed
   cookie. Changing `DRAFT_PASSWORD` signs everyone out.
5. **Settings → Deployment Protection:** Vercel Authentication is **off** for the draft
   project, by the site owner's decision (2026-12-21, reversing the earlier decision that day to
   keep it on). Visitors go straight to the draft password page, which is now the only lock on
   the draft: keep `DRAFT_PASSWORD` long and share it carefully, and change it to sign everyone
   out if it leaks. To restore the Vercel sign-in, turn **Require Log In** back on there.

### Plan

Both projects are on the Hobby plan, which is for non-commercial use. Move the live site to
Pro before launch.

### Checking it works

- Push to `draft`; the draft address shows the change once the deployment finishes
  (GitHub shows a "Vercel – smart-web-builder-draft" check on the commit).
- The live address only changes after a publish (`npm run publish:site`).

## Developing

```bash
npm install
touch .sahaya-dev     # turns off the site-owner blocks and warnings on your machine (git-ignored)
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
