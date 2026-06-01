---
title: "Module 1 — Skills in 30 minutes"
linkTitle: "Skills in 30 minutes"
weight: 1
url: /modules/01-skills-in-30-minutes/
description: "Install a skill, run it, see what changed. The fastest path to feeling what a skill is."
module:
  number: 1
  ships: "A `commit-conventions` skill you install into your coding agent."
  duration: "30 min"
  audience: "developer"
  skill_install: "tessl install learn/01-skills-in-30-minutes"
  markdown_source: "/modules/01-skills-in-30-minutes/index.md"
  status: "live"
---

{{< module-header >}}

You've probably heard people talk about *skills* for coding agents. This module is the 30-minute version of finding out what they actually are.

The short answer: a **skill** is a small, named, versioned bundle of instructions and supporting context that a coding agent loads on demand to do one specific job well. Think of it as a tightly-scoped expert your agent can summon when it spots a relevant task. In this module you install one, run it, and see what changes about your agent's behaviour.

## What you'll build

By the end of this module you'll have:

- The `learn/01-skills-in-30-minutes` skill installed in a repo of your choice.
- A working understanding of where the skill lives on disk and how the agent finds it.
- Your first agent interaction that visibly *uses* the skill — a generated commit message that follows Conventional Commits, drawn from a real diff.

## What a skill actually is

A skill is three things stitched together:

1. **A `SKILL.md` file** — markdown with frontmatter. The frontmatter tells the agent *when* to load the skill (the `description` field). The body tells it *how* to do the job. This file is the contract.
2. **Optional supporting files** — examples, helper scripts, reference data, sub-skill bundles. Anything the SKILL.md references.
3. **A package wrapper** — in Tessl this is called a *tile*. The tile gives the skill a name (`workspace/tile-name`), a version, and a place in the registry so anyone can install it.

That's it. No magic, no service running in the background. The agent reads SKILL.md when its `description` matches the work in front of it, follows the instructions, and produces output. Versioning, distribution, and quality signals sit around the skill, not inside it.

> **The mental model.** Think of skills as the agent equivalent of small, well-tested libraries: each one does one thing, and your agent picks the right one for the job at hand.

## Prerequisites

You need three things on your machine:

- A coding agent. Module examples assume **Claude Code** or **Cursor**, but skills are agent-agnostic — Codex and Gemini work too.
- The **Tessl CLI**. Install with `curl -fsSL https://tessl.io/install.sh | sh`, then run `tessl login`.
- A repository to install into. Any git repo will do. Spin up an empty one if you'd rather start clean:

```bash
mkdir try-skills && cd try-skills
git init
```

If you haven't initialised Tessl in this repo yet, do that now. It writes a `tessl.json` manifest and configures your agent's MCP integration:

```bash
tessl init --agent claude-code
# or: tessl init --agent cursor
```

## Step-by-step

### 1. Install the skill

```bash
tessl install learn/01-skills-in-30-minutes
```

You'll see something like:

```
✓ Resolved learn/[email protected]
✓ Installed to .tessl/tiles/learn/01-skills-in-30-minutes/
✓ Updated tessl.json
✓ Synced to .claude/skills/commit-conventions/
```

Two things just happened. Tessl downloaded the tile into `.tessl/tiles/` (the canonical, agent-agnostic location) and *synced* it into the format your specific agent expects — `.claude/skills/` for Claude Code, `.cursor/rules/` for Cursor. That sync is why the same tile works in different agents without you doing extra work.

### 2. Look at what you just installed

Open `.tessl/tiles/learn/01-skills-in-30-minutes/`. You'll find:

```
01-skills-in-30-minutes/
├── tile.json              # versioned package metadata
└── skills/
    └── commit-conventions/
        ├── SKILL.md       # the contract: when to use, how to do it
        └── examples/
            ├── feat.diff
            ├── fix.diff
            └── chore.diff
```

Open `SKILL.md`. The frontmatter looks like this:

```yaml
---
name: commit-conventions
description: Use when the user asks for a commit message, or has staged changes and wants help summarising them. Generates a Conventional Commits–formatted message from a diff.
---
```

That `description` field is what the agent reads to decide *whether to use* this skill on any given turn. The body of the file tells it *how*. Read the body — it's short. That's deliberate: SKILL.md should fit comfortably in your head.

### 3. Trigger the skill

Stage some real changes in your repo. If you're using the empty `try-skills/` you spun up, create a quick file:

```bash
echo "# Try Skills" > README.md
git add README.md
```

Then ask your agent — in Claude Code, Cursor's chat, whatever you're using:

> *"What's a good commit message for the staged changes?"*

The agent should recognise the prompt matches the skill's `description`, load SKILL.md, look at your staged diff, and propose something like:

```
docs: add initial README

Adds a placeholder README to seed the repo.
```

Try staging different changes — a new function, a bug fix, a dependency bump — and ask again. Notice the prefix changes: `feat:`, `fix:`, `chore:`, `refactor:`. That's the skill doing its job.

## Verify it works

Three quick checks:

- `tessl list` shows `learn/01-skills-in-30-minutes` installed with its version.
- Your agent's skill directory (`.claude/skills/` or `.cursor/rules/`) contains the synced `commit-conventions` files.
- A prompt that doesn't match the description — *"explain this function"* — does **not** load the skill. That's important. Skills load only when relevant; they're not always-on context.

If the skill doesn't trigger, the most common cause is a too-narrow prompt. The `description` field is doing fuzzy matching, not regex — say the words "commit", "message", or "staged changes" and you'll hit it.

## Where to go next

You've installed a skill, watched the agent pick it up, and seen the difference it makes. The obvious next question is: **how do I write one?** That's [Module 2 — Writing your first skill](/modules/02-writing-your-first-skill/). You'll author your own version of `commit-conventions` from scratch, learn the SKILL.md anatomy properly, and lint it before installing it locally.

If you'd rather poke around first, two CLI commands worth knowing:

- `tessl search` — interactive search of the registry.
- `tessl tile info learn/01-skills-in-30-minutes` — show this tile's full metadata, including review eval score.

That eval score is a quality signal we'll come back to in Module 3.
