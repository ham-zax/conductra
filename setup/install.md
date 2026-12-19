# Replicate the global setup

From the trusted checkout root, run `node --test` with Node 22 or later. Inspect the Skillshare global targets and use the following commands for a new installation.

```bash
skillshare install "$PWD" -g --dry-run
skillshare install "$PWD" -g
skillshare sync -g --dry-run
skillshare sync -g
```

Check the target's SKILL.md against the checkout and run the tests from the installed directory. For an existing installation compare local changes before updating. Leave other skills intact.

Merge the entire marked block from [AGENTS.md](AGENTS.md) once into the active global Codex `~/.codex/AGENTS.md` under Subagents and Gemini/AGY `~/.gemini/GEMINI.md` under Subagents and Swarms. Check that each host can discover the installed skill. The block covers Astra and Helium as primaries. Other models can use an explicit request. Replace only a previous block with matching markers. Preserve local permissions, managed sections and symlinks. Resolve shared targets once, check for overriding files and verify the block in each profile. To undo activation remove just that block.

In a fresh session verify the model and role, ask which skill applies and dry-run a routing choice before dispatch. Automatic loading depends on the host. Live worker and notification tests need appropriate authorization.

For a Skillshare migration, keep `product-orchestrator` and `claive-routing-codex` on separate lines in the global source root's `.skillignore`. Retain the sources for recovery. Verify the dry run leaves both undiscoverable and preserves other routes. Conductra owns cross-host decisions and claive-orchestration owns Claive operations. See the [offline checks](../references/skill-design.md#offline-checks) after sync.

## Optional host hooks

Registration is separate from installation. Enable only with approval in a trusted project. Pin absolute script paths outside worker control. Check the installed host's event support first. The adapters accept one event on stdin and emit JSON. Test the exact host before relying on them. Remove the registration when the assignment ends.

| Host event | Command and behavior |
| --- | --- |
| [Codex SessionStart](https://developers.openai.com/codex/hooks/) matching `^compact$` | `node /trusted/conductra/scripts/hook.mjs compact` optionally followed by an absolute private batch path. Supplies bounded local [recovery context](../references/continuity.md#local-observation-and-event-comparison), excluding note prose and task instructions. |
| [Claude Code PreToolUse](https://code.claude.com/docs/en/hooks) matching `^(Edit\|Write)$` | `node /trusted/conductra/scripts/hook.mjs edit /private/batch.json parser` for that assigned worker only. Requires a valid dispatch with task `parser` running and `checkout` equal to its absolute physical Git root. |

For edits, keep the batch private, current and outside the writable tree. Bind the task ID in trusted host configuration. The adapter denies invalid or out-of-scope file requests, including symlink paths. A successful check defers to normal host permissions. It cannot guard a disabled hook, host failure, rename race, shell, patch tool or another writer. Keep the [commit review](../references/repository.md#director-review) and independent evidence checks. Never execute free-form batch check text on a stop event.
