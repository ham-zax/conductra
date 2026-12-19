# Conductra recipes

Pick the simplest pattern that covers the project's failure mode. Read only the relevant recipe. A recipe describes options and grants no authority to dispatch, spend quota or schedule work. The user's limits, host rules and current operating mode still apply.

| Situation | Start here |
| --- | --- |
| A project explicitly opts into GitHub issues, milestones and PRs | [GitHub coordination](github.md) |
| Supervisors deliver isolated branches for director review | [Branch integration queue](repository.md#integration-queue) |
| Small task, no supervisor or manual mode | [Direct handoff](#direct-handoff) |
| Reliable completion events and an authorized queue | [Completion-driven refill](#completion-driven-refill) |
| Missed notifications or expensive idle time during a limited resource window | [Timed supervisor fallback](#timed-supervisor-fallback) |
| No reliable scheduler, supervisor unavailable or a worker cannot access the checkout | [Degraded operation](#degraded-operation) |
| Supervisor hits a confirmed usage limit | [Supervisor quota exhaustion and recovery](#supervisor-quota-exhaustion-and-recovery) |
| Short resource window with several ready teams | [High-capacity development sprint](#high-capacity-development-sprint) |
| Tokens or paid turns are scarce | [Low-token-budget orchestration](#low-token-budget-orchestration) |
| Shared interfaces are growing or ownership is unclear | [Independent architectural audit](#independent-architectural-audit) |
| Several legacy paths serve the same need | [Legacy repository simplification](#legacy-repository-simplification) |
| Work spans machines with different access or tools | [Multi-machine development](#multi-machine-development) |
| A product milestone needs an unbiased usability check | [Cold-start product acceptance](#cold-start-product-acceptance) |

In the existing mission brief, name the recipe, why it fits, the owner, the return path and when to stop. Reassess if access, cost, reliability or scope changes. Use the existing [recovery rules](recovery.md) for all recipes.

## Direct handoff

Work inline or follow the authorized assignment through the host's completion mechanism. Return evidence and unresolved decisions. In manual mode wait for the user's direction before each further action. No recurring wake is needed.

## Completion-driven refill

Give each route one notification owner. Prepare a successor before the current ticket ends. On verified completion, decide on integration before releasing related work. Start independent authorized work once. When the last ready item starts, request the next priority from the director. The director supplies work, a hold or closure. An empty inbox alone says nothing about whether the mission is finished.

## Timed supervisor fallback

Use completion-driven refill first. Add a separate scheduler wake when a missed event could leave valuable capacity unused. Confirm the interval, duration and consent before enabling it. A timer can consume a supervisor turn even when everything is healthy.

**Example for T3 with two supervisors and four Dot accounts.** Each supervisor owns two routes and receives their completion webhooks. Each also has one T3 interval bound to its existing thread. A 20-minute interval for five days allows up to 360 scheduled checks per supervisor, 720 total. Shorter intervals reduce time to detect silence and increase wake costs. Use a longer interval for long jobs or prefer events alone when quota is tight.

1. Verify each supervisor can receive events and contact the director. Check for matching schedules and agree on a common UTC cutoff and cleanup owner.
2. In each supervisor thread, use the host scheduler with `bindToCurrentThread: true`, `schedule: {type: "interval", everyMs: 1200000}` for the approved 20-minute example. Use `sendMode: "auto"` when steering a busy turn is appropriate. Prefer queued delivery when interruption is undesirable. Never create a thread per tick.
3. Adapt the prompt below. Record each returned ID, binding, next run and cutoff privately. Confirm expiry or arrange one director-owned one-time task at the cutoff to disable exactly those interval IDs. Keep existing webhooks intact. If cleanup cannot be secured, disable newly created intervals and report the gap.
4. Verify the first actual run and a completion-to-successor handoff separately. A configured schedule proves neither. On completion, cancellation or expiry disable the owned intervals, verify their state and retire any redundant cleanup task.

**Wake prompt to adapt**

> Before acting, check the UTC cutoff [time], user stops and host limits. After cutoff, do no assignment work. Reconcile [routes] with the latest authorized queue and verified ticket evidence. If work is progressing, keep the check brief. If delivery is uncertain, verify the existing ticket before retrying. Restore missing watches when authorized. If idle, start one ready successor per available route within scope. If blocked, continue independent approved work. Send [director] verified milestones and unresolved decisions, including capacity and suggested next work. Avoid duplicate requests. Never create host goals, new accounts or extra schedules.

The schedule runs independently of Dot notifications. It still depends on the T3 host, thread access and available quota. A 20-minute interval is a check cadence, not a recovery guarantee. Respect host restrictions on polling delegated work.

## Degraded operation

When scheduling is unavailable, use a supported foreground wait or an explicit handoff with the last verified ticket and next check. If a worker lacks access, put it on hold. Resume when access returns or when a specific pending decision can be resolved with available evidence. Keep private data local. If the supervisor is unavailable, the director checks its last verified state and restores the same route when authorized. Avoid duplicate dispatch and report uncovered capacity.

## Supervisor quota exhaustion and recovery

In director mode, agree on a fallback in the existing brief when uninterrupted coverage matters. Specify the supervisor, permitted provider and model choices in order, effort, data access, cost ceiling, expiry and who may restore the original choice. Without authority for a different model, keep the existing selection and request a decision if needed.

1. **Diagnose.** Confirm the usage error, affected account or model and reset time if known. Silence, missing events and authentication failures need separate diagnosis. Honor user pauses, hard spending caps and provider limits. A scheduled wake can fail under the same quota.
2. **Protect active work.** Check the last accepted tickets, partial results, writers, watches and next wake. Let healthy workers finish. Confirm that the old supervisor turn has stopped before resuming control. Use [account continuity](routing.md#account-continuity) first where permitted. A same-model account retry grants no model change.
3. **Change only the affected supervisor.** When the user has authorized the specific fallback and the host permits it, verify the target against live capabilities and [routing](routing.md). In T3 read the existing thread with `t3_thread_configure`, save its selection, then set `modelSelection` using the approved instance, model and options from `orchestrator_capabilities`. Leave the director, workers, permissions and global defaults alone. If unsupported or ambiguous, read back state before any retry. Use [capacity changes](recovery.md#capacity-changes) for uncovered work.
4. **Prove recovery.** Read back the selection. Send the existing supervisor a compact handoff within the approved data boundary. Ask it to confirm its routes, open tickets, last verified result, stop conditions and next decision before dispatch. Check the executed model where observable, single notification owner and existing schedule binding. Verify one real event or successor before declaring coverage restored.
5. **Close.** Record the change, evidence and remaining gap in the brief. On failure stop repeated retries and escalate with the next eligible option or reset time. At expiry stop using the temporary choice. Restore only when authorized, at a safe boundary, with the same checks. Never replay completed work.

## High-capacity development sprint

For a limited allocation, give each authorized team a disjoint outcome, one writer and one ready successor. Agree on shared interfaces and integration order first. Use [completion-driven refill](#completion-driven-refill) and add a [timed fallback](#timed-supervisor-fallback) only when justified and approved. Verify the combined user journey after each merge. When ready work runs low, ask the director for the next priority. Stop at the agreed cutoff or exhausted scope and retire owned wakes.

## Low-token-budget orchestration

Set a turn or spend ceiling and reserve enough for integration. Prefer completion events, existing evidence and short changes since the last checkpoint. Request only the first failing step and relevant excerpt. Escalate when a missing fact could change the decision. At the limit hand off verified progress, uncertainty and the next check. Report actual usage separately from estimates.

## Independent architectural audit

Give an authorized independent reviewer the product outcome, baseline, prior findings and objections. Trace one ordinary operation across owners and compare it with a materially different input. Require evidence for each duplicated decision, what would disprove it and the smallest safe change. Close with the director's disposition and next check for each consequential finding. Keep implementation separate unless authorized.

## Legacy repository simplification

Pick one duplicated workflow. Identify callers, persisted data and recovery needs. Compare the existing path against a single proposed owner on old and new inputs. Migrate callers incrementally and verify rollback before retiring a path. Stop on unexplained behavior changes. Judge success by fewer decisions for users and fewer owners to maintain. Preserve necessary safeguards.

## Multi-machine development

Confirm each machine's permissions, available tools and exact source revision. Transfer only approved inputs. Give each writable path one owner and designate one integration machine. Return the patch, baseline, environment and results together. Reconcile disconnected work before reassignment. Verify the combined result on the intended host, keep machine-specific timings separate and remove temporary copies as agreed.

## Cold-start product acceptance

Give an authorized unfamiliar evaluator the normal entry point, task and success condition. Withhold implementation hints. Record the first hesitation, any assistance and the resulting artifact. Have the evaluator reopen it and confirm the intended change survived. Distinguish assisted completion from independent success. If blocked, return the first failure to its owner and leave acceptance open until an independent retry succeeds.

## Add a recipe

Use one short section per distinct decision. Add a row to the selection table and cover these points.

- **Use when** the environment and failure mode justify this pattern.
- **Prerequisites** include permissions, supported tools, ownership and budget.
- **Steps** identify the normal path, fallback and escalation.
- **Proof** states what demonstrates success and what remains uncertain.
- **Exit** identifies stop conditions, cleanup and who verifies it.

Keep project-specific IDs, credentials and live schedules out of this file. Link shared rules instead of duplicating them.
