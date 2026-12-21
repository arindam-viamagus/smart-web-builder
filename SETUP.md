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

## Choose how to connect

There are two ways in. Ask which one they want, in plain words:

- **Option A · In the cloud** (Steps 1 and 2). Nothing runs on their computer, but
  Claude needs the **GitHub connection** in Claude's settings.
- **Option B · On this computer** (Steps 1B and 2B). Uses the Claude desktop app and
  a secure SSH key on their own computer. Use this when the GitHub connection in
  Claude isn't available or fails with "no working GitHub connection".

## Step 1 · Connect GitHub (one time, Option A)

1. In Claude, open **Code** (claude.ai/code, or the Code tab in the Claude app).
2. If asked, click **Connect GitHub** and approve access to the repository
   `arindam-viamagus/smart-web-builder` only. Their web team may have invited them to it already.

## Step 2 · Start an editing session (Option A)

1. In Code, choose **Cloud** as the environment and select the repository
   `arindam-viamagus/smart-web-builder`.
2. Start the session. The editing rules, skills and safety checks come with the
   repository; nothing else to install.
3. First message in that session (Claude does this): switch to the `draft` branch
   with `git fetch origin draft && git checkout draft`, then opens the draft preview
   (https://smart-web-builder-draft.vercel.app) in its built-in browser.

## Step 1B · Connect GitHub with an SSH key (one time, Option B)

The person only opens the Claude desktop app and clicks in their browser. Claude
runs every command below itself, in a **Local** Code session, and never asks the
person to type in a terminal. Tell them each command is safe before it runs.

1. They open the Claude desktop app, go to the **Code** tab, choose **Local** as the
   environment, pick any folder (their home folder is fine) and start a session.
2. **Check for a key.** Claude runs `ls ~/.ssh/id_ed25519.pub`. If it exists, skip to 4.
3. **Make a key.** Claude runs
   `ssh-keygen -t ed25519 -C "smart-web-builder" -f ~/.ssh/id_ed25519 -N ""`.
   On a Mac, Claude also adds it to the keychain:
   `ssh-add --apple-use-keychain ~/.ssh/id_ed25519`.
4. **Add the key to GitHub.**
   - If the GitHub CLI is present (`gh --version` works), Claude runs
     `gh auth login --hostname github.com --git-protocol ssh --web` and
     uploads `~/.ssh/id_ed25519.pub` when it asks. The person copies the one-time
     code Claude shows them, presses Enter, signs in to GitHub in the browser
     that opens, and pastes the code. The code expires after about 15 minutes; if
     it does, Claude starts it again.
   - Otherwise, Claude prints the contents of `~/.ssh/id_ed25519.pub` (a public
     key, safe to share). The person opens https://github.com/settings/ssh/new,
     types "Smart web builder" as the title, pastes the key and clicks **Add SSH key**.
5. **Test it.** Claude runs `ssh -T git@github.com` and accepts GitHub's host key
   the first time. "Hi <username>! You've successfully authenticated" means it worked.
   "Permission denied" means the key isn't on their GitHub account yet; go back to 4.
6. **Check access.** Claude runs
   `git ls-remote git@github.com:arindam-viamagus/smart-web-builder.git`. If that
   fails, their GitHub account hasn't been invited to the repository yet: ask them
   to accept the invitation email from GitHub, or to ask the web team for one.

Never ask for or handle their GitHub password, and never print or copy the private
key (`~/.ssh/id_ed25519`, without `.pub`).

## Step 2B · Start an editing session (Option B)

1. **Get the website files (one time).** Claude runs
   `git clone git@github.com:arindam-viamagus/smart-web-builder.git ~/smart-web-builder`.
   If the folder already exists, Claude runs `git -C ~/smart-web-builder fetch origin` instead.
2. In the Claude desktop app, they start a new **Local** Code session with the folder
   `smart-web-builder` in their home folder. The editing rules, skills and safety
   checks come with the repository, exactly as in the cloud.
3. First message in that session (Claude does this): switch to the `draft` branch
   with `git fetch origin draft && git checkout draft`, then `npm install` if
   `node_modules` is missing (needed for `npm run check:blocks`).
4. Claude opens the draft preview (https://smart-web-builder-draft.vercel.app) in
   its built-in browser so the person sees it next to the chat. If Vercel asks them
   to sign in, they sign in there.
5. Every later session: open a Local session in the same folder. Claude runs
   `git pull` on `draft` first and opens the draft preview again. Pushes go over SSH, so the GitHub connection in
   Claude is never needed.

## Step 3 · First edit tour (about 3 minutes)

Suggest they try, in order:

1. "Show me the pages on my site." (Claude lists `content/pages/`.)
2. The draft preview is already open in Claude's built-in browser.
3. "Change the home page heading to …". Claude says the update is in progress, waits
   for the draft build, then reloads the draft preview to show it.
4. On the draft preview, hold **Option** (Mac) or **Alt** (Windows) and click a section.
   A reference like `[Faq #4 · home]` is copied; paste it into Claude with a request.
5. "What would go live if I publish?" then "Publish with the note 'First edit'".
6. "Show me the versions" and, to practise, "Roll back to the previous version".

## Good to know

- Nothing goes live until they say "publish". Each publish becomes a numbered version.
- Claude can change anything on the site: text, images, colours, fonts, layout and new
  kinds of sections. For design changes it explains the change first and asks them to
  check it in the draft preview.
- Claude won't invent rates, fees or eligibility rules; they need to supply them.

---

*For the web team:* replace the remaining `<…>` placeholder before sharing. The repository must
be public (or this file hosted elsewhere) for the raw link to open. Share it as:

```
Set up my company website for editing using the instructions at
https://raw.githubusercontent.com/arindam-viamagus/smart-web-builder/main/SETUP.md
```
