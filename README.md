# Conductra

Conductra is an orchestration skill for coding agents. The primary clarifies the intended result, decides what to handle directly, assigns authorized work and checks the integrated result.

[Install the skill and global instructions](setup/install.md) for Codex and Gemini/AGY. Use Node.js 22 or later to run `node --test`. The offline helpers validate selections and assignments without launching workers.

See [Conductra recipes](references/recipes.md) to choose a handoff, timed fallback, supervisor model recovery, sprint, budget, multi-machine, audit, simplification or product acceptance workflow.

## Working modes

- `$conductra director` lets the primary coordinate authorized workers and supervisors.
- `$conductra supervise <goal>` requests a top-level T3 supervisor in director mode. Default to Helium XHigh. The supervisor coordinates authorized work and reports back for your primary’s final review.
- `$conductra direct` keeps all workers directly under the primary.
- `$conductra manual` prepares recommendations and waits for your instructions before each action.
- `$conductra catchup` (also `$conductra catch-up`) reports supervisors, current work, last evidence, queue, blockers and notification coverage without changing state.

For sustained work, supervisors request more work as the last ready item starts. The director supplies the next priority or an explicit stop or hold. Conductra uses completion events and never starts host goals. Optional scheduled checks require an approved interval and expiry.

See [local recovery and event comparison](references/continuity.md#local-observation-and-event-comparison) for a read-only Git and reservation snapshot. [Host adapters](setup/install.md#optional-host-hooks) are opt-in.

## Product review

Use the [product brief](references/mission.md#product-brief) to agree on a user outcome, reuse, simplification and ownership. Review the combined change for unnecessary interfaces. Keep generalization and independent user acceptance separate from builder test results.

## Critical findings

Report critical risks immediately. The authorized plan writer preserves a [stable finding ID](SKILL.md#keep-consequential-findings-through-handoff), evidence, owner and next check before moving on. Catchup includes unresolved risks. Read-only reviews return the proposed update without editing the plan.

## Choosing a worker

Keep small changes inline. In T3 Code, keep related work with the same eligible implementer and use a fresh delegate for each delegated review. Choose Claive when permitted for durable teams, peer messages, automatic checks or configured account pools. The host and your permissions govern every launch.

Read the [skill](SKILL.md), [adapter guide](references/adapters.md), [model selection rules](references/routing.md) and [repository coordination guide](references/repository.md).

## Maintaining skills

Use the [shared design standard and evaluation cases](references/skill-design.md) when changing an agent workflow. The [assignment example](references/example.md) exercises reservations and decision boundaries. [Existing JSON tracker checks](references/continuity.md#existing-json-trackers) moved here from product-orchestrator.
