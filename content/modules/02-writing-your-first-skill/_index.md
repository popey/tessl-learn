---
title: "Module 2 — Writing your first skill"
linkTitle: "Writing your first skill"
weight: 2
url: /modules/02-writing-your-first-skill/
description: "Author commit-conventions from scratch. Learn the SKILL.md shape, lint it, install it locally."
module:
  number: 2
  ships: "A skill you authored — your own commit-conventions, ready to install."
  duration: "45 min"
  audience: "developer"
  skill_install: "tessl install learn/02-writing-your-first-skill"
  markdown_source: "/modules/02-writing-your-first-skill/index.md"
  status: "live"
---

{{< module-header >}}

In Module 1 you installed a skill someone else wrote. In this module you write your own — a fresh version of `commit-conventions` built up from an empty file. By the end you'll know what every line of a SKILL.md does and why, you'll have linted it against the spec, and you'll have installed it into your own agent. Same end result as Module 1, but this time you understand every piece.

## What you'll build

- A skill called `my-commit-conventions` in a workspace of your own.
- A SKILL.md you wrote, validated against the Agent Skills specification.
- A locally-installed version of your skill, runnable in your agent right now.

You also install a *starter scaffold* — `learn/02-writing-your-first-skill` — which provides the worked example, a SKILL.md template, and a small set of `examples/` diffs you can lift if you want a head start.

## Prerequisites

- Module 1 completed (or at least its mental model).
- A Tessl workspace to publish into eventually. For learning, your personal workspace is fine. To create one:

  ```bash
  tessl workspace create my-workspace
  ```

- The Tessl CLI and a coding agent, as in Module 1.

## Install the starter scaffold

```bash
tessl install learn/02-writing-your-first-skill
```

This drops a reference SKILL.md, a template, and three example diffs into `.tessl/tiles/learn/02-writing-your-first-skill/`. Use them as scaffolding, not copy-paste fodder — the point of this module is that you write the skill.

## Step-by-step

### 1. Generate the skill scaffold

The CLI gives you a wizard that creates a well-formed skill directory in one shot:

```bash
tessl skill new \
  --name my-commit-conventions \
  --description "Use when the user asks for a commit message or wants help summarising staged changes. Generates a Conventional Commits–formatted message from a diff." \
  --workspace my-workspace \
  --path ./skills/my-commit-conventions
```

You'll get a directory like:

```
skills/my-commit-conventions/          ← tile root (your --path)
├── tile.json                          # tile metadata and skill manifest
└── skills/
    └── my-commit-conventions/         ← skill directory (your --name)
        └── SKILL.md                   # your skill file, stubbed and ready to edit
```

The SKILL.md you write lives at `skills/my-commit-conventions/skills/my-commit-conventions/SKILL.md` — nested inside the tile's own `skills/` directory. The `tile.json` at the tile root references it:

```json
{
  "name": "my-workspace/my-commit-conventions",
  "version": "0.1.0",
  "summary": "...",
  "private": true,
  "skills": {
    "my-commit-conventions": {
      "path": "skills/my-commit-conventions/SKILL.md"
    }
  }
}
```

> **The description field matters more than anything else.** It's the only thing the agent sees when deciding whether to load your skill. Write it as a *trigger condition* (what the user is doing) followed by a *capability statement* (what your skill does about it). Be specific. "Helps with git" is too vague to ever fire.

### 2. Write the body

Open `skills/my-commit-conventions/skills/my-commit-conventions/SKILL.md` and replace the placeholder body with this — read each line, don't just paste:

```markdown
---
name: my-commit-conventions
description: Use when the user asks for a commit message or wants help summarising staged changes. Generates a Conventional Commits–formatted message from a diff.
---

# Commit Conventions

You help the user write commit messages that follow the Conventional Commits specification.

## When you're triggered

The user has staged changes and wants a commit message, or has asked for help summarising recent changes.

## What to do

1. Read the staged diff (`git diff --cached`) if you haven't already.
2. Identify the dominant change type. Use the table below.
3. Compose a message of the form `<type>(<optional scope>): <imperative subject>`.
4. Add a short body only if the diff has consequences a future reader would want flagged — breaking changes, migrations, security fixes.
5. Show the user the message before they commit. Don't run `git commit` unless they ask.

## Type table

| Type | When |
|---|---|
| `feat` | New user-visible capability. |
| `fix` | Bug fix the user can perceive. |
| `refactor` | Internal restructure with no behaviour change. |
| `docs` | Documentation only. |
| `test` | Tests only. |
| `chore` | Tooling, deps, build, CI — anything below the user's perception. |
| `perf` | Measurable performance improvement. |

## Subject line rules

- Imperative mood ("add", not "added" or "adds").
- Lowercase first letter, no trailing period.
- Hard limit 72 characters.
- Scope is optional but useful when the repo has clear surfaces: `feat(auth):`, `fix(api):`.

## Examples

See `examples/` for diff → message pairs you can use to ground your reasoning.
```

That's a working skill. Two things to notice:

- **The body is for the agent, not the user.** Write it as if briefing a competent colleague who already knows git — *not* as a tutorial. Don't restate what's obvious.
- **The frontmatter description is the only field the agent uses to *find* this skill.** Once it's loaded, the body takes over. Get the description right and most other things forgive themselves.

### 3. Add examples (optional but recommended)

Drop a few diff/message pairs into `examples/`. Three is usually enough:

```bash
mkdir -p skills/my-commit-conventions/examples
```

Then create files like `examples/feat.md`:

````markdown
# feat

## Diff

```diff
+ export function exportToCSV(rows: Row[]) {
+   return rows.map(r => Object.values(r).join(",")).join("\n");
+ }
```

## Message

```
feat(export): add CSV exporter

Adds a single-call CSV exporter used by the new download button.
```
````

Examples don't change behaviour through magic — they're just files SKILL.md can reference. But when the body says *"see `examples/` for diff → message pairs"*, well-chosen examples make the agent's first-shot output noticeably better.

### 4. Lint your skill

Before you install or publish anything, run the linter:

```bash
tessl skill lint ./skills/my-commit-conventions
```

It validates:

- Required frontmatter fields are present.
- The description is non-trivial.
- Files referenced from SKILL.md actually exist.
- The directory matches the Agent Skills specification at [agentskills.io](https://agentskills.io/specification).

Fix anything it complains about. If lint passes, your skill is structurally sound. Whether it *behaves well* is a separate question — Module 3 is about that.

### 5. Install your skill locally

You can install the skill straight from your filesystem without publishing it to the registry:

```bash
tessl install file:./skills/my-commit-conventions
```

This is the standard authoring loop: edit SKILL.md, reinstall, try the agent, edit again. Add `--watch-local` if you want the install to re-sync as you save:

```bash
tessl install --watch-local file:./skills/my-commit-conventions
```

### 6. Try it

Stage a real change, ask your agent for a commit message, and compare its output to what `learn/01-skills-in-30-minutes` produced in Module 1. They should be similar — same job, same general shape. Differences usually point to differences in your description, body wording, or examples. Those differences are exactly what Module 3 helps you measure systematically.

## Verify it works

- `tessl skill lint` returns a clean pass.
- `tessl list` shows `my-workspace/my-commit-conventions` installed.
- A "give me a commit message" prompt triggers your skill, not the one from Module 1. (You can `tessl uninstall learn/01-skills-in-30-minutes` first if you want a clean test.)
- An unrelated prompt — *"explain this function"* — does not load the skill.

## Where to go next

You have a working, locally-installed skill. The natural next question is: **is it any good?**

That's not a vibes question. [Module 3 — Evals and scenarios](/modules/03-evals/) shows you how to answer it concretely:

- A **review eval** that scores your skill's *shape* against the spec — and can rewrite it for you.
- A **scenario set** that tests your skill's *behaviour* — runs it against real-looking inputs and grades the result.

Once a skill has both signals attached, you can publish it confidently and let other people install it without a leap of faith.
