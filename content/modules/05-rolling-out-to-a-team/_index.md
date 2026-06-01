---
title: "Module 5 — Rolling out skills to a team"
linkTitle: "Rolling out to a team"
weight: 5
url: /modules/05-rolling-out-to-a-team/
description: "For AELs and tech leads. Roles, eval gates on publish, posture, and the org-readiness checklist."
module:
  number: 5
  ships: "An org-readiness checklist plus the Skills Posture tool — the same one used in Building in the Open."
  duration: "90 min"
  audience: "AEL | tech lead"
  skill_install: "tessl install learn/05-team-rollout"
  markdown_source: "/modules/05-rolling-out-to-a-team/index.md"
  status: "live"
---

{{< module-header >}}

> **This module is for teams.** If you're building skills for yourself, or for a small team where everyone installs what they want — Modules 1–4 are everything you need. Come back here when someone asks you to *"sort out skills for the org"*.

Modules 1–4 were about *making* skills. This one is about *running* them — across forty developers, three teams, an audit-conscious security stakeholder, and a roadmap that was never going to wait.

The audience here is **AI Enablement Leads**, tech leads, and platform engineers. If that's not you yet, bookmark this page and move on.

## What you'll build

- A governed workspace: roles assigned, publishing gated, members invited.
- An eval policy that gates publishes on review eval score.
- A workspace inventory you can show your security and platform stakeholders.
- A completed **Skills Posture** assessment — the same tool from the Building in the Open initiative — that tells you where your org is and what to do next.

## The shape of the problem

Most teams hit the same three pains in the same order. Names match the field; the problem doesn't change.

1. **Long-tail and visibility.** You have producers — twenty, thirty, forty of them — already writing skills *somewhere*. Personal Cursor rules. Markdown files in random repos. A `.claude/` directory checked into one project. You can't see them all, can't tell if they overlap, and can't tell which ones matter.
2. **Quality.** You can't roll anything wider until you can answer *"is this skill any good?"* with a number you trust.
3. **Cross-repo context.** Internal services have consumer-facing context — auth conventions, how to call the billing API, where the shared types live. That context lives in heads and chat threads. You want it as a skill, attached to the service that owns it.

Tessl's answer to all three is the same: a **workspace registry** with versioned tiles, automatic review evals, optional task evals, and one install command that works across every agent.

This module is the playbook for getting there.

## Prerequisites

- Modules 2–4 completed, or equivalent practice. You should be comfortable creating a workspace, publishing a tile, and reading an eval result.
- A workspace you own. If you don't yet:

  ```bash
  tessl workspace create acme-platform
  ```

- SSO connected if your org needs it (see `tessl init --help` and the SSO docs for your IdP).

Install the scaffold:

```bash
tessl install learn/05-team-rollout
```

It includes a **Skills Posture checklist** as a markdown document you fill in, a sample governance policy, and the eval gate scripts used below.

## Step-by-step

### 1. Set the roles before anyone publishes

Workspaces have four roles, in increasing power:

- **member** — can read tiles in the workspace.
- **publisher** — can publish tiles into the workspace.
- **manager** — publisher plus member management.
- **owner** — manager plus workspace deletion.

For a team rolling skills out for the first time, the right starting allocation is usually:

- **Everyone in scope:** `member`. Default to read-only.
- **Two to four trusted producers:** `publisher`. The people you'd let merge to `main`.
- **You + one backup:** `manager`.
- **You:** `owner`.

Add them:

```bash
tessl workspace add-member \
  --workspace acme-platform \
  --username alice \
  --role publisher

tessl workspace list-members acme-platform
```

> **Resist the urge to make everyone a publisher.** The point of a workspace is that the registry is curated. Five trusted publishers producing reviewed tiles beats forty producers publishing whatever.

### 2. Decide what counts as a passing skill

Before anyone publishes, agree on the quality bar. Review evals run automatically on every publish — what you decide here is the *threshold* below which you don't accept a publish.

A sensible starting policy — copy this into `policy.md` in your repo and adjust the thresholds to match your team's bar:

```markdown
# Skills Governance Policy

Owner: [your name]

## Quality thresholds

| Signal | Threshold | Action if missed |
|---|---|---|
| Review eval score | ≥ 85 / 100 | Block publish; producer runs `tessl skill review --optimize` first |
| Task eval coverage | ≥ 1 scenario set per skill | Warn on publish; required before tile reaches `1.0.0` |
| Description specificity | Manual review | Manager spot-checks first three publishes per new producer |

## Roles

| Role | Who | Responsibilities |
|---|---|---|
| owner | [name] | Workspace configuration |
| manager | [name], [backup] | Member management, policy updates |
| publisher | [list] | Publishing and maintaining tiles |
| member | Everyone in scope | Installing and using tiles |

## Cadence

- Eval scores reviewed quarterly.
- Posture assessment run quarterly (see `posture-checklist.md`).
- Policy reviewed every six months or after a significant incident.
```

You can wire the score threshold into CI with the `--threshold` flag on review:

```bash
tessl skill review --threshold 85 ./skills/commit-conventions
# exits non-zero if below 85, perfect for blocking a PR
```

Add this workflow to `.github/workflows/skills-gate.yml` — it runs on every PR that touches `skills/` or `tiles/`:

```yaml
name: Skills eval gate
on:
  pull_request:
    paths:
      - 'skills/**'
      - 'tiles/**'
jobs:
  eval-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install Tessl CLI
        run: curl -fsSL https://tessl.io/install.sh | sh
      - name: Review changed skills
        run: |
          git diff --name-only origin/main...HEAD \
            | grep -E '^(skills|tiles/.*/skills)/' \
            | xargs -I{} dirname {} | sort -u \
            | xargs -I{} tessl skill review --threshold 85 {}
```

That's your first eval gate.

### 3. Bring existing skills under governance

Most orgs are not starting from zero. You have a long tail of skills *somewhere*, owned by developers who don't yet know your workspace exists. Two paths:

- **Voluntary onboarding.** Identify your active producers — the thirty to forty people doing the most agent work — and pair-publish their best skill into the workspace with them. Five conversations buys you ten tiles and a set of internal champions.
- **Claiming flow.** For skills already on GitHub, `tessl install github:owner/repo --skill <name>` brings them under Tessl's view without moving them. Producers can then `tessl skill publish` them into the workspace properly when they're ready. The point is to make the path *easier* than not using Tessl, not to force a migration.

Either way, get a baseline inventory:

```bash
tessl list --workspace acme-platform
```

That's your starting view of *how many skills do we actually have*.

### 4. Wire skills to the services that own context

This is the cross-repo-context capability. The pattern: every internal service that has consumer-facing rules — your auth service, your billing API, your shared design system — gets its own tile in the workspace. The tile contains skills and rules that *consumers* of that service load when they're integrating against it.

```bash
tessl tile new \
  --name acme-platform/billing-api-consumer \
  --summary "Conventions and helper skills for consumers of the billing API" \
  --workspace acme-platform \
  --path ./tiles/billing-api-consumer
```

Inside it: a skill that knows the billing API's auth shape, a rules file with the canonical error handling pattern, a doc tile linking the API reference. Consumers install one tile and their agent suddenly knows how to call your billing API properly.

When the API changes, the *service team* publishes a new version of the tile. Consumers pick it up via `tessl update`. The context lives where it can be maintained — next to the service, owned by the people who change it.

### 5. Generate scenarios from production commits

For mission-critical skills, hand-rolled scenarios don't cover enough surface area. Use the scenario generator against real commits in the service repo:

```bash
tessl repo select-commits acme/billing-api --since 2026-01-01 --count 50
# pick 10-15 commits that exercise the auth + error paths

tessl scenario generate acme/billing-api \
  --commits abc,def,ghi,... \
  --workspace acme-platform

tessl scenario download --last --output tiles/billing-api-consumer/evals
tessl eval run ./tiles/billing-api-consumer
```

You now have a behavioural eval set sourced from real changes in the service. When the service changes, regenerate. When a consumer reports a regression, add the commit that caused it as a new scenario. The eval set grows with the service.

### 6. Distribute across consuming repos

Producers publish. Consumers install. The agent-agnostic part of Tessl matters here: the same tile installs into Cursor-using teams and Claude Code-using teams without anyone having to translate.

For a fleet rollout — installing one tile across many repos — use the per-repo `tessl install` driven from a script, or wire it into the repo template your platform team owns. The pattern that scales: every new repo's bootstrap script runs `tessl init` and `tessl install acme-platform/foundation`, where `foundation` is the small set of tiles every repo should have.

### 7. Fill in the Skills Posture assessment

Fill in this `posture-checklist.md`. Score each item: Yes (1) · Partial (0.5) · No (0). Target 13/15 by end of year one.

```markdown
# Skills Posture Assessment

Date: [YYYY-MM-DD]  Assessor: [name]

## 1. Visibility — do you know what skills exist in your org?

- [ ] All official skills live in a named workspace on the Tessl registry.
- [ ] `tessl list --workspace <your-workspace>` gives a complete inventory.
- [ ] Every published tile has a named owner.

Score: /3

## 2. Quality — do you have a quality bar, and is it measured?

- [ ] Every published skill has a review eval score ≥ 85.
- [ ] Your highest-use skills have a task eval scenario set.
- [ ] CI blocks publishes that drop a skill below the threshold.

Score: /3

## 3. Ownership — does every skill have a named owner?

- [ ] Every tile has a named publisher responsible for maintaining it.
- [ ] There is a manager notified when a tile's eval score drops.
- [ ] Skills untouched for 6+ months have been reviewed for relevance.

Score: /3

## 4. Lifecycle — is there a path for retiring or replacing skills?

- [ ] You have a documented process for deprecating a tile.
- [ ] You have unpublished at least one skill that was no longer useful.
- [ ] Consumers receive notice before a deprecated tile is removed.

Score: /3

## 5. Distribution — can a new repo get the right skills in under a minute?

- [ ] New repos run `tessl init` and install the workspace foundation tile as part of bootstrap.
- [ ] A developer joining a new team can find and install relevant tiles in under five minutes.
- [ ] A published "foundation" tile covers the minimum set every repo should have.

Score: /3

## Summary

| Dimension    | Score | Target |
|---|---|---|
| Visibility   |   /3  |  3/3   |
| Quality      |   /3  |  3/3   |
| Ownership    |   /3  |  2/3   |
| Lifecycle    |   /3  |  2/3   |
| Distribution |   /3  |  3/3   |
| **Total**    | **/15** | **13/15** |

## Top three actions this quarter

1. 
2. 
3. 
```

Run this quarterly. The score is less important than the trend. (The same artefact ships in the Building in the Open initiative — same checklist, two surfaces.)

## Verify it works

- `tessl workspace list-members acme-platform` shows the role allocation you designed in step 1.
- CI blocks a PR that drops a skill's review eval score below your threshold.
- At least one service has a `*-consumer` tile and a consuming repo installing it.
- The Skills Posture checklist is filled in, with a baseline score and three things named as next-quarter work.

## Where to go next

You've worked through all five modules. From "what is a skill?" to a governed workspace with eval gates, behavioural scenarios sourced from production, and a posture assessment driving the next quarter.

The patterns site at [ai-coding-patterns.vercel.app](https://ai-coding-patterns.vercel.app) is where the *organisational patterns* behind this module are catalogued — interviews, governance shapes, scaling tracks. Tessl Learn taught you how; the patterns site explains why.

When you've taken your team through this once, the loop is the loop: more skills, tighter rubrics, more services owning their own tiles. The posture score goes up. The long tail shrinks. That's the win.
