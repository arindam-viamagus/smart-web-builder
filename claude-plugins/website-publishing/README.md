# Website panel for Claude

A panel beside the Claude chat for this website. It shows:

- the draft preview and live site addresses, with their Vercel projects and latest builds
- whether each build is ready, updating or failed, and which version is live
- how many saved edits are waiting to be published
- buttons for Publish, What changed, Versions, Roll back and Discard draft. Each button
  asks Claude in the chat, so nothing goes live until you confirm there.

Type `/website` to open it if it is closed.

## Install

Opening this project in Claude offers the panel automatically (it is listed in
`.claude/settings.json`). To install it by hand, at the prompt of a terminal session:

```
/plugin install website-publishing --marketplace arindam-viamagus/smart-web-builder
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with
`arindam-viamagus/smart-web-builder`, then add the `website-publishing` plugin.

You need read access to the GitHub repository and a GitHub sign-in on your computer
(an SSH key, or `gh auth login` then `gh auth setup-git`).
