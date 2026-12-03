# engineering-team

A delivery agent team with two quality gates and an enforced human merge gate.

| Agent | Role | Isolation (via `delegate`) | Writes code? |
| ----- | ---- | -------------------------- | ------------ |
| `tech-lead` | Decomposes goals, delegates, integrates, owns tracker truth | — | Only trivially |
| `ic-generalist` | Takes one scoped task end-to-end | git worktree | Yes |
| `ic-specialist-backend` | Same, with backend/schema/API defaults | git worktree | Yes |
| `code-reviewer` | Independent review of the diff | — | No (enforced) |
| `qa-specialist` | Test plans + execution against a running build | git worktree | Tests only |

Plus one skill, `init-team`, which profiles the host project and writes the config the agents read.

Depends on [`team-ops`](../team-ops), installed with it, which captures how the team works and provides `agent-coach` to analyze it.

## The contract with the host project

The agents ship **generic**. Everything project-specific lives in one file the host project owns:

```
.myco/team/project.md      <- tracker, field IDs, states, branch/PR conventions,
                                merge policy, automated PR reviewers,
                                build & run commands, verification commands,
                                environments, how QA exercises this software
```

Every agent reads it on dispatch. Agent definitions are installed content that a reinstall overwrites, so nothing project-specific can live in them. `init-team` generates the file; a human edits it thereafter.

`init-team` also records the documentation, knowledge sources and other codebases agents should consult — API references, internal engineering docs, knowledge bases, the SDKs and services this repository builds against — in `.myco/team/knowledge.md`, shared with the design team, and scaffolds the QA library the `qa-specialist` builds up over time:

```
.myco/qa/                  <- plans, scripts, fixtures, run evidence (or `qa_dir` in project.md)
```

## QA library layout

By default the `qa-specialist` keeps one plan per feature area (`plans/<area>.md`) and one run directory per ticket (`runs/<date>-<ticket>/`, with its `report.md`), under `qa_dir`. If your QA team reads by epic and story, or names results differently, say so in `project.md` rather than editing the agent:

```yaml
qa_dir: qa-automation/agent-qa
qa_plan_path: plans/{epic}/{story}/{area}-plan.md
qa_results_path: plans/{epic}/{story}/{date}-{sha8}-results.md
qa_multi_results_path: plans/{epic}/{date}-{sha8}-results.md   # a run that covers several stories
qa_ticket_links: true
```

The paths are relative to `qa_dir`. Tokens: `{area}`, `{ticket}` and `{story}` (the ticket's key), `{epic}` (its parent's key), `{date}` and `{sha8}` (the first eight characters of the tested SHA). Unset keys keep the defaults above, so existing projects don't change. The `qa-specialist` resolves the templates, writes the report at the resolved results path and names that path in it; the merge gate under `autonomous` finds the newest results file through `qa_results_path` (and still accepts `runs/*/report.md`), then reads its `Verdict:` and `Tested SHA:` lines as before. What a template can't say, such as that raw captures stay local and git-ignored, goes in a section of `project.md` the agents read.

`qa_ticket_links: true` has the tech lead link the plan and the results file in every QA comment on the ticket and PR, as commit permalinks (`/blob/<sha>/…`), which keep working after the branch is deleted or rebuilt. `init-team` asks how your team organizes plans when it sets up QA, but only an existing project's profile needs the keys added by hand.

## Starting from a design package

If the `design-team` plugin produced a package for the work, point the tech lead at it:

In OpenCode's terminal UI, press Tab to cycle to the `engineering-team/tech-lead` agent, then:

```
> Implement phase 1 of docs/design/<slug>/
```

It reads the package index first, decomposes from the tech design's delivery slices, keeps requirement IDs in tickets, and carries security controls and UX states through as acceptance criteria. Design problems found during implementation are raised against the package — and logged, so the design team sees what its packages cost engineering.

A package can span repositories: the tech design names the repository each slice changes. The tech lead builds the slices that land in this repository, and tells you which ones need building elsewhere.

## Tools and role boundaries

Agents don't pin a tool list — a pinned list would have to name the host's tracker MCP tools, which differ per installation. Agents inherit the session's tools, and role boundaries are enforced where they matter:

- `code-reviewer` — a permission rule denies it `edit`. It reviews; the IC fixes.

**The limit:** an agent with `shell` can still write files through it, and a permission rule does not see shell redirects. For `code-reviewer` the boundary is the rule plus its instructions. Tighten further in your OpenCode permission settings if your situation calls for it.

## Merge policy

`merge_policy` in the profile frontmatter, enforced by `scripts/merge-gate-core.mjs`, called from the OpenCode plugin:

- **`human-approval`** (the default, and what a missing profile resolves to) — no agent may complete a merge. `gh pr merge`, `az repos pr ... completed`, and a direct push to `trunk_branch` are blocked. The lead hands off instead: PR summary comment, review request to the named human, notification, ticket left in its review state.
- **`autonomous`** — agents may merge once every gate is green. For `gh pr merge` (and the REST merge endpoint) the gate checks it: the PR branch must carry a QA `report.md` under `.myco/qa/runs/` whose `Verdict:` is Pass (or Pass with caveats), with a `Tested SHA:` that is the branch head or followed only by QA files. Otherwise the merge is refused and the lead is told to run QA. If `gh` or `git` can't be queried, the merge is allowed, and pushes to the trunk and other tools' merges aren't checked.

The gate keys on the agent, so a human working in a plain session is never blocked — it gates autonomous merges, not the person who asked for one. It is deliberately narrow: `git merge origin/main` into a feature branch, pushing a feature branch, and opening a PR all stay allowed, because that is how an IC keeps its worktree current.

The gate covers `gh`, `az repos` and direct trunk pushes. It's a guardrail against forgetting, not a security boundary — an agent calling a hosting API another way isn't caught.

## Files

```
agents/                  five definitions, generic
skills/init-team/        the setup interview
scripts/
  merge-gate-core.mjs    merge policy enforcement, called by the OpenCode plugin
  profile.mjs            reads the project profile's frontmatter
templates/
  team/project.md        the profile `init-team` fills in
  qa/                    QA library scaffold
```

No MCP configuration ships with the team. `init-team` adds a Playwright server to the host project's `opencode.json` only when the project actually has a web surface — a SQL or CLI project shouldn't launch a browser server every session.
