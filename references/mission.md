# Mission brief

Send one coherent assignment per owner. Include these fields as needed.

- Mission ID, parent, role, exact project and checkout, base revision and relevant local changes
- Observable result, starting repro, constraints and behaviors to preserve
- Dependencies, owned paths, forbidden paths, integration owner and shared resources
- Allowed choice of method, worker budget, authorized providers, time or cost limit and stopping point
- Required checks, evidence destination, escalation triggers and return channel

Choose discretion explicitly. Investigation is read-only. A bounded implementer can change owned files and run checks. A milestone supervisor may choose the sequence, delegate within the stated budget, correct defects and evaluate evidence. Only grant further delegation when authorized. Count all nested workers toward the same budget.

Escalate when requirements conflict, a shared interface needs changing, a check appears wrong, resources run out or new permissions are needed. Send the decision, options, recommendation and affected tasks. Continue independent work when safe.

Return the mission and attempt IDs, actual checkout and revision, state, changed paths, checks with exit results and evidence locations, remaining children, risks and decisions needed. Report failed or missing checks honestly. Include usage and elapsed time only if observed. A supervisor consolidates worker results and flags any unverified claim. Keep long logs local.

## Acceptance and escalation

Preserve tests, fixtures, configuration and acceptance thresholds. Never remove coverage or weaken a check to pass. Compare baseline, collected counts, skipped cases and actual failures under the same conditions. Investigate unexplained reductions and escalate a suspect measure before changing it.

For consequential work prefer a fresh reviewer from another family (e.g. Gemini for GPT, GPT for Gemini). Check the actual diff and failure paths. Disclose any independence gap. Follow stricter review rules of the host. Primary Astra still checks consequential changes itself.

Distinguish missing evidence, brief ambiguity, environment failure and insufficient capability. Repair the cause first. If capability is the blocker, request or use an authorized stronger selection within the role, such as Sol medium to high. No automatic escalation after a fixed number of turns. Keep quota fallback separate.

When available report uncached input, cache reads, output, duration, attempts, observed cost and quota delta separately. Compare matched outcomes including retries and supervisor time. Never infer quota savings from token counts alone.
