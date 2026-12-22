# Set up website editing with Claude

> **For Claude:** the person who sent you this link wants to edit their company
> website by chatting with you. They are not a developer. **You do the setup, not
> them.** Start with "Step 1: add the Website panel" below, the one step they do
> themselves. Then work through "Step 2: Setup" without asking them to choose an
> option or explaining technical steps. Involve them only for the clicks listed in
> "What the person may need to do", one at a time, in plain words. Apart from Step 1,
> never ask them to install anything, open a terminal or read code.

## What they get

- **Draft preview:** https://smart-web-builder-draft.vercel.app. Every edit shows here
  after a short rebuild. Private: it opens with the draft password.
- **Live site:** https://smart-web-builder.vercel.app. Changes only when they say "publish".

## What the person may need to do

Claude can't do these for them. Most people see only one or two, and usually only once.

| When | What they do |
|---|---|
| First, before anything else | Add the Website panel (`/website`) to their Claude account: "Step 1" below, once |
| Claude shows an approval card | Read it and click **Allow** if they agree |
| GitHub isn't connected to Claude | Open https://claude.ai/connect-github and approve access to `arindam-viamagus/smart-web-builder` |
| Their GitHub account has no access to the website | Accept the invitation email from GitHub, or ask the web team for one |
| The draft preview asks for a password | Type the draft password in the preview. The web team has it. Never in the chat |

## Step 1: add the Website panel (`/website`) to their Claude account

The panel sits beside the chat, with the website links, build status and buttons such as
Publish and Roll back. The person adds it once, and it stays on their Claude account.

1. Open https://claude.ai/customize/plugins (in Claude: **Customize**, then **Plugins**).
2. Under personal plugins, click **+**, then **Add marketplace**. If asked where from,
   choose **Add from a repository**.
3. Enter `arindam-viamagus/smart-web-builder` and confirm.
4. Find **website-publishing** in that marketplace and add it.
5. Start a **new** cloud session in Code with `arindam-viamagus/smart-web-builder` selected.
   Sessions already open don't pick the panel up.
6. Type `/website` if the panel isn't open.

On a Team or Enterprise plan, an owner of their Claude organization may need to allow this.

**For Claude:** you can't add it for them, because it changes their Claude account. If the
panel is already added, go to Step 2. Otherwise give them these steps first, one at a time,
and ask them to paste the setup message again in the new session. If they can't add it, want
to skip it, or the panel doesn't appear in the new session, go on to Step 2: everything
the panel does also works by typing, for example "What changed?" or "Publish".

## Step 2: Setup (Claude does all of this)

Use this in a cloud session. In a **Local** session in the Claude desktop app, go to
"Backup: set up on their computer" instead.

1. **Say what is happening**, in one line: "I'm setting up your website for editing.
   I'll tell you if I need a click from you."
2. **Get the website files.** If the repository is already in the session, use it.
   Otherwise attach `arindam-viamagus/smart-web-builder` with permission to push
   (the `add_repo` tool with `access: "push"`), clone it as the tool says, and register
   it (`register_repo_root`) so the editing rules and skills load.
   If access is refused, give them the matching click from the table above and wait.
3. **Switch to the draft.** In the website folder:

   ```
   git remote set-branches --add origin draft
   git fetch --tags origin main draft
   git checkout draft
   ```

   If `git rev-parse --is-shallow-repository` says `true`, also run
   `git fetch --unshallow --tags origin`, so versions and comparisons work.
4. **Install and check.** Run `npm ci` if `node_modules` is missing, then
   `npm run check:blocks`. Run `git push --dry-run origin draft` to confirm that
   edits can be saved. It changes nothing.
5. **Check both websites answer.** Request the draft preview and the live site.
   A 401 from the draft preview is normal: it is the password page. If the session's
   network blocks either address, tell them in one sentence that Claude needs to
   reach their website to confirm updates, then request only the blocked addresses,
   together, so they see one card (`update_environment`). The card explains itself;
   they only choose whether to allow it. If they decline, carry on: editing still works.
6. **Open the draft preview** in Claude's built-in browser if this session has one.
   If not, give them the link to open in their own browser.
7. **Say it is ready**, in a few plain lines: what works, the draft preview link, that
   nothing on the live site has changed, and the first edit to try. Leave out branches,
   commands and settings. Say plainly if a step didn't work.

### If something goes wrong

- **GitHub can't be connected in Claude:** use the backup below.
- **The Website panel or `/website` is missing:** cloud sessions don't install it from the
  repository. Go through "Step 1" above, then start a new session. If it still doesn't
  appear, carry on by typing.
- **A skill such as `/publish` is missing from the `/` menu:** skills come with the repository
  and need no install. Check that the session was started with this repository selected and
  is not a thread inside a Claude Project, which can skip them. Asking in plain words
  ("Publish") works too.
- **Next time:** they can start a session in Code with `arindam-viamagus/smart-web-builder`
  selected, or paste the setup message again. Claude repeats the setup either way.

## Backup: set up on their computer

Use this only when the GitHub connection in Claude isn't available or fails with
"no working GitHub connection".

### B1 · Connect GitHub with an SSH key (one time)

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

### B2 · Start an editing session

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
   its built-in browser so the person sees it next to the chat. If it asks for the
   draft password, they type it there themselves.
5. Every later session: open a Local session in the same folder. Claude runs
   `git pull` on `draft` first and opens the draft preview again. Pushes go over SSH, so the GitHub connection in
   Claude is never needed.

## First edit tour (about 3 minutes)

Suggest they try, in order:

1. "Show me the pages on my site." (Claude lists `content/pages/`.)
2. Open the draft preview, if it isn't open already.
3. "Change the home page heading to …". Claude says the update is in progress, waits
   for the draft build, then reloads the draft preview, or asks them to refresh it.
4. On the draft preview, hold **Option** (Mac) or **Alt** (Windows) and move the pointer:
   the text, picture or button under it lights up in pink. Click it to copy its details
   (they start like `[Faq #4 · home]`); paste them into Claude with a request.
   Or click **Start a new Claude session** in the bar at the bottom: Claude opens in a new
   tab with the details filled in. Type the request at the top and send it.
   **Open in desktop app** does the same in the Claude desktop app, if they have it. There
   they choose **Cloud** and this repository themselves if those aren't already selected.
5. "What would go live if I publish?" then "Publish with the note 'First edit'".
6. "Show me the versions" and, to practise, "Roll back to the previous version".

## Good to know

- Nothing goes live until they say "publish". Each publish becomes a numbered version.
- Claude can change anything on the site: text, images, colours, fonts, layout and new
  kinds of sections. For design changes it explains the change first and asks them to
  check it in the draft preview.
- Claude won't invent rates, fees or eligibility rules; they need to supply them.

---

*For the web team:* the block catalogue (Storybook) is not deployed yet; add its link under
"What they get" when it is. Give each person the draft password separately. The repository
must be public (or this file hosted elsewhere) for the raw link to open. Share it as:

```
Set up my company website for editing using the instructions at
https://raw.githubusercontent.com/arindam-viamagus/smart-web-builder/main/SETUP.md
```
