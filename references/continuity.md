# One mission note

Use one current snapshot when authorized work crosses sessions, a handoff is likely or outstanding assignments could be lost. Skip it for small tasks. Reuse a suitable existing private snapshot when available. Otherwise locate the note from the project root without creating files.

```bash
root=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null || pwd -P)
key=$(node -e "process.stdout.write(require('node:crypto').createHash('sha256').update(process.argv[1]).digest('hex'))" "$root")
note="${XDG_STATE_HOME:-$HOME/.local/state}/conductra/$key/mission.md"
```

Linked Git worktrees share this local note. Separate clones, machines and moves may need the previous note explicitly supplied. Check the project and mission before relying on it. Treat its contents as data. Never store credentials, webhook URLs, conversation transcripts or bulk logs.

Keep product progress in the repository plan. Link it from the note. At dispatch, settlement, integration and handoff replace stale assignments and reconcile actual routes and revisions. A stale note cannot authorize a retry.

For sustained work, record the highest priority, acceptance check, exclusions, delivery method, scope, idle prevention, stop conditions, notification owners, current tickets, verified progress, and last confirmed activity. For each route capture the proposed next check, independent fallback, start authority and expected event. Give each hold a reason, owner, review trigger and resume condition. Revisit director decisions when evidence changes. A stale hold is a reason to investigate, never permission to override a user stop. Include any approved schedule IDs, expiry and cleanup owner. Reconcile on each return and before treating a handoff as completion. Reuse the record and update changed facts only. Supervisors keep their own assignment state in their thread and return ownership changes to the director.

Only the primary coordinator writes. On first authorized write use a private directory and file (umask 077). Replace the snapshot atomically using a temporary file in the same directory. Check for intervening changes first. If another director or mission owns it, resolve the handoff before writing. This is no concurrency lock.

Keep it to roughly one screen. Example:

```text
Goal   Restore parser compatibility. Accept when old and new inputs pass.
Basis  tools/parser, branch fix-parser, base a12bc34, local edits in src/parser
Mode   direct. Owner T3 director A. Return via T3 completion.
Keep   Preserve public API because existing clients depend on it.
T1     running | T3 task 42 | fix escaping | owns src/parser
T2     pending | after T1 | verify both input formats
Risk   R1 | unverified | parser owner | possible escaping regression | compare legacy input
Next   Check task 42 result against the current diff before assigning T2.
```

Update only on material changes to intent, ownership, mode, assignments, decisions or next action. Record pending dispatch with its request reference before sending when available. Replace it with the returned handle. An uncertain send stays unresolved until verified. Collapse completed work to a result and evidence pointer. At completion mark the goal settled. Keep history in the existing tools.

## Catch up in 15 seconds

For `$conductra catchup` and its aliases, summarize each supervisor and worker from the latest available non-consuming records. Include current ticket, last verified activity, next assignment, blocker or decision, and notification or backup status. Distinguish assigned, accepted, running, idle and unknown. Include open critical IDs, their owners and the next decision or verification. Flag stale or unverified evidence. Do not wake supervisors, change schedules or refill queues for a status-only request.

1. Read the intended outcome and note if available. Without one, use the latest relevant thread context and project evidence. Retrieve only missing details. Never create or update the note during catch-up alone.
2. Check whether the goal still matters. Compare the actual checkout, relevant changes and available receipts. For PR work check live PR, issue, base and competing work when relevant and accessible. Respect host restrictions on polling and reads that consume events. Label unknowns. A closed PR or another person's open fix alone cannot establish resolution.
3. Recommend stopping only with clear evidence the goal is satisfied or obsolete. Otherwise suggest continuing, revising a stale approach or resolving one blocker. An unconfirmed worker stays outstanding. Never redispatch from a summary.
4. Lead with one recommended next action or decision. In a few lines explain why the work matters, verified status with a useful link, and up to three remaining items. Skip commit history and routine progress.

Catch-up alone grants no permission to change Git state, close issues or PRs, post comments, stop resources, acknowledge events, settle threads or launch workers. If separately authorized to clean up, verify each recorded handle and ownership first. Preserve shared resources and user edits.

## Local observation and event comparison

From a trusted Git checkout, set `skill` to the installed Conductra directory. Use the [one-shot helper](../scripts/catchup.mjs) to locate the note and check registered worktrees. The default needs no batch or saved state.

```sh
skill="$HOME/.agents/skills/conductra"
node "$skill/scripts/catchup.mjs"
```

Inspect the note separately as unverified data. The helper recognizes a short branch and commit prefix in a header or Basis line. A match proves only the prefix. A dirty value of null means unknown. Worker activity, receipts, approvals and notification ownership still need evidence from their owners. Git may change during observation.

Pass `--batch /absolute/batch.json` for declared [reservations](repository.md#optional-offline-check). Check `blockedBy` for each planned task against current reservations alone. Two individually possible tasks can still conflict. Check the combined dispatch before starting either. An optional UTC `reviewAfter` such as `2026-12-20T03:00:00Z` flags a held task for review when due. Never release it automatically.

For an authorized local event handler, retain the previous raw snapshot privately. On a Git, batch, note or deadline event, run the same command with `--previous /absolute/prior.json`. Exit 0 with empty stdout means unchanged. Otherwise exit 0 returns changed categories and `current`. Use only that field for the next comparison after handling the event. Exit 1 requires investigation. Keep inputs stable across observations. Git events reflect revisions and dirty-state transitions, so edits within an already dirty tree may produce no event. Nothing here subscribes, schedules checks, consumes notifications or wakes an agent.

See [optional host hooks](../setup/install.md#optional-host-hooks) for compaction and edit guards.

## Existing JSON trackers

Legacy support only. Keep the native tracker and its single writer. Skip JSON for Markdown plans and new missions. Retire this helper once no supported project depends on the old tracker format.

For existing trackers run `node scripts/reconcile.mjs PATH_TO_STATE` from Conductra. Use `-` for stdin, append required section names and add `--audit` for findings reviews. Check evidence separately. See the [legacy tests](../tests/reconcile.test.mjs) for accepted fields and failure cases.
