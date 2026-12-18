# Mission brief

Send one coherent assignment per owner. Include these fields as needed.

- Mission ID, parent, role, exact project and checkout, base revision and relevant local changes
- Observable result, starting repro, constraints and behaviors to preserve
- Dependencies, owned paths, forbidden paths, integration owner and shared resources
- Allowed choice of method, worker budget, authorized providers, time or cost limit and stopping point
- Required checks, evidence destination, escalation triggers and return channel

Choose discretion explicitly. Investigation is read-only. A bounded implementer can change owned files and run checks. A milestone supervisor may choose the sequence, delegate within the stated budget, correct defects and evaluate evidence. Only grant further delegation when authorized. Count all nested workers toward the same budget.

Escalate when requirements conflict, a shared interface needs changing, a check appears wrong, resources run out or new permissions are needed. Send the decision, options, recommendation and affected tasks. Continue independent work when safe.

Default to a short result, evidence pointer and next action or blocker. Identify the attempt and any live children. Add exact paths, revision or failed checks when needed to verify or recover. Supervisors consolidate routine updates. Leave long logs with the harness.

## Acceptance and escalation

Preserve tests, fixtures, configuration and acceptance thresholds. Never remove coverage or weaken a check to pass. Compare baseline, collected counts, skipped cases and actual failures under the same conditions. Investigate unexplained reductions and escalate a suspect measure before changing it.

For consequential work prefer a fresh reviewer from another family (e.g. Gemini for GPT, GPT for Gemini). Check the actual diff and failure paths. Disclose any independence gap. Follow stricter review rules of the host. The primary model independently checks consequential changes. In manual mode the user decides whether to accept them.

Distinguish missing evidence, brief ambiguity, environment failure and insufficient capability. Repair the cause first. If capability is the blocker, request or use an authorized stronger selection within the role, such as Sol medium to high. No automatic escalation after a fixed number of turns. Keep quota fallback separate.

Only for requested cost analysis or a budget decision, use available uncached input, cache reads, output, duration, attempts, observed cost and quota delta separately. Compare matched outcomes including retries and supervisor time. Never infer quota savings from token counts alone.

## Supervisor checklist

Build the launch message from the current plan and evidence. Fill in the actual values. Keep one owner for each route and write scope.

1. **Mandate.** Identify the parent, mission, checkout, baseline, existing changes, user outcome and protected work. Give the supervisor routine decisions and reserve final acceptance and consequential changes for the primary.
2. **Remaining work.** Carry over every open plan item, dependency and acceptance check. Include the first ready task, already verified results, independent work to continue during stalls, and gates requiring another person or authorization. Track each item as ready, running, waiting, blocked or verified with evidence.
3. **Ownership.** Name eligible existing workers, limits on delegation, permitted inputs, file boundaries and resource locks. Reconcile pending assignments before changing owners. For Dot, confirm the pinned conversation and lead, a dedicated supervisor route and its return path. Never copy credentials or webhook secrets into the brief.
4. **Launch.** For a new thread use the [T3 adapter](adapters.md#t3-code) with an explicit title, message, project and checkout, selected model and effort, stable clientRequestId per launch and notifyOnCompletion when supported. Verify the response and read the new thread. Record the link, run, model, route, current ticket and next expected event. Resolve uncertain creation by looking up that request before any retry.
5. **Return.** Have the supervisor verify its wake mechanism and access to the parent before relying on asynchronous work. Require one correlated auto-delivered parent update per genuine escalation or final result, with a stable request ID per event. Include completed checks, failures, skipped work, remaining jobs, changed paths and exact evidence. Verify delivery or report uncertainty. Use the [recovery procedure](recovery.md#supervisor-checkpoints) across turns.
