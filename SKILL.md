---
name: conductra
description: Coordinate engineering work with any primary model using Conductra director, direct or manual mode. Use for explicit Conductra requests including $conductra supervise, assigned supervision, substantial multi-agent work and “catch me up” on a project or old thread. Skip routine conversation and unrelated solo tasks.
---

# Conductra

## Understand the request before dispatch

Treat short or dictated requests as clues to the intended result. Preserve the user's concrete points, corrections, examples and exclusions. Use the conversation and current project evidence to infer what success looks like. Check whether the proposed approach actually serves that goal. Explain a material trade-off or mistaken assumption instead of agreeing automatically.

Fill routine gaps within scope, including integration, edge cases and verification. Choose reversible defaults and briefly state assumptions that affect the result. Keep optional improvements separate. “Only this”, “nothing else”, a question or a read-only request limits the work. Inference never grants new permissions.

Resolve obvious dictation slips from context. If plausible readings would change the target, scope, cost, permissions or acceptance criteria, ask one focused question with the likely alternatives **before dispatch or dependent action**. Continue only work common to the plausible readings. Pass the clarified goal, constraints and observable checks to workers. Revisit them when the user steers and before accepting the result.

## Continuity

For `$conductra catch-up`, “catch up” or “catch me up”, use the [read-only catch-up](references/continuity.md) and stop after the summary unless further action was requested. Keep the current mode. For a handoff or work spanning sessions, use the same guide to maintain one short mission note. Skip notes for small tasks. Use the note and current evidence before reading history.

## Operating modes

Treat these as skill instructions in the current conversation. Keep the active primary model and effort. Astra Medium, Sol 6.2 High and Helium XHigh are preferred primary choices when asked for a recommendation. Any capable primary can run Conductra without Astra.

- `$conductra director` — the primary owns decisions, orchestration and final review. Use authorized workers and add supervisors only when useful.
- `$conductra direct` — the primary manages each authorized worker itself. No supervisors, intermediate leads or recursive delegation. Tell each worker to work solo. Use Dot only for a confirmed solo assignment consistent with model restrictions.
- `$conductra manual` — the user directs. Recommend models, prepare briefs and summarize evidence. Await an explicit instruction for each launch, message, reassignment, retry, account change or cancellation. Never create supervisors or permit worker fan-out. Report results and leave acceptance and next steps to the user.

A bare `$conductra` or automatic activation keeps the current mode, defaulting to director on first use. Honor a mode change immediately for new actions. Carry the choice through resumptions. Reconcile existing assignments and report conflicts before further dispatch. Switching modes alone never cancels or duplicates work. If only a mode is given, acknowledge it without launching anything.

A child stays within its assigned role and inherited limits. No invocation expands permissions. Apply these rules to every adapter and milestone step below, including follow-ups after a wake.

This skill coordinates assignment and integration. Use dot-astra-relay and claive-orchestration for transport and lifecycle. Keep agent-work-planner protocols within their WebHarness context. Use Aegis for engineering discipline without combining competing dispatch procedures.

## Independent supervision

`$conductra supervise` requests an independent T3 supervisor thread for the named or clearly active mission in director mode. It is a shortcut within director mode. Preserve direct and manual restrictions until the user explicitly switches modes. If no mission is clear, ask for the goal. A question about the shortcut or a mode change alone launches nothing.

In director mode recommend Helium XHigh for sustained supervision and prepare the [thread settings](references/routing.md#offline-selection-helper). Honor explicit choices. Reuse an eligible supervisor unless a fresh one was requested. Require explicit thread authorization and check worker, sharing and notification permissions separately. **Every independent supervisor, including Helium, runs in a top-level thread.** Never use a child task, native subagent or Claive worker for this role.

Before launch follow the [supervisor checklist](references/mission.md#supervisor-checklist). On every return follow [recovery](references/recovery.md#supervisor-checkpoints) until the primary verifies completion or identifies a genuine blocker.

## Choose the simplest route

Honor explicit choices, local AGENTS.md and runtime rules first. Loading this skill grants no delegation, external sharing, session creation, webhook, Git or publication permissions. Ask where required. Never bypass a host restriction through another harness.

- **Work inline** — handle decisions, close inspection, quick fixes or tightly coupled work when the primary already has the necessary context.
- **T3 Code** — keep authorized delegation in T3 by default when working there. Reuse an eligible implementer. Give each delegated review or re-check to a fresh delegate.
- **Claive** — choose it when permitted and requested or when a durable team, peer messaging, verification or profile pool justifies the CLI workflow. See [how to choose](references/adapters.md#choosing-t3-or-claive).
- **Dot Relay** — keep work with an existing authorized lead where appropriate. Confirm the lead honors the Astra subagent restriction before authorizing fan-out.
- **Supervisor (director mode only)** — add a T3 supervisor when repeated coordination, multiple dependent steps or routine decisions justify another handoff. It can operate Dot and arrange checks within its brief. Skip this layer for a single simple assignment.

Never launch Astra as a subagent. A new Astra session is eligible only as an explicitly authorized independent supervisor at medium. Read [model routing](references/routing.md) before dispatch. Consult [adapter rules](references/adapters.md) for the selected route. Check live models, effort options, context needs, cost, speed and remaining capacity where observable. Treat missing values as unknown. Preserve requested models and report unavailable choices. Avoid spending a premium turn reading bulk logs.

## Reuse sessions deliberately

For both T3 and Claive, do small work inline when you already have the context. For authorized delegation, first look for the same worker session. Prefer it for related changes, fixes and follow-ups while its knowledge is current, its role and access still fit, and the next step fits comfortably. Send only the change, relevant evidence and remaining checks. A short pause or a completed large task alone is no reason to restart.

Estimate current context plus the next task, tool output and response against the actual model window. On large windows, reassess near **200k** tokens and prefer a clean handoff at a natural boundary before **500k**. These are soft planning points. Switch earlier when compaction is likely, old context dominates or the project, trust boundary or role changes. Never aim to fill a million-token window. If usage is unknown, use observable history and remaining work, and avoid claiming cache hits or savings. See [adapter rules](references/adapters.md) for session identity and review exceptions.

When starting fresh, reconcile pending work first. Transfer only the goal, decisions, protected behavior, relevant paths, verified evidence, open risks and next check. Honor explicit session choices and required reviewer independence. If those conflict or the requested session is unavailable, explain the issue before substituting another worker.

## Run a milestone

1. Define the user-visible outcome, protected behavior and smallest credible acceptance checks. Reproduce the starting behavior. Ask workers for precise source locations when exploration is extensive.
2. Read [repository coordination](references/repository.md) before parallel work. Map dependencies, reserve files and routes, appoint one integrator. Release only independent tasks whose prerequisites have been accepted. Optionally validate the proposed batch with the offline checker described there.
3. Give each new owner the [mission brief](references/mission.md), including discretion and escalation boundaries. Keep new assignments self-contained. Apply the session guidance above to follow-ups. Send only authorized inputs.
4. Keep assignment IDs and the return path in the mission note when in use, otherwise in the owning conversation. Before ending a turn, follow the host's continuation instructions. For multi-turn supervision use [wake and recovery](references/recovery.md).
5. Review the actual result against the brief. Check changed paths, important code, tests and unexpected effects. Return scoped corrections to the owner. After two failed repairs revisit the cause. A reviewer may advise. The primary reviews consequential changes before integration. In manual mode present that review to the user for a decision.
6. Integrate only authorized changes and rerun affected checks on the combined state. Report verified outcomes, check location, unresolved risks and outstanding work. Separate measured quota use from estimates.

For a worked split and design sources see [example](references/example.md).
