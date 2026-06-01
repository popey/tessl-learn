---
title: "Module 4 — Building a skills library"
linkTitle: "Skills library"
weight: 4
url: /modules/04-skills-library/
description: "Group related skills into a versioned library inside a workspace. Discoverable, governable, agent-agnostic."
module:
  number: 4
  ships: "A versioned tile in your workspace containing commit-conventions plus two related skills."
  duration: "75 min"
  audience: "developer | tech lead"
  skill_install: "tessl install learn/04-skills-library"
  markdown_source: "/modules/04-skills-library/index.md"
  status: "live"
---

{{< module-header >}}

One skill is a demo. Real teams have *libraries* — coherent sets of skills that share a workspace, a versioning policy, and a publishing rhythm. This module is about that shape.

You'll take `commit-conventions` from Module 2 and group it with two siblings — `pr-description` and `release-notes` — into a versioned tile in your workspace. Consumers install the whole library with one command. You manage the lifecycle in one place.

## What you'll build

- A workspace tile called `my-workspace/git-hygiene` containing three skills.
- A published, versioned release on the Tessl registry (private to your workspace).
- A clean understanding of when to bundle skills together and when to keep them separate.

## A workspace is the answer to a real question

Until now, your skill has lived on your laptop. That's fine for learning. As soon as anyone else needs to install it, you face three problems:

1. **Discovery.** How do they know your skill exists?
2. **Versioning.** When you change it, how do they pick up the new version safely?
3. **Trust.** How do they know it's been linted, reviewed, evaluated?

**Workspaces** answer all three. A workspace is a private, named registry namespace. Tiles published into it are versioned, discoverable through `tessl search`, and carry their review eval scores with them. Workspaces have roles — *member*, *publisher*, *manager*, *owner* — so you control who can publish into them.

A *tile* is the publishable unit inside a workspace. One tile can bundle:

- One skill (the simple case).
- Multiple related skills (a library).
- Skills + rules + documentation (a richer context bundle).

Tiles are agent-agnostic. The same `my-workspace/git-hygiene@1.0.0` installs into Claude Code, Cursor, Codex, or Gemini in the format each one expects.

## Prerequisites

- Modules 2 and 3 completed — you have a linted, evaluated `commit-conventions`.
- A workspace you can publish into. From Module 2:

  ```bash
  tessl workspace create my-workspace
  ```

Install the scaffold for this module:

```bash
tessl install learn/04-skills-library
```

It includes reference SKILL.md files for `pr-description` and `release-notes`, plus a sample multi-skill tile structure you can use as a layout reference.

## Step-by-step

### 1. Decide what belongs in the library

A library is not "everything one team has ever written." It's a coherent group of skills that share an audience, a problem space, and a versioning rhythm. For this module the group is *git hygiene*:

- `commit-conventions` — write a good commit message.
- `pr-description` — write a good PR description from the branch's commits.
- `release-notes` — generate release notes from the PRs between two tags.

The shared shape: each takes git context and produces text humans need to read. Same audience, same problem space, same likely update cadence. That's the library.

> **Heuristic.** If skill B's release cycle would always lag skill A's by weeks, they probably belong in separate tiles. Versioning skills together means versioning them *together*.

### 2. Create the tile

Use the tile wizard. The first skill you put inside it can be created in one shot:

```bash
tessl tile new \
  --name my-workspace/git-hygiene \
  --summary "Skills for clean git workflows: commits, PRs, release notes" \
  --path ./tiles/git-hygiene \
  --workspace my-workspace
```

You'll get:

```
tiles/git-hygiene/
├── tile.json          # name, version, summary, list of skills
└── skills/
    └── (empty for now)
```

Open `tile.json` and look at the shape:

```json
{
  "name": "my-workspace/git-hygiene",
  "version": "0.1.0",
  "summary": "Skills for clean git workflows: commits, PRs, release notes",
  "skills": {}
}
```

Versioning is semver — `MAJOR.MINOR.PATCH`. Start at `0.1.0` while you're iterating; bump to `1.0.0` when the shape is stable enough for other teams to depend on.

### 3. Add the first skill

Copy your existing `commit-conventions` into the tile's `skills/` directory:

```bash
cp -r ./skills/my-commit-conventions ./tiles/git-hygiene/skills/commit-conventions
```

Then update `tile.json` to declare it (or use the wizard via `tessl skill import`):

```json
{
  "name": "my-workspace/git-hygiene",
  "version": "0.1.0",
  "summary": "Skills for clean git workflows: commits, PRs, release notes",
  "skills": {
    "commit-conventions": { "path": "skills/commit-conventions/SKILL.md" }
  }
}
```

Lint the whole tile to make sure it's coherent:

```bash
tessl tile lint ./tiles/git-hygiene
```

### 4. Add the sibling skills

Bring in `pr-description` and `release-notes`. Reference SKILL.md files for both are below — copy them into `skills/pr-description/SKILL.md` and `skills/release-notes/SKILL.md` and adjust to your house style. The key thing each one needs is a clear `description` that doesn't overlap with the others:

**`skills/pr-description/SKILL.md`**

```markdown
---
name: pr-description
description: Use when the user is opening a pull request and wants a description, or asks to describe what changed in their branch. Generates a structured PR description from the commits between the branch and main.
---

# PR Description

You help the user write a pull request description that clearly communicates what changed, why, and what reviewers should focus on.

## When you're triggered

The user is about to open a PR, or has asked for help describing the changes in their current branch.

## What to do

1. Get the commits between the current branch and main: `git log main..HEAD --oneline`
2. For each commit, note the type (feat/fix/refactor/etc.) and subject.
3. Identify the dominant theme — what is the overall change trying to accomplish?
4. Write a description using the structure below.
5. Show the description before the user submits. Don't open the PR unless they ask.

## Structure

**What changed** — one sentence, the dominant theme, written as a completed action: "Adds X", "Fixes Y", "Refactors Z to..."

**Why** — one or two sentences on the motivation. What problem does this solve?

**What to review** — a short bulleted list of anything a reviewer might question: non-obvious logic, tradeoffs, breaking changes. Omit if there's nothing unusual.

**Testing** — how was this tested? What should a reviewer run to verify it?

## Subject line rules

- Keep the PR title to 72 characters.
- Use the same Conventional Commits type as the dominant commit: `feat:`, `fix:`, `refactor:`, etc.
- Scope is optional: `feat(auth): ...`
```

**`skills/release-notes/SKILL.md`**

```markdown
---
name: release-notes
description: Use when the user is preparing a release and wants notes, or asks what changed between two versions or tags. Generates human-readable release notes from commits between two refs.
---

# Release Notes

You help the user write release notes that give downstream consumers — other developers, end users, or both — a clear picture of what changed in a release.

## When you're triggered

The user is cutting a release and wants notes, or has asked what changed between two tags or refs.

## What to do

1. Establish the range. Ask if not clear: "Which two tags or commits should I compare?" Default to last tag vs HEAD: `git log $(git describe --tags --abbrev=0)..HEAD --oneline`
2. Group changes by Conventional Commits type from the commit subjects.
3. Flag any breaking changes first. A `!` suffix or the word "breaking" in a commit triggers this.
4. Write the release notes using the structure below.

## Structure

**Breaking changes** — omit section if none. Each item names the change and what the consumer must do.

**What's new** — `feat:` commits. User-facing language. Not "add exportToCSV function" — "Export data to CSV."

**Fixes** — `fix:` commits. Describe what was broken, briefly.

**Under the hood** — `refactor:`, `chore:`, `perf:`, `docs:` commits. Include only if downstream developers need to know: dependency upgrades, internal API changes, notable performance improvements.

## Tone

Write for the reader who will consume this release, not the developer who wrote it. Translate technical changes into user-visible outcomes wherever possible.
```

- `commit-conventions` — *"the user wants a commit message"*
- `pr-description` — *"the user is opening a PR and wants a description"*
- `release-notes` — *"the user is preparing a release and wants notes between tags"*

If two skills' descriptions overlap, the agent will get confused about which one to load. Overlap is the most common reason a library underperforms in practice.

Final `tile.json`:

```json
{
  "name": "my-workspace/git-hygiene",
  "version": "0.1.0",
  "summary": "Skills for clean git workflows: commits, PRs, release notes",
  "skills": {
    "commit-conventions": { "path": "skills/commit-conventions/SKILL.md" },
    "pr-description":     { "path": "skills/pr-description/SKILL.md" },
    "release-notes":      { "path": "skills/release-notes/SKILL.md" }
  }
}
```

### 5. Install the whole library locally to dogfood

Before publishing, install the tile from your filesystem and try all three skills against your real workflow:

```bash
tessl install --watch-local file:./tiles/git-hygiene
```

Make some commits. Open a PR. Cut a release. Each prompt should load the right skill, and the three skills shouldn't trip over each other. If they do, tighten the descriptions before publishing.

### 6. Publish to your workspace

When the tile feels stable:

```bash
tessl tile publish ./tiles/git-hygiene
```

What happens server-side:

- The tile is linted again.
- All three skills are validated against the Agent Skills spec.
- A **review eval runs automatically** against each skill — the same one you ran by hand in Module 3. Scores appear on the tile's registry page within minutes.
- The version (`0.1.0` for the first publish) is locked. Future publishes need a `--bump patch|minor|major` or an explicit version edit.

After it lands, anyone in `my-workspace` can install the whole library with one command:

```bash
tessl install my-workspace/git-hygiene
```

Or pin a specific version:

```bash
tessl install my-workspace/[email protected]
```

### 7. Iterate

The library is in flight. Editing one skill, re-publishing, and bumping the version is now a one-line loop:

```bash
# edit SKILL.md for commit-conventions
tessl tile publish ./tiles/git-hygiene --bump patch
# new version: 0.1.1
```

Consumers who installed with `tessl install my-workspace/git-hygiene` can pick up the patch with:

```bash
tessl update my-workspace/git-hygiene
```

`tessl outdated` shows them which tiles have new versions available. Same shape as npm or pip — just for context, not code.

## Verify it works

- `tessl list` shows `my-workspace/git-hygiene` installed locally with three skills inside it.
- The tile's registry page (via `tessl tile info my-workspace/git-hygiene`) shows a review eval score for each skill, set automatically on publish.
- Each skill loads on the right prompt and only the right prompt — descriptions don't overlap.
- You can `tessl install my-workspace/git-hygiene` cleanly into a *different* repo. That's the discoverability + distribution test passing in one shot.

## Where to go next

You have a library. One person uses it. The next leap is the one most teams stumble on: **getting forty other people to use it too — and trusting them to publish back into it.**

That's [Module 5 — Rolling out to a team](/modules/05-rolling-out-to-a-team/). It's written for AI Enablement Leads and tech leads. Roles, eval gates on publish, posture, and the org-readiness checklist.
