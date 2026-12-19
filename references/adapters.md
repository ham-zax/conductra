# Dispatch by capability

## Choosing T3 or Claive

Start with the requested host and its rules. If they require a particular tool, that decides the route. Otherwise ask the following in order.

1. Can the primary finish the work safely with the evidence already in view? Handle it inline.
2. Is a suitable session already active or reusable? Keep related work there unless a fresh review, capacity limit or changed boundary requires a new session.
3. In T3 Code, prefer T3 for a new delegated task. It keeps the discussion, assignment, approvals, worktree and completion visible in the app. Follow the native versus `delegate_task` rules of the active host.
4. Choose Claive when explicitly requested or when an allowed CLI workflow needs a named team, bounded peer messaging, a durable worker across shell sessions, a batch with dependencies, automatic verification or an authorized profile pool. Confirm the feature, model and effort on that installation first.
5. If both fit, keep the current harness. Never start the same assignment on both. If a route fails, reconcile delivery, pending work and edits before proposing a change. A missing provider or exhausted account does not authorize a different harness.

For example, keep a parser correction with its T3 implementer. Give an independent review to a fresh delegate. For two configured CLI workers that must exchange a message and pass checks before handoff, use Claive when permitted. Use one owner for integration in all three cases.

## Dot Relay

Use the installed dot-astra-relay skill and read its permissions, adapter and T3 notification instructions. Start with `dot-relay status` and in T3 check `dot-relay t3 status`. Confirm the exact project, profile, lead and route. Use a dedicated authorized management route for an explicitly requested lead creation. Verify the returned identity before binding. An existing lead is the normal path.

Only the coordinator owning the route sends, watches, drains and acknowledges. Use distinct routes for concurrent tickets. Relay a compact DO body with scope and a request for an initial team SNAP when parallel work is authorized. Dot forwards verbatim. The native lead owns worker selection within the brief. Keep existing Dot leads in place. Never launch an Astra worker, even via native fan-out. If the Dot account defaults to Astra children, require solo lead execution unless an authorized alternative is confirmed. Confirm reported models and capacity rather than inferring them from a lead name. Keep private logs and credentials out of shared chat.

Use DECIDE referencing the exact NEED, SYNC for authorized status, and a new ticket only after settlement. Verify an uncertain send before any retry. For long evidence use the account-specific artifact procedure from the relay skill.

### Multiple Dot instances

In director mode, start planning with two Dots per authorized supervisor when the work splits cleanly. For four Dots, one supervisor can own Dots 1 and 2 and another Dots 3 and 4. Adjust for workload and review capacity. This example authorizes no launches or account changes. Keep direct and manual mode restrictions.

- In the mission note record each assignment's owner, route, ticket, account profile, saved conversation reference, lead, confirmed model, pool, execution machine, local or native execution, reserved seats, write scope and next check. Keep private URLs in relay state. Equal names on different Dots are independent. One supervisor owns each route and its notifications. Share a single webhook across that supervisor's routes and send only agreed checkpoints, escalations and verified results to the director.
- Reconcile each confirmed independent pool once across supervisors. Seven seats include the root and every lead and descendant across models. Allocate only confirmed free seats after pending reservations, with one allocator per shared pool. Stale, conflicting, missing or impossible counts require reconciliation. Reuse eligible active workers where practical. Count a seat as released only after confirmation.
- Schedule heavy jobs per actual execution machine. Serialize jobs sharing a constrained workstation even across profiles. Independent machines can work concurrently when authorized inputs are already available there. A native label grants no transfer or restart permission. Assign one writer per scope and one integrator across all machines.
- On quota limits, pauses or priority changes, preserve receipts and partial results, stop new dispatch to the affected route and verify outstanding writes. Reassign the highest-priority unowned work to an eligible supervisor or lead within existing authorization. Reconcile any uncertain delivery before reissuing work. Keep independent tasks moving and verify combined changes before acceptance.

## T3 Code

For related implementation work, reuse the eligible child thread with `t3_thread_send` when permitted. Keep its context. Steer a correction to the active task, queue a distinct follow-up, or use auto for an idle thread. Check the returned delivery and assignment handle. The same provider or model in a new thread does not preserve the old conversation. Every delegated review or re-check requires a fresh `delegate_task`, even when a previous implementer has ample space.

Follow current orchestration instructions and inspect orchestrator_capabilities before the first delegate. Use the host-prescribed native or T3 task path. For background, cross-provider or isolated tasks use delegate_task where supported. Give the child the complete brief. Follow its returned next instruction. Never poll a running delegate or create a watcher for it. Use a fresh delegate for each independent review or re-check.

Use top-level threads only on explicit user request. For an independent supervisor use t3_thread_launch with the selected modelSelection, a unique clientRequestId, a message and notifyOnCompletion where supported. Request outputSchema for a structured result when useful. Keep the returned thread and run IDs. Batch creation may lack per-thread notifications. Check the actual launch response. Follow-up sends have different wake semantics.

## Claive

For a related follow-up, check the worker ID, workspace, assignment, session and remaining capacity. Use `claive team status NAME` for configured teams when available and inspect the individual worker if needed. A reusable idle worker can take `claive followup ID --prompt "…"`. Resolve pending questions, verification or ownership conflicts first. Rebinding an alias, choosing the same role or switching accounts does not establish continuity. If a worker is busy, coordinate with the existing turn before sending more work.

Use the installed claive-orchestration skill where the host allows it. Check `claive engines --json`, `claive models NAME` and `claive config check` before selecting an engine. Use the engine selection in [model routing](routing.md) and disable automatic model fallback. Prefer one bounded worker with a concrete repro, relevant files, check and turn timeout. Respect its ASK and settlement protocol. Claive workers cannot recursively launch Claive workers. Use verifier-driven refinement only with an objective check and bounded attempts.

## Capability failure

If a route is unavailable, keep its assignment reserved until delivery and worker state are reconciled. Report the actual limitation. Switch only within explicit fallback authority and host rules. Never silently change provider, account, model or privacy boundary.

## Preflight details

If dot-relay or its authenticated binding is missing, leave existing routes alone. Continue safe direct work or use an authorized alternate after confirming there is no outstanding assignment.

Supply title on T3 thread launch and a projectId or scratch outside a thread. Address the parent for readOnly threads. Sending to a finished child can start another task. Inspect taskId and never use that shortcut for an independent review.

Pi read-only instructions are soft. Use --require-read-only when enforcement is required and stop if unavailable. Never downgrade silently. On the shared workstation reserve local-heavy and wrap the heavy command itself with `claive-memcap <N>G --lock heavy -- CMD` using an appropriate limit. Keep the worker launcher outside the lock. Use plain Claive by default. Use claive-orch only for bounded refinement with an objective verifier demonstrated to fail on the selected committed base. Do not commit unrequested changes to prepare a base.
