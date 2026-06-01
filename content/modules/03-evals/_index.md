---
title: "Module 3 — Evals and scenarios"
linkTitle: "Evals and scenarios"
weight: 3
url: /modules/03-evals/
description: "Prove your skill works. Review evals catch shape problems; scenarios catch behaviour problems. Generate, edit, and run them."
module:
  number: 3
  ships: "An eval scaffold for commit-conventions, plus a generated scenario set you can edit and re-run."
  duration: "60 min"
  audience: "developer | tech lead"
  skill_install: "tessl install learn/03-evals-and-scenarios"
  markdown_source: "/modules/03-evals/index.md"
  status: "live"
---

{{< module-header >}}

Your skill exists. It might work. *Might* is not a quality bar.

This module gives you two quality signals that turn *"I think it works"* into *"here's the score"*:

1. **Review evals** — a fast structural check. Does the skill follow best practice? Run automatically on publish. Cheap.
2. **Task evals via scenarios** — behavioural tests. Given this input, did the skill produce a good output? Slower, deeper, run when you ask for them.

Both come out the box. By the end of this module you'll have a numeric review eval score on your skill, a generated scenario set you've edited by hand, and a task eval run with results you can read in your terminal.

## What you'll build

- A `commit-conventions` skill that's been optimised by a review eval pass — measurably better than where you left it in Module 2.
- A generated scenario set in `evals/`, sourced from real git commits.
- A task eval run that scores the skill against those scenarios, baseline vs. with-context.

## Why two kinds of eval?

A SKILL.md can be **well-formed but wrong**. It can pass lint, follow the spec, and still produce bad commit messages because the body is missing a key instruction. Conversely it can produce great messages despite being scruffy. Structural and behavioural quality are different things; you need a signal for each.

- **Review evals** answer: *is the skill built well?* They look at structure, frontmatter, instruction clarity, missing fields, ambiguous descriptions.
- **Task evals** answer: *does the skill do the job?* They run the skill against scenarios and grade the output against a rubric.

Hamza's framing from the field: review evals are the cheap, always-on signal that gets you out of "it builds" and into "it's not embarrassing." Task evals are the heavier signal you need before rolling something out.

## Prerequisites

- Module 2 completed — you have `my-commit-conventions` linted and installed.
- A repository linked to a Tessl project. Codebase evals attach to a project so results stay tied to your repo over time:

  ```bash
  tessl project create
  ```

Install this module's scaffold:

```bash
tessl install learn/03-evals-and-scenarios
```

It includes a pre-baked `evals/` directory you can use as a reference, plus a small sample repo at `examples/sample-repo/` with real commits you can generate scenarios from.

## Step-by-step

### 1. Run a review eval

Start with the cheap signal. From your skill directory:

```bash
tessl skill review ./skills/my-commit-conventions
```

You'll see a structured report:

```
Reviewing skills/my-commit-conventions...

Overall score: 78 / 100

Structure         ✓ 95 / 100
Frontmatter       ✓ 88 / 100
Description       ⚠ 60 / 100  — could be more specific about when to use
Body clarity      ⚠ 70 / 100  — type table is good; subject rules could be tighter
Examples          ✓ 90 / 100

Suggestions:
  - Description: name the trigger phrases users actually say ("commit message", "summarise changes")
  - Subject rules: collapse the four bullets into a single rule block
```

That's your structural quality score. 78 isn't bad for a hand-rolled first skill, but you can do better.

### 2. Let the review eval rewrite it

The optimizer runs the same review eval in a loop, applying improvements each round until it converges or hits the iteration cap:

```bash
tessl skill review --optimize --max-iterations 5 ./skills/my-commit-conventions
```

It'll show you each round of changes before applying them. Accept them, reject them, or use `--yes` to auto-apply. Re-run a plain review when it finishes:

```bash
tessl skill review ./skills/my-commit-conventions
# Overall score: 94 / 100
```

That's the loop Hamza demos in front of customers: *"good enough to exist"* → *"good enough to push wider"* in under a minute, without you writing more prose.

> **What review evals can't see.** They look at structure, not behaviour. A skill can score 100 / 100 on review and still produce wrong commit messages. That's what scenarios are for.

### 3. Generate scenarios from real commits

Scenarios are behavioural test cases: an input fixture, an instruction, and a rubric to grade the output. You can write them by hand, but the CLI can generate them from real commits in a repository — which produces far more realistic scenarios than anything you'd invent.

Pick a small repo with a tidy commit history. The scaffold ships one at `examples/sample-repo/`. Use the repo selector to browse:

```bash
tessl repo select-commits learn-org/sample-repo --since 2026-04-01 --count 20
```

Pick five or six commits with a mix of `feat`, `fix`, `refactor`, `chore`. Then generate:

```bash
tessl scenario generate learn-org/sample-repo \
  --commits abc123,def456,789aaa,bbb222,ccc333 \
  --workspace my-workspace
```

The CLI hands the request off to the server and polls until it's done. You can `Ctrl-C` to detach — runs keep going. Check status any time:

```bash
tessl scenario list --mine
tessl scenario view --last
```

When it's complete, pull the scenarios down to your local `evals/` directory:

```bash
tessl scenario download --last --output evals --strategy merge
```

### 4. Look at what got generated

Your `evals/` folder now looks like this:

```
evals/
├── 7a8b2c1-add-csv-exporter/
│   ├── task.md          # task brief: "the user has just staged these changes..."
│   ├── criteria.json    # weighted rubric: what counts as a good answer
│   └── scenario.json    # the fixture: repo URL, commit ref, files to exclude
├── 4f9e0d2-fix-null-pointer/
│   └── ...
└── ...
```

Each scenario is a self-contained test case. Open one:

- **`task.md`** is what gets handed to the agent. *"You're being asked for a commit message. Here is the staged diff…"*
- **`criteria.json`** is the grading rubric. Each item has a weight. Example: *"Subject uses the correct type prefix (feat/fix/refactor/...)"* — weight 3.
- **`scenario.json`** describes the fixture: which repo, which commit to snapshot, which files to *exclude* so the agent has to actually use the skill rather than reading the commit message that already exists.

### 5. Edit a scenario

This is where evals stop being magic and start being yours. Open `criteria.json` from one of the generated scenarios. You'll see machine-written checklist items. They're a starting point, not gospel.

```json
{
  "items": [
    { "id": "type-prefix",  "weight": 3, "description": "Uses a valid Conventional Commits type prefix" },
    { "id": "imperative",   "weight": 2, "description": "Subject is in the imperative mood" },
    { "id": "length",       "weight": 1, "description": "Subject is ≤ 72 characters" },
    { "id": "no-trailing-period", "weight": 1, "description": "Subject has no trailing period" }
  ]
}
```

Add a rule you care about. For example, *"if the diff includes a migration, the body must flag it"*:

```json
{ "id": "flag-migrations", "weight": 4, "description": "If the diff includes a database migration, the body explicitly flags it" }
```

Edit `task.md` if the task brief feels off. The point is to bend the scenario towards what *you* mean by a good commit message, not to ship the LLM's first guess as ground truth.

### 6. Run the eval

Now run all the scenarios against your skill:

```bash
tessl eval run ./evals/ --workspace my-workspace
```

The CLI auto-detects you're running a codebase eval (because the directory contains `scenario.json` fixtures). By default it runs each scenario twice — once **without** your skill loaded (the *baseline*) and once **with**. That's how you measure whether the skill actually helps.

Watch the output. When it completes, you'll get a per-scenario breakdown plus a summary:

```
Eval run cf91-...
  18 scenarios · 2 variants each · 36 total runs
  baseline (without-context):    62%   — agent guesses Conventional Commits some of the time
  with-context (with skill):     91%   — skill catches the cases baseline missed

  Per-rubric breakdown
    type-prefix:           baseline 78%   with-skill 100%
    imperative:            baseline 65%   with-skill 92%
    flag-migrations:       baseline 11%   with-skill 88%   ← this is the rule you added
```

That's the answer to *is this skill any good*. Numerically. Repeatably.

### 7. View results in detail

```bash
tessl eval view --last
```

Drills into each scenario: the model's output, the rubric scores, and where the variants diverged. If you want to compare two runs (say, before and after an edit to SKILL.md), use `tessl eval list` to find the IDs and `tessl eval view <id>` for each.

If a run fails for transient reasons, retry it:

```bash
tessl eval retry --last
```

## Verify it works

- `tessl skill review` returns a score in the 90s.
- `evals/` contains a generated scenario set you've edited by hand.
- `tessl eval list --mine` shows at least one completed run, with a measurable lift between baseline and with-context.
- Your edited rubric item shows up in the per-rubric breakdown — proof your changes flowed all the way through.

## Where to go next

You have one skill, evaluated. Most teams need more than one. [Module 4 — Building a skills library](/modules/04-skills-library/) shows you how to group related skills into a versioned tile inside a workspace — `commit-conventions` joined by `pr-description`, `release-notes`, and friends — so consumers install the whole library and your team manages it as a unit.
