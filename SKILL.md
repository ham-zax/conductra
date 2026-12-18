---
name: conductra
description: Coordinate engineering work with any primary model using Conductra director, direct or manual mode. Use for explicit Conductra requests, assigned supervision, substantial multi-agent work and “catch me up” on a project or old thread. Skip routine conversation and unrelated solo tasks.
---

# Conductra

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

## Choose the simplest route

Honor explicit choices, local AGENTS.md and runtime rules first. Loading this skill grants no delegation, external sharing, session creation, webhook, Git or publication permissions. Ask where required. Never bypass a host restriction through another harness.

- **Work inline** — handle decisions, close inspection, quick fixes or tightly coupled work when the primary already has the necessary context.
- **Dot Relay** — prefer an authorized native Astra lead for most substantial execution, investigation and complex implementation. Require the lead to honor the Astra subagent restriction before authorizing fan-out.
- **T3 or Claive** — use for small bounded tasks, targeted tests, independent review or a specific harness capability. Check availability and workload size before dispatch.
- **Supervisor (director mode only)** — add a T3 supervisor when repeated coordination, multiple dependent steps or routine decisions justify another handoff. It can operate Dot and arrange checks within its brief. Skip this layer for a single simple assignment.

Never launch Astra as a subagent. A new Astra session is eligible only as an explicitly authorized independent supervisor at medium. Read [model routing](references/routing.md) before dispatch. Consult [adapter rules](references/adapters.md) for the selected route. Check live models, effort options, context needs, cost, speed and remaining capacity where observable. Treat missing values as unknown. Preserve requested models and report unavailable choices. Avoid spending a premium turn reading bulk logs.

## Run a milestone

1. Define the user-visible outcome, protected behavior and smallest credible acceptance checks. Reproduce the starting behavior. Ask workers for precise source locations when exploration is extensive.
2. Read [repository coordination](references/repository.md) before parallel work. Map dependencies, reserve files and routes, appoint one integrator. Release only independent tasks whose prerequisites have been accepted. Optionally validate the proposed batch with the offline checker described there.
3. Give each owner the [mission brief](references/mission.md), including discretion and escalation boundaries. Keep assignments self-contained. Send only authorized inputs. Reuse an existing worker for coherent follow-ups unless a fresh reviewer is required.
4. Keep assignment IDs and the return path in the mission note when in use, otherwise in the owning conversation. Before ending a turn, follow the host's continuation instructions. For multi-turn supervision use [wake and recovery](references/recovery.md).
5. Review the actual result against the brief. Check changed paths, important code, tests and unexpected effects. Return scoped corrections to the owner. After two failed repairs revisit the cause. A reviewer may advise. The primary reviews consequential changes before integration. In manual mode present that review to the user for a decision.
6. Integrate only authorized changes and rerun affected checks on the combined state. Report verified outcomes, check location, unresolved risks and outstanding work. Separate measured quota use from estimates.

For a worked split and design sources see [example](references/example.md).
