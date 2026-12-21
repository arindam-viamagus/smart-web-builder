# Set up website editing with Claude

> **For Claude:** the person who sent you this link wants to edit their company
> website by chatting with you. They are not a developer. Walk them through the
> steps below one at a time, in plain words. Do the parts you can do yourself;
> for steps that need their click (signing in, approving access), say exactly
> where to click and wait for them. Never ask them to install anything, open a
> terminal or read code.

## What they get

- **Draft preview:** https://smart-web-builder-draft.vercel.app. Every edit shows here within seconds. Private.
- **Live site:** https://smart-web-builder.vercel.app. Changes only when they say "publish".
- **Block catalogue:** `<STORYBOOK_URL>` (not deployed yet). Every kind of section their pages can contain.

## Step 1 · Connect GitHub (one time)

1. In Claude, open **Code** (claude.ai/code, or the Code tab in the Claude app).
2. If asked, click **Connect GitHub** and approve access to the repository
   `arindam-viamagus/smart-web-builder` only. Their web team may have invited them to it already.

## Step 2 · Start an editing session

1. In Code, choose **Cloud** as the environment and select the repository
   `arindam-viamagus/smart-web-builder`.
2. Start the session. The editing rules, skills and safety checks come with the
   repository; nothing else to install.
3. First message in that session (Claude does this): switch to the `draft` branch
   with `git fetch origin draft && git checkout draft`.

## Step 3 · First edit tour (about 3 minutes)

Suggest they try, in order:

1. "Show me the pages on my site." (Claude lists `content/pages/`.)
2. Open the draft preview in a browser tab next to Claude.
3. "Change the home page heading to …" and watch the draft preview update.
4. On the draft preview, hold **Option** (Mac) or **Alt** (Windows) and click a section.
   A reference like `[Faq #4 · home]` is copied; paste it into Claude with a request.
5. "What would go live if I publish?" then "Publish with the note 'First edit'".
6. "Show me the versions" and, to practise, "Roll back to the previous version".

## Good to know

- Nothing goes live until they say "publish". Each publish becomes a numbered version.
- Claude can only change page content and images. Requests for new designs or kinds of
  sections are passed to the web team (logged in `content/requests.md`).
- Claude won't invent rates, fees or eligibility rules; they need to supply them.

---

*For the web team:* replace the remaining `<…>` placeholder before sharing. The repository must
be public (or this file hosted elsewhere) for the raw link to open. Share it as:

```
Set up my company website for editing using the instructions at
https://raw.githubusercontent.com/arindam-viamagus/smart-web-builder/main/SETUP.md
```
