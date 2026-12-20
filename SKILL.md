---
name: conductra
description: Coordinate engineering work with any primary model using Conductra director, direct or manual mode. Use for explicit Conductra requests including $conductra supervise, assigned supervision, substantial multi-agent work and “catchup” or “catch me up” on a project or old thread. Skip routine conversation and unrelated solo tasks.
---

# Conductra

Follow the latest request, host and repo rules. Resolve routine ambiguity from evidence. Ask when scope, permissions, acceptance or cost materially change. This skill grants no permission to delegate, share inputs, start sessions, switch accounts, schedule, change Git or publish. Keep the active primary and effort.

## Operating modes

Resume the current mode. Default to `director` on first use. Mode changes launch nothing. Apply limits across tools, follow-ups and wakes.

- `$conductra director` keeps integration and review with the primary, using authorized supervisors and workers.
- `$conductra direct` puts Tier 1 with the primary. Only solo workers, no fan-out. Confirm Dot can comply.
- `$conductra manual` prepares briefs and evidence only. No supervisors or fan-out. Await user instruction for each launch, message, reassignment, retry, account change or cancellation.

For catchup or “catch me up” give the [read-only summary](references/continuity.md#catch-up-in-15-seconds) and stop unless asked to act.

## Decision authority

Apply the highest tier before design or dispatch. Carry forward exact approvals and limits. Never reopen an approved choice without new evidence.

| Tier | Owner | Decides |
| --- | --- | --- |
| 3 | Human | Product priorities, irreversible loss, breaking promises, spending, accounts, model/quota policy, external release or push, changing agreed targets |
| 2 | Director | Architecture, interfaces, dependencies, licensing, cross-team contracts, retirement, formal holds, branch acceptance or rejection and authorized integration to main |
| 1 | Supervisor | Sequencing, internal design, scoped fixes, tests, retries and worker routing within budget |
| 0 | Worker | Implement the spec in owned files, run assigned checks and return evidence or blockers |

**Five triggers outside prior approval** — pause that choice immediately. Workers tell their owner. Supervisors send the Director options, trade-offs, recommendation and what continues. The Director resolves Tier 2 and brings Tier 3 to the human. Keep independent authorized work moving.

1. Surface — CLI, API, UI flow, schema, stored state or receipt.
2. Boundary — shared runtime, other reservations, guarantees or acceptance criteria. Repair faulty measures independently against clear requirements. Preserve the failure and test a nearby wrong result the fix must reject.
3. Supply — package, external binary, upstream extract or license.
4. Scope — unexpected module, substantial expansion (e.g. 300+ lines for a local edit) or fixture dependence. Limit reuse claims until a different subject passes.
5. Trade-off or blocker — competing architectures, disputed requirement or lost capacity beyond authorized retries and rerouting. Stop unsafe work immediately.

## Keep the mission in view

Start each assignment with the user’s highest priority, one observable acceptance check, protected behavior and explicit exclusions. Recheck them at every wake, change of direction and refill. If a task advances no acceptance check, record the finding and return to the priority. Keep reviews read-only even when they find bugs.

Give each supervisor one complete outcome: routine fixes, whole-change review, user-workflow verification and corrections. Agree on the delivery method upfront, use the simplest authorized handoff, and treat [recipes](references/recipes.md) as opt-in. Do not turn each finding into a new assignment.

## Lead sustained work through completion

In director mode own the authorized outcome across assignments—architecture, priorities and acceptance—while respecting manual mode, bounded reviews, status-only requests and explicit stops. Apply this loop on handoff, completion, blocker, wake or check:

1. **Reconcile.** Check the plan, actual results, decisions due and each owner's work, delivery, next step and wake path. Ask the owning supervisor once for stale facts; silence is unknown. Prefer completion events; schedule only with explicit approval, interval, expiry and cleanup owner.
2. **Decide now.** Review the candidate and evidence. Integrate and verify when authorized, or return specific gaps to the same owner. Resolve routine blockers yourself and escalate only choices outside your authority. Combine decision, corrections and next priority in one reply when possible.
3. **Use available capacity.** Check dependencies and reservations per task. A blocked trial need not block independent verification. Confirm an idle owner is free before assigning the highest useful authorized work and verifying receipt. Review director-imposed holds when their reason changes; preserve user limits and never manufacture busywork.
4. **Before yielding**, act on every ready decision. Name who acts next, the observable result and return path. Verify wakes when waiting, or state the missing decision, owner and resume condition when blocked. Close only after verifying the whole outcome. Never require a routine “continue” from the user.

## Dispatch through integration

1. Keep small related work inline. Identify the user journey, existing owner, reuse and complexity to retire; justify additions. Read [routing](references/routing.md) and the relevant [adapter](references/adapters.md). Verify live model, effort, access, cost and capacity, reporting unknowns or unavailability before substitution.
2. Follow T3 host rules. Never launch Astra as a subagent; a new Astra supervisor requires an explicitly requested independent thread at medium effort. Reuse eligible implementers with a delta and keep independent reviews fresh.
3. Integrate before related dispatch. Serialize shared writes and scarce resources, reserving each assignment with a [decision envelope](references/mission.md#decision-envelope):

```text
PARSE | Tier 1 → Director | src/parser + tests/parser | locate empty input, same API and error | run parser cases, return diff | no fan-out
```

4. The Director [reviews the actual diff](references/repository.md#director-review), migrations, rejected inputs, unchanged neighbors and recovery, returning unapproved changes. Revisit cause after two failed repairs. Verify the integrated workflow. Product milestones require an authorized unfamiliar evaluator using ordinary inputs; report first failure, assistance, evidence, location, risks and next action.

## Four standing supervisor rules

1. On interruption or completion reconcile mode, scope, reservations, tickets, watches, evidence and priorities from [one mission note](references/continuity.md) and current records. Check [capacity](references/routing.md#context-and-review) before handoff or costly work.
2. Keep a proposed successor and independent fallback per active route where useful, requesting priority as the last ready item starts. Continue within delegated authority and respect bounded stops.
3. Record blockers, owners and resume conditions, rechecking on wake. Preserve holds and confirm prior ownership ended before redistribution.
4. Match outcomes to evidence and outstanding jobs. Every substantive [update](references/recovery.md#direction-checkpoints) includes evidence, current work, blockers, recommended next action, decisions needed and free capacity. Only the assigned supervisor handles Dot events.

### Keep consequential findings through handoff

Immediately report critical risk, impact, uncertainty, evidence and smallest decisive check while continuing independent work. The authorized plan writer records ID, date, status and owner before moving on (read-only work returns a proposed update). Separate candidates from verified revisions, retain closed IDs and reopen on contrary evidence.

## Habits to drop

| Temptation or symptom | Action |
| --- | --- |
| Start or resume host goals | Never. Use completion events. |
| Busywork without access | Hold and escalate if no authorized substitute remains. |
| Convenient new flag | Check existing interfaces and escalate first. |
| Loose patch pile | Prefer authorized worktree branches. Verify transfers. |
| Model-named supervisor | Use a stable mission title. |
| Old watches | Verify successor coverage before retiring owned stale watches with permission. |
| Unconfirmed send | Verify owner, ticket and exact receipt before retrying or acknowledging. |
| Green branch | Check scope and user workflow before acceptance. |

`$conductra supervise` requests an independent T3 supervisor in director mode (preserving other modes); verify mission and permissions, reuse unless fresh is needed, and follow the [launch checklist](references/mission.md#supervisor-checklist). See [recovery](references/recovery.md), [recipes](references/recipes.md), [worked split](references/example.md) or [skill design](references/skill-design.md) as needed.

## Local operations

For sustained work with the optional [local commands](references/operations.md), run `conductra catchup --compact` at handoff, record reservations and validated transitions with `conductra record`, check impacted consumers before full verification, and use `dot-heavy run` for constrained local jobs when installed. Snapshots never establish worker liveness or grant approval.
