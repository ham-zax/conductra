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

Start each assignment with the user’s highest priority, one observable acceptance check, protected behavior and explicit exclusions. Recheck them at every wake, change of direction and queue refill. Ask which acceptance check the next task advances. If none, record the finding and return to the priority. An architecture review stays a review even when it uncovers a bug. Report critical risks immediately and continue independent work.

Give each supervisor one complete outcome. They resolve routine defects, review the whole change, verify the user workflow and own corrections. Agree on the delivery method before implementation. Use the simplest authorized handoff. [Recipes](references/recipes.md) are optional and can be selected independently. A read-only assignment returns a decision with evidence.

The Director reviews the complete candidate against the goal, returns specific gaps to the same owner or integrates when authorized. Do not turn each finding into a new assignment. When no authorized successor advances the goal, report that boundary instead of filling the queue with unrelated fixes.

## Lead sustained work through completion

In director mode own the authorized outcome across assignments. Decide architecture, priorities and acceptance. Keep a short path from current evidence to the next user-visible result. Apply this loop on a handoff, completion, blocker, wake or agreed check. Respect manual mode, bounded reviews, status-only requests and explicit stops.

1. **Reconcile.** Check the plan, actual results, decisions due and each owner's current work, delivery, next step and wake path. If evidence is stale, ask the owning supervisor once for the missing facts. Silence is unknown. Use completion events first. Schedule only with explicit approval, interval, expiry and cleanup owner.
2. **Decide now.** Review the candidate and evidence. Integrate and verify when authorized, or return specific gaps to the same owner. Resolve routine blockers yourself. Escalate only the decision outside your authority. Combine the decision, corrections and next priority in one reply when possible.
3. **Use available capacity.** Check dependencies and reservations per task. A blocked trial need not block independent verification. Confirm an idle owner is free, then assign the highest useful authorized work and verify receipt. Review director-imposed holds when their reason changes. Preserve user limits and unresolved reservations. Never manufacture work for utilization.
4. **Before yielding**, act on every ready decision. For remaining work identify who acts next, the observable result and how it returns. If waiting, verify the wake or arrange an authorized follow-up. If blocked, name the missing decision, owner and resume condition. Close only after checking the whole agreed outcome. Never require a routine “continue” from the user.

## Dispatch through integration

1. Keep small related work inline. Identify the user journey, existing owner, reuse and complexity to retire. Justify additions. Read [routing](references/routing.md) and the relevant [adapter](references/adapters.md). Verify live model, effort, access, cost and capacity. Report unknowns or unavailability before substitution.
2. Follow T3 host rules. Never launch Astra as a subagent. A new Astra supervisor requires an explicitly requested independent thread at medium effort. Reuse eligible implementers with a delta. Keep independent reviews fresh.
3. Integrate before related dispatch. Serialize shared writes and scarce resources. Reserve each assignment with a [decision envelope](references/mission.md#decision-envelope).

```text
PARSE | Tier 1 → Director | src/parser + tests/parser | locate empty input, same API and error | run parser cases, return diff | no fan-out
```

4. The Director [reviews the actual diff](references/repository.md#director-review), migrations, rejected inputs, unchanged neighbors and recovery. Return unapproved changes. Revisit cause after two failed repairs. Verify the integrated workflow. Product milestones require an authorized unfamiliar evaluator using ordinary inputs. Report first failure, assistance, evidence, location, risks and next action.

## Four standing supervisor rules

1. After interruption or completion reconcile mode, scope, reservations, tickets, watches, evidence and priorities from [one mission note](references/continuity.md) and current records. Check [capacity](references/routing.md#context-and-review) before handoff or costly work.
2. During sustained work keep a proposed successor and independent fallback per active route where useful. Request priority as the last ready item starts. Continue within delegated authority. Respect bounded stops.
3. Record blockers, owners and resume conditions. Recheck on wake. Preserve holds and verify prior ownership ended before redistribution.
4. Match outcomes to evidence and outstanding jobs. Every substantive [update](references/recovery.md#direction-checkpoints) includes evidence, current work, blockers, recommended next action and any decision needed. Flag free capacity immediately. Only the assigned supervisor handles Dot events.

### Keep consequential findings through handoff

Immediately report critical risk, impact, uncertainty, evidence and smallest decisive check. The authorized plan writer records ID, date, status and owner before moving on. For read-only work return a proposed update. Separate candidates from verified revisions. Retain closed IDs and reopen on contrary evidence.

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

`$conductra supervise` requests an independent T3 supervisor in director mode. Preserve other modes. Check mission and permissions, reuse unless fresh is needed, then follow the [launch checklist](references/mission.md#supervisor-checklist). See [recovery](references/recovery.md), [recipes](references/recipes.md), [worked split](references/example.md) or [skill design](references/skill-design.md) only as needed.

## Local operations

For sustained work with the optional [local commands](references/operations.md), use one `conductra catchup --compact` at handoff. Record authorized reservations and validated transitions with `conductra record`. Consolidate routine returns, escalate critical risks immediately and check impacted consumers before full verification. Use `dot-heavy run` for constrained local jobs when installed. A snapshot cannot establish worker liveness or grant approval.
