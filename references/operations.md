# Local director operations

Use the installed commands or run the executables in scripts directly from a trusted project root. Node 22+ serves catchup. The additional CLI requires Linux, Git and Python 3.11+. It has no paid service, scheduler, hook or model dependency.

## One observation per decision

Run `conductra catchup --compact` on resumption. Omit --compact for details. It reads the existing mission, branch distance, worktrees, reservations, latest structured events, local checks, Dot slot and cached relay subscriptions when available. Add `--batch FILE` for the existing reservation checker. Use `conductra reconcile --tracker ISSUES.json` with a local GitHub export containing number and state. Review differences against the actual issue scopes. A passed slice can leave a larger issue open. Unknown liveness, held work or old evidence never authorize a retry. Repair the existing mission note following the [continuity rules](continuity.md) only after reconciling its owner.

## Supervisor returns

The director records authorized assignments and validated host returns with `conductra record` on stdin. No dispatch or acknowledgement occurs. Supply a stable unique token per event, the same ticket, owner and full base revision throughout an assignment cycle. Reserve canonical relative file or directory paths (no globs or `.`) and a unique route in the first event. Keep credentials, free text, private inputs and raw logs out of receipts. The command serializes writers, requires current HEAD on `assigned` and `accepted`, allows in-flight transitions to retain their original base (surfacing as `stale` when HEAD advances), allows reopening terminal tickets via a new `assigned` event on current HEAD, and rejects conflicting replays, routes and overlapping declared paths. The director remains responsible for verifying sender identity and actual files.

Example payloads, replacing BASE with the exact full revision before recording.

```json
{"token":"r1","ticket":"#16","owner":"s1","base":"BASE","state":"assigned","files":["src/compiler"],"route":"A1"}
```

```json
{"token":"r2","ticket":"#16","owner":"s1","base":"BASE","state":"running"}
```

```json
{"token":"r3","ticket":"#16","owner":"s1","base":"BASE","state":"ready_for_review","checks":{"passed":15,"failed":0},"evidence":["out/verification.log"],"next":"combined-test"}
```

Coalesce routine progress. Record waiting_resource, waiting_decision or blocked when work stops, then running when resumed. Immediately escalate critical risk, uncertainty or a decision to the director through the authorized host. Return one consolidated result per assignment. Only the director records accepted or needs_correction after reviewing the actual change. A corrected ticket returns to running. Read deltas with `conductra events --since 2`. Verify explicit cancellation before recording cancelled. Local rows describe reports, never worker liveness.

## Verification

Run `conductra impact --base HEAD` for conservative lexical test hints across changed files and transitive name references. Inspect candidates for mixed runners and dynamic dependencies with Satori. Use `conductra verify --affected --label unit -- node --test` only for a reviewed set of Node test files. For a full check use `verify-run --label suite -- dot-heavy run --label suite -- just test`. Use `conductra integration-check` for the combined observation. Full integration still requires the real workflow and suite.

Use `verify-run --check --label suite -- COMMAND` for a read-only comparison against the latest receipt. Exit zero requires the same command, matching declared inputs and a successful result. It never executes COMMAND. Inspect `verify-run failures` and `verify-run compare --label suite`. A matching input digest covers HEAD, index, changed and untracked file content, host, platform and PATH. Add repeated `--input PATH` for ignored files. Do not infer tool versions, ignored directory contents, changed external services or runtime secrets. Check the command hash and environment separately. No check is automatically skipped. Logs are opt-in with `--log` for trusted output. Store only permitted evidence. State is private under the existing per-repository Conductra state directory.

## Installation drift

`skill-doctor status` compares the local Conductra and Dot checkouts with installed skills. `skill-doctor diff` lists runtime differences and exclusions. `skill-doctor verify` adds skill checks and returns failure for drift. An explicit checkout and installed path select a different pair. Review edits manually before any sync. The doctor never installs or overwrites files.
