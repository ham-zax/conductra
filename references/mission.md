# Mission brief

Send one coherent assignment per owner. Include these fields as needed.

- Mission ID, parent, role, exact project and checkout, base revision and relevant local changes
- Highest priority, explicit exclusions, observable result, existing evidence or necessary reproduction, constraints and behaviors to preserve
- Dependencies, owned and forbidden paths, base commit, worktree and branch if used, integration owner, shared resources and return deadline
- Allowed choice of method, worker budget, authorized providers, time or cost limit and stopping point
- Delivery method and verified permissions, required checks, evidence destination, escalation triggers and return channel

## Product brief

For substantial work, answer these questions in the assignment or link the existing answers. Keep small tasks inline. The brief adds no separate file or routine approval round.

- Which user outcome improves, and what must remain intact?
- What existing owner or component can we reuse? What can disappear or stay simpler?
- What is the smallest change, who owns each path and which interfaces are shared?
- What new surfaces or dependencies are justified, and how will existing users migrate?
- Which second use case and rejection check establish the scope?
- How will an unfamiliar user or agent complete the task? Who checks the combined result?
- When should the worker stop, escalate or return evidence?

## Assignment boundaries

Choose discretion explicitly. Investigation is read-only. A bounded implementer can change owned files and run checks. A milestone supervisor may choose the sequence, delegate within the stated budget, correct defects and evaluate evidence. Only grant further delegation when authorized. Count all nested workers toward the same budget.

Forward critical findings to the director before changing tasks. Include the existing ID if known, impact, evidence, uncertainty and proposed next check. Respect the single plan writer.

## Decision envelope

Use the [authority table and five triggers](../SKILL.md#decision-authority) at every handoff. Attach one line to the brief. A missing approval is never implied by file ownership. Carry decisions with the ticket or mission note across wakes and keep the original limits on follow-ups.

```text
Envelope | PARSE | Tier 1 supervisor → Director | src/parser + tests/parser | fix empty input, same API and errors | no new options or dependencies | run parser checks, return diff
```

For a worker narrow that line to Tier 0, the exact files and check, and the supervising owner. Keep the wider budget and delegation limits in the brief. For read-only review state no writes.

**Decision packet** (one per unresolved choice, include the ticket and evidence)

```text
PARSE · Decision needed — Should empty input get a new CLI flag?
Options — Preserve current rejection with a clearer location (compatible), or add a flag (new contract and docs).
Recommendation — Keep rejection and improve the location inside the existing diagnostic.
Continuing meanwhile — Preserve the failing input and run unaffected parser cases.
```

The Director records owner, choice and limits before affected work resumes. For example, retain the same error code and public text, adjust only the source location, no flag. If neither option meets the existing requirement, surface the conflict. Never invent a second option when the only safe action is to stop.

Default to a short result, evidence pointer and next action or blocker. Identify the attempt and any live children. Add exact paths, revision or failed checks when needed to verify or recover. Supervisors consolidate routine updates. Leave long logs with the harness.

## Acceptance and escalation

Within the authorized scope, choose measurements and repair incorrect tests, fixtures, expectations and tolerances independently when the contract is clear. Preserve the original failure evidence. Compare conditions, coverage and skips, demonstrate that real regressions still fail and disclose comparability limits. Never weaken a check to pass. Escalate consequential changes to requirements, agreed thresholds, safety, benchmarks or data splits.

For consequential work prefer a fresh reviewer from another family (e.g. Gemini for GPT, GPT for Gemini). Check the actual diff and failure paths. Disclose any independence gap. Follow stricter review rules of the host. The primary model independently checks consequential changes. In manual mode the user decides whether to accept them.

Distinguish missing evidence, brief ambiguity, environment failure and insufficient capability. Repair the cause first. If capability is the blocker, request or use an authorized stronger selection within the role, such as Sol medium to high. No automatic escalation after a fixed number of turns. Keep quota fallback separate.

Only for requested cost analysis or a budget decision, use available uncached input, cache reads, output, duration, attempts, observed cost and quota delta separately. Compare matched outcomes including retries and supervisor time. Never infer quota savings from token counts alone.

## Supervisor checklist

Include the [decision authority](../SKILL.md#decision-authority) and [four standing supervisor rules](../SKILL.md#four-standing-supervisor-rules) in the launch brief and require the supervisor to read them. Build the launch message from the current plan and evidence. Fill in the actual values. Keep one owner for each route and write scope.

1. **Mandate.** Pass the intended outcome, idle prevention setting, stop conditions and reassignment authority. State explicitly that host goals are prohibited. Give each route a current outcome, proposed next check and independent fallback where available. Mark what can start without another decision. Agree when evidence is due, who checks missing progress and what ends each hold. Ask for priority when starting the last ready item. Apply them within the supervisor’s scope. Identify the parent, mission, checkout, baseline, existing changes, user outcome and protected work. Include the decision envelope and preserve it across reassignment.
2. **Remaining work.** Carry over every open plan item, dependency and acceptance check. Include the first ready task, already verified results, independent work to continue during stalls, and gates requiring another person or authorization. Track each item as ready, running, waiting, blocked or verified with evidence.
3. **Ownership.** List each agent’s identifier separately from its assigned role. Specify which tasks can run in parallel, any necessary delegation limits and their reasons, permitted inputs, file boundaries and resource locks. Reconcile pending assignments before changing owners. For Dot, confirm the pinned conversation and lead, a dedicated supervisor route and its return path. Never copy credentials or webhook secrets into the brief.
4. **Launch.** For a new thread use the [T3 adapter](adapters.md#t3-code) with an explicit title, message, project and checkout, selected model and effort, stable clientRequestId per launch and notifyOnCompletion when supported. Verify the response and read the new thread. Record the link, run, model, route, current ticket and next expected event. Resolve uncertain creation by looking up that request before any retry.
5. **Return.** Have the supervisor verify its wake mechanism and access to the parent before relying on asynchronous work. Keep Dot notifications with the supervisor. Send one handoff per complete outcome. Use a [direction checkpoint](recovery.md#direction-checkpoints) for a decision, a material change or a priority request when starting the last aligned item. Report critical risks immediately. Combine overlapping updates. Use a stable request ID per event. Continue ready work during checkpoint review. Include completed checks, failures, skipped work, remaining jobs, changed paths and exact evidence. Verify delivery or report uncertainty. Use the [recovery procedure](recovery.md#supervisor-checkpoints) across turns.
