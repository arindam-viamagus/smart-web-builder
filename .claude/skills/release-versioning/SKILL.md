---
name: release-versioning
description: How this repo bumps its version, records changes in CHANGELOG.md, and handles git version tags. Load before making any git commit, bumping the version, or editing CHANGELOG.md.
---

# Versioning, changelog and tags

The version lives in `package.json` (and `package-lock.json`); it follows [Semantic Versioning](https://semver.org/). `CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Bumping the version

- Bump with `npm version <patch|minor|major> --no-git-tag-version` so `package.json` and `package-lock.json` stay in sync. Never let `npm version` create a commit or tag on its own — tagging is the developer's call (see below).
- Pick the level from what changed: `patch` for fixes and tooling/docs-only changes, `minor` for new user-facing features, `major` for breaking changes (while on `0.x`, breaking changes go in `minor`).

## Changelog

- Every change worth noting goes under `## [Unreleased]` first, grouped as `### Added` / `### Changed` / `### Fixed` / `### Removed`.
- On a version bump, rename the `[Unreleased]` entries into a `## [x.y.z] - YYYY-MM-DD` section (today's date) and leave a fresh, empty `## [Unreleased]` heading above it.
- Write entries for a developer reading the history: what changed and where, one line each — not commit-message noise.

## Commits and version tags

- **Every time you make a commit, ask the developer whether they want it version-tagged** — use `AskUserQuestion` with options like "Tag as vX.Y.Z" / "No tag", where `X.Y.Z` is the current `package.json` version. Ask after the commit succeeds (husky's pre-commit hook runs lint-staged and `check-types`, so the commit can fail). Don't tag without a yes, and don't skip the question because a tag seems obviously wanted or unwanted.
- If they say yes, create an annotated tag on that commit: `git tag -a vX.Y.Z -m "vX.Y.Z"`. Refuse to reuse a tag that already exists (`git tag -l vX.Y.Z`) — that means the version wasn't bumped; say so instead.
- Pushing the tag (`git push origin vX.Y.Z`) is a separate outward-facing step — only do it when the developer asks.
