# PRD template

Use these sections in this order. Guidance under each heading is for you; replace it with content. Mark a section N/A with a one-line reason rather than deleting it. This document owns the decisions, requirements, actors, scenarios, phasing and accepted risks; for anything another document owns, cite its ID or link instead of restating it (decisions by D-number, controls by `SEC-n`, external facts by their [facts.md](facts.md) heading). Line numbers, test names, current version values and per-commit verification notes belong to the code and git, not here.

---

```markdown
| | |
| --- | --- |
| **Status** | Draft — N open questions |
| **Owner** | <name> |
| **Last updated** | <date> |
| **Type** | <positioning, e.g. "Enablement tool (not a core product feature)"> |

> **Summary (human-authored):** _<left blank for the owner>_
```

## 1. Problem

Who is blocked, on what, and why it matters now. State the questions the target user can't answer today. End with what the current product or process does not do.

## 2. Positioning

What this is and isn't: product feature, enablement tool, internal tool, or service. Include who owns it, how it ships, and why this positioning (ownership, release cadence, sales motion). State what the surrounding product must provide for this to work. When a decision belongs to another group (licensing, pricing), add a subsection giving engineering's recommendation and rationale, and name the owner of the call.

## 3. Goals and non-goals

Goals are outcomes, not features. Non-goals record every scope cut decided during the loop, each written as a statement ("One-click approval from Teams").

## 4. Actors

Everyone and everything that uses, triggers or is affected by this: table with columns `ID | Actor | Kind | Context | Need | Identity & permissions`. IDs are `A-1`, `A-2`; every other document refers to actors by ID.

- **Name a specific actor, never "user".** "Warehouse picker", "tenant admin", "support engineer", "the customer's AI agent". "User" gives a reviewer nothing to evaluate the design against.
- **Kind** is *human*, *AI agent*, or *system* (an integration, a scheduled job, another service). List the non-human actors explicitly. They're the ones designs most often forget, and an AI agent needs different things from a person: no UI, machine-readable errors, safe retries, rate limits, a service identity.
- **Context** is what about their situation shapes the design: where they are, when and how often they act, the device or channel, how many act at once, and their constraints. "At shift start, on a shared handheld, wearing gloves, alongside 200 others" changes the design; "uses the app" doesn't.
- **Identity & permissions** says how the actor is identified and what it may do. The security review threat-models each one.
- Include internal actors (sales, field engineering, support) when the thing is a sales or enablement asset.

## 5. Key scenarios

The situations the design has to handle, each told from one actor's point of view with concrete detail. Number them `SC-1`, `SC-2`, and write each as:

> **SC-1 — <title>** (A-2, requirements PCK-1, PCK-3)
> As A-2, a warehouse picker, at 9:00 at shift start on a shared handheld, I scan a tote and confirm the pick in under five seconds, while 200 other pickers do the same, so the wave starts on time.

- **Concrete values, not placeholders:** the actual entity, quantities, times and data. These are the worked examples the package is checked against: the same values should appear wherever the scenario does in UX, architecture and tech design.
- **At least one scenario per actor**, and one per phase-1 flow.
- **Include the unhappy ones** that matter: the agent retrying after a timeout, the admin without permission, the shift-start peak.
## 6. Solution overview

A summary. When the package includes an architecture document, keep this to the shape of the solution and link [architecture.md](architecture.md) for the detail rather than duplicating it.

- **Architecture and deployment:** the major components, where each runs, and the data paths between them.
- **Processing stages:** what happens in order, and what happens once versus per item.
- **Extension points** (if any): the plugin or integration model, its contract, and its versioning policy.

## 7. Functional requirements

One table per area, with columns `ID | Requirement | Actor | Priority`. IDs use a short area prefix (COL-1, APR-3). Priorities are P0 (first release), P1, and P2. Each requirement is testable in one sentence. *Actor* is the actor ID or IDs the requirement serves; use "—" only for requirements that apply to the whole system regardless of who acts, such as retention or availability.

Controls required by the security review go in their own `SEC` area, keeping the security review's `SEC-n` IDs, so they are phased like every other requirement. Each row gives the ID, a title of a few words, the actor and the priority; the control's full text and how it's verified stay in the security review.

## 8. Data model and mapping

The core record, as a code block with field comments that mark where each field comes from and when it is set. Map every field to each external system the thing writes into. Explain any field whose value is detected or defaulted, including the default and why it is safe.

## 9. Dependencies

Table with columns `Dependency | Status (as of <date>) | Needed for`, using the grounding classification: exists-public, exists-internal, planned, missing, or verify status. For each dependency, say whether it blocks and which phase needs it.

## 10. Phasing

Table with columns `Phase | Scope (requirement IDs) | Exit criteria`. Every requirement ID appears in exactly one phase, and every exit criterion is observable.

## 11. Success metrics

How success is measured, and by what mechanism, especially when the design rules out telemetry.

## 12. Risks

Table with columns `Risk | Mitigation`. Prefix risks the human chose to live with as **Accepted risk:**, with the D-decision that accepted it. This table is the one list of accepted risks: the security review and the tech design point to it rather than keeping their own.

## 13. Open questions

A numbered list. Each item is phrased as a decision, with enough context to answer it. Once the list is empty, this section becomes:

## 13. Decisions

Table with columns `# | Question | Decision`. Each decision references the sections it changed. This log is the only place a decision's text is written: other documents cite the D-number. A reversed decision gets a new row, and the old one is marked *Superseded by D-n*.

## 14. References

Links to every source cited during grounding.
