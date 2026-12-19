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
