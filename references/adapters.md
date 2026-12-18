# Dispatch by capability

## Dot Relay

Use the installed dot-astra-relay skill and read its permissions, adapter and T3 notification instructions. Start with `dot-relay status` and in T3 check `dot-relay t3 status`. Confirm the exact project, profile, lead and route. Use a dedicated authorized management route for an explicitly requested lead creation. Verify the returned identity before binding. An existing lead is the normal path.

Only the coordinator owning the route sends, watches, drains and acknowledges. Use distinct routes for concurrent tickets. Relay a compact DO body with scope and a request for an initial team SNAP when parallel work is authorized. Dot forwards verbatim. The native lead owns worker selection within the brief. Keep existing Dot leads in place. Never launch an Astra worker, even via native fan-out. If the Dot account defaults to Astra children, require solo lead execution unless an authorized alternative is confirmed. Confirm reported models and capacity rather than inferring them from a lead name. Keep private logs and credentials out of shared chat.

Use DECIDE referencing the exact NEED, SYNC for authorized status, and a new ticket only after settlement. Verify an uncertain send before any retry. For long evidence use the account-specific artifact procedure from the relay skill.

## T3 Code

Follow current orchestration instructions and inspect orchestrator_capabilities before the first delegate. Use the host-prescribed native or T3 task path. For background, cross-provider or isolated tasks use delegate_task where supported. Give the child the complete brief. Follow its returned next instruction. Never poll a running delegate or create a watcher for it. Use a fresh delegate for each independent review or re-check.

Use top-level threads only on explicit user request. For an independent supervisor use t3_thread_launch with the selected modelSelection, a unique clientRequestId, a message and notifyOnCompletion where supported. Request outputSchema for a structured result when useful. Keep the returned thread and run IDs. Batch creation may lack per-thread notifications. Check the actual launch response. Follow-up sends have different wake semantics.

## Claive

Use the installed claive-orchestration skill where the host allows it. Check `claive engines --json`, `claive models NAME` and `claive config check` before selecting an engine. Use the Pi selection in [model routing](routing.md) and disable automatic model fallback. Prefer one bounded worker with a concrete repro, relevant files, check and turn timeout. Use the existing worker for corrections. Respect its ASK and settlement protocol. Claive workers cannot recursively launch Claive workers. Use verifier-driven refinement only with an objective check and bounded attempts.

## Capability failure

If a route is unavailable, keep its assignment reserved until delivery and worker state are reconciled. Report the actual limitation. Switch only within explicit fallback authority and host rules. Never silently change provider, account, model or privacy boundary.

## Preflight details

If dot-relay or its authenticated binding is missing, leave existing routes alone. Continue safe direct work or use an authorized alternate after confirming there is no outstanding assignment.

Supply title on T3 thread launch and a projectId or scratch outside a thread. Address the parent for readOnly threads. Sending to a finished child can start another task. Inspect taskId and never use that shortcut for an independent review.

Pi read-only instructions are soft. Use --require-read-only when enforcement is required and stop if unavailable. Never downgrade silently. On the shared workstation reserve local-heavy and wrap the heavy command itself with `claive-memcap <N>G --lock heavy -- CMD` using an appropriate limit. Keep the worker launcher outside the lock. Use plain Claive by default. Use claive-orch only for bounded refinement with an objective verifier demonstrated to fail on the selected committed base. Do not commit unrequested changes to prepare a base.
