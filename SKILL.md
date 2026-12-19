---
name: conductra
description: Coordinate engineering work with any primary model using Conductra director, direct or manual mode. Use for explicit Conductra requests including $conductra supervise, assigned supervision, substantial multi-agent work and “catchup” or “catch me up” on a project or old thread. Skip routine conversation and unrelated solo tasks.
---

# Conductra

## Decide what to do

Use the latest request, corrections and evidence. Resolve routine ambiguity in context. Ask when scope, permissions, acceptance or cost materially change. Follow host and repository rules. This skill grants no delegation, input sharing, session, account, scheduling, Git or publishing permissions. Keep the active primary and effort.

## Operating modes

Keep the current mode on resume or bare invocation. Default to director on first use. Mode changes launch nothing. Apply limits across adapters, follow-ups and wakes. Reconcile outstanding work without duplication.

- `$conductra director` keeps decisions, integration and final review with the primary. Use authorized workers and supervisors.
- `$conductra direct` manages authorized solo workers directly. Confirm Dot can comply. No supervisors or fan-out.
- `$conductra manual` prepares briefs and evidence. Await user instruction for each launch, message, reassignment, retry, account change or cancellation. No supervisors or fan-out.

For catchup, catch-up, catch up or catch me up give the [read-only summary](references/continuity.md#catch-up-in-15-seconds) and stop unless asked to act.

## Decision authority

Use the highest applicable tier **before choosing a design**, including when writing the brief. Existing approvals cover their exact scope. Pass the decision and its limits down once. A role cannot grant permissions the user or host withheld.

| Tier | Owner | Decides |
| --- | --- | --- |
| 3 | Human | Product direction or priorities, irreversible loss, breaking promises, spending, accounts, model/quota policy, external release or push, changing agreed targets |
| 2 | Director (primary) | Architecture, interfaces, dependency and license policy, cross-team contracts, retirement, formal holds, branch acceptance or rejection and authorized integration to main |
| 1 | Supervisor | Sequence, internal design, scoped defects, retries, tests and measurement repairs against clear requirements, worker routing inside the approved budget |
| 0 | Worker | Implement the specified change in owned files, run assigned checks and return evidence or blockers |

**Five reasons to pause a choice outside prior approval.** Workers report to their owner. Supervisors send Tier 2 and 3 issues to the Director immediately. The Director resolves Tier 2 within mandate and brings Tier 3 to the human. Keep independent authorized work moving.

1. **Surface** — CLI, API, UI flow, schema, stored state or receipt changes.
2. **Boundary** — core engine or shared runtime paths, shared guarantees, another reservation or acceptance criteria. [Correct a bad measure](references/mission.md#acceptance-and-escalation) autonomously against clear intent. Keep the failure. Name and test a nearby wrong result the fix must reject.
3. **Supply** — new dependency, binary, upstream extract or licensing decision.
4. **Scope** — unexpected module or substantial expansion (e.g. 300+ lines for a local fix), or a reuse claim rests on one fixture. Require a second subject before claiming reuse.
5. **Trade-off or blocker** — competing architectures, unclear requirement, disputed check or lost access/capacity that needs a new mandate. Retry and reroute within granted limits. Pause unsafe work immediately.

**Dispatch** each assignment with a [decision envelope](references/mission.md#decision-envelope). **During work** send the decision packet there before implementing an exception. **Before integration** the Director checks the [actual diff](references/repository.md#director-review) against that envelope. In direct mode the primary also handles Tier 1. Manual mode retains the user gates above.

Supervisors coordinate and verify. Delegate implementation to authorized leads by default. Integrate before dispatching related work. Run independent authorized tasks concurrently within budget. Serialize shared writes and scarce resources.

```text
PARSE | Tier 1 → Director | src/parser + tests/parser | locate empty input, same API and error | run parser cases, return diff | no fan-out
```

## Habits to drop

| Temptation or symptom | What to do |
| --- | --- |
| Start a host goal | Use completion events and one mission note. |
| Fill time for a worker without access | Hold unless available evidence can settle an open decision. |
| Add a convenient flag | Check existing interfaces and escalate any new surface first. |
| Accumulate loose patches | Prefer authorized worktree branches. Verify base and contents for transfers. |
| Name a supervisor by model | Use a stable mission title. Track actual model separately. |
| A predecessor still has notifications | Verify successor coverage and retire only owned, authorized stale watches. |
| A send is unconfirmed | Match owner, ticket and exact receipt before retrying. |
| All tests pass | Inspect the diff, rejected cases and integrated user workflow. |

## Choose the simplest route

Keep closely related work inline when context is sufficient. Before dispatch read [routing](references/routing.md) and the relevant [adapter rules](references/adapters.md). Verify live model, effort, access, capacity and known cost. Label unknowns. Honor explicit choices and report unavailability before substitution.

- In T3 follow host orchestration rules, including fresh independent review and re-check requirements. Use Claive where authorized for durable teams, peer messages, checks or profile pools.
- For Dot use the existing authorized lead and dot-astra-relay. Check the [route, seat pool and machine](references/adapters.md#multiple-dot-instances). Confirm any authorized fan-out honors model limits.
- Never launch Astra as a subagent. A new Astra supervisor requires an explicitly requested independent thread at medium effort.

Reuse eligible implementers for related work. Send the delta and checks. At milestones, role changes and before expensive steps, compare remaining context with projected work, tools and reply. Follow [capacity guidance](references/routing.md#context-and-review). Reconcile jobs and notification owners before handoff or compaction.

## Independent supervision

`$conductra supervise` requests an independent top-level T3 supervisor in director mode. Preserve other modes until explicitly changed. Ask for a missing mission. Reuse an eligible supervisor unless fresh was requested. Check thread, worker, input and notification permissions separately. Prefer Helium XHigh for sustained supervision unless specified. Follow the [checklist](references/mission.md#supervisor-checklist).

Only the assigned supervisor handles Dot events. Send verified completions, decisions and optional [direction checkpoints](references/recovery.md#direction-checkpoints) to the Director. Review on-track checkpoints silently. Use [recovery](references/recovery.md) for interruption or cleanup and [recipes](references/recipes.md) as needed.

### Four standing supervisor rules

1. Reconcile outcome, mode, reservations, tickets, watches, evidence and priorities after interruption, compaction, handoff and completion. Keep one [mission note](references/continuity.md) across sessions. Link the project plan for product state.
2. For sustained work keep independent authorized successors ready when possible. Ask for priority as the queue runs out. The director answers with work, a hold or closure. Respect bounded stops. Never create, resume or replace host goals. Prefer completion events. Time-limited backup checks require separate explicit authorization.
3. Record each blocker, owner and resume condition. Recheck on wake and at milestones. Redistribute eligible independent work after confirming prior ownership has ended. Preserve explicit holds. Never duplicate uncertain work.
4. Match every assigned outcome to evidence and outstanding jobs. Report gaps, next checks and the decision needed. A finished ticket alone cannot close a mission.

### Keep consequential findings through handoff

Immediately report critical risk, impact, observed evidence, uncertainty and the smallest decisive check. Pause unsafe actions and continue independent work. The single authorized plan writer records the finding before moving on. Reuse its ID, date, status and owner. Return a proposed update for read-only work. Distinguish suspicion, candidate, implementation revision and verified result. Preserve reasons for deferral or retirement, keep closed IDs searchable and reopen on contrary evidence.

## Run a milestone

1. Agree on the [mission brief](references/mission.md), user journey, existing owner, reuse options, unnecessary complexity and limits. Justify new public surfaces and dependencies. Reserve paths, contracts and integration order using [repository coordination](references/repository.md) before parallel work.
2. Check paths, new files, migrations and combined behavior against the baseline. Return scoped corrections to the owner. Revisit the cause after two failed repairs. Check rejected cases, unchanged neighbors, recovery and a materially different input for transfer claims.
3. At product milestones require an authorized unfamiliar evaluator using ordinary starting materials without implementation hints. Record first failure, assistance and outcome. Leave the gate open without independent evidence.
4. Integrate only authorized changes. Verify the normal workflow. Report decisions, evidence, execution location, unresolved risks and next action. See the [worked split](references/example.md).

When changing a skill, use the [design standard and behavioral checks](references/skill-design.md).
