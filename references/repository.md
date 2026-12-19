# Coexistence in one repository

Start with the repository rules and inspect the exact root, branch, HEAD, working changes, index and untracked files. Preserve existing edits. Give every owner the same baseline or explicitly describe differences. A new worktree from a commit omits uncommitted changes. Do not stash, commit or copy private inputs to manufacture a baseline.

Keep one integration owner. Within a shared checkout give each path one writer across all tools and descendants. Reserve shared schemas, dependency locks, generated outputs, migration order and history files explicitly. If a worker needs another owner's file, pause that part and negotiate a handoff. Serialize incompatible builds, ports, browser profiles, selected projects and shared hardware. A test that updates snapshots is a writer.

Prefer host-managed isolated worktrees for broad edits. Verify base and dependencies there. For T3 use its worktree controls. Keep one writer per worktree when required. Isolated copies still need an integration order for overlapping edits. A read-only verifier needs a stable candidate, including any relevant uncommitted changes. Avoid checks while that candidate is changing.

Before integration inspect each diff, including new files, against the agreed baseline. Reconcile drift and conflicts with the owner. Combine only within user authorization. Run the normal user workflow on the combined state, including rejected inputs and unchanged neighbors where relevant. Stage, commit, push or publish only when requested.

## Integration queue

Choose this recipe for isolated branch delivery. It works locally without a hosted tracker. For a shared checkout or a read-only task, use the [direct handoff](recipes.md#direct-handoff) unless project rules specify another procedure.

Before implementation, check that the supervisor can deliver the requested result from the assigned base. Verify the actual branch, allowed writes, commit authority, hooks, required shared files and integration method. Resolve conflicts with the integration owner before dependent edits. Keep independent analysis moving. Never bypass a guard or infer commit permission. If only edits are authorized, preserve one complete tested working tree with a full change inventory and identify the outstanding commit step. A transport patch is appropriate when the host requires it or the reviewer cannot access the checkout. Send the whole candidate against its exact base, including new files. Avoid chains of incremental patches.

When branch work is authorized, record the base commit, branch, worktree, scope, supervisor and acceptance check. Use the host's worktree mechanism for delegated tasks. The assigned supervisor owns review and authorized branch commits. The Director alone accepts and integrates to the shared branch when authorized. Honor the designated single writer for history and plan. Honor commit guards. Keep patches as transport when machines differ and verify their base and contents before accepting.

A supervisor hands off once the scoped implementation, relevant documentation, regression coverage and normal workflow checks are complete. Include the base and head, review scope, evidence, outstanding risks and any integration-only bookkeeping. Keep the candidate stable during review. For a correction, update that same branch, rerun affected checks and submit its new head. The Director verifies the final combined result and follows the repository’s merge procedure.

Default to one ready unmerged branch per supervisor. Decide within two hours of active development or report the blocker and next decision. Integrate, return a scoped correction, defer with a resume condition or retire with evidence. Keep overlapping successors on hold. Do not require a commit quota or rebase without a concrete need and authorization.

## Director review

1. Match ticket, [envelope](mission.md#decision-envelope), approvals, recorded base, pinned candidate and current target. Run branch review from a clean candidate checkout at that exact HEAD. Return pending work to the owner. Never stash or commit someone else’s edits to make the guard pass. Recheck after any revision.
2. Run the following in the candidate checkout with verified revisions. Inspect new files, removals, imports, entry points, persistence, migrations, fixtures, guards, skips and tolerances. Review the target’s changes since the base separately for interactions.

```sh
git status --short --branch
git merge-base --is-ancestor "$base" "$candidate" || exit 1
git diff --no-relative --no-ext-diff --stat "$base" "$candidate"
git diff --no-relative --no-ext-diff --find-renames "$base" "$candidate"
git diff --no-relative --no-ext-diff "$base" "$target"
```

3. Match changes to prior approvals, including inside owned paths. Return an unapproved Tier 2 change for correction or separate decision and re-review. Keep main unchanged until resolved. A passing suite or small diff cannot waive this check.
4. Verify the combined workflow and record disposition, revision, checks and remaining risks. Respect manual mode and Git permissions.

## Optional offline check

For a structured dispatch run `node scripts/check-batch.mjs --dispatch < batch.json` from the skill root. Nonterminal tasks need a decision envelope, including planned successors. For a candidate run `node "$skill/scripts/check-batch.mjs" --review "$id" "$base" "$candidate" < "$batch"` from its checkout, with absolute skill and snapshot paths and full commit IDs. Use the Director’s original snapshot. This rejects a different HEAD, staged, unstaged or nonignored untracked changes, unrelated ancestry, out-of-scope paths and empty write diffs. Read-only reservations may compare HEAD to itself. For a proposed remote change append [`--target REF`](github.md#offline-target-check) before input redirection to check the target diff too. Ignored artifacts and semantic approvals require separate inspection. Exit 1 blocks the step. Exit 0 still requires the actual review above.

For a reservation check alone, from the skill root run `node scripts/check-batch.mjs < batch.json` against a private snapshot for one repository. Use the [example](example.md) as input. The command reads stdin, writes no files and never contacts a provider. No ledger is required in the target project.

Include existing open reservations and proposed work together. Each task needs a unique id, owner, state, needs and writes. Use literal repository-relative file or directory paths, no globs or symlinks. Optional route is a Dot route. Optional exclusive is a list of shared resource names. Use one record per actual assignment. Parent ownership must be partitioned before granting writes to descendants.

States are planned, ready, running, waiting, review, accepted and cancelled. Only planned, accepted and cancelled release reservations. Mark cancelled only after confirming settlement. Only accepted satisfies a dependency. Planned work depending on a cancelled task warns on stderr. Resolve it before activation. Review holds reservations until disposition. The checker rejects cycles, premature starts and overlapping reservations. It checks declarations only. It cannot detect live writers, path aliases, stale evidence or missing permissions.

Declare optional `reads` for files or folders that must remain stable during a check. Omitted reads are invisible. A single trailing slash is accepted. Set `checkout` to the same canonical identifier for every task sharing a physical tree (default `shared`). Only separate real copies may have different identifiers. Reads conflict with writes in either direction within a checkout. Overlapping writes across trees warn on stderr and require an integration plan. Routes and exclusive resources remain global. Check that an isolated verifier actually has the intended candidate.
