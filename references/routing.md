# Model routing

Use [profiles](../profiles/models.json) as the allowed combinations for new launches. The active primary can be any model. Pass the active mode as `mode` to the selection helper. It defaults to director for older callers. Direct and manual reject supervisor selections. In manual mode a worker selection is a proposal until the user explicitly requests that action. Preserve the primary director and existing Dot leads. No Astra subagents, including reviewers and nested workers. A new Astra 6.3 supervisor requires an explicitly requested independent thread, medium effort and genuine coordination responsibility. Never rename worker assignments to qualify. Pass these limits down the entire tree.

| Work | Selection |
|---|---|
| Mechanical changes or focused tests | Helium medium (mechanical) or low (simple, fully specified), Luna medium, DeepSeek high or Ember xhigh |
| Bounded investigation and implementation | DeepSeek Flash max. Use Ember max for large input |
| Precise complex execution | Helium high or Sol 6.2 high. Sol medium for a bounded slice |
| Wider exploration with explicit discretion | Helium xhigh |
| Supervision | Helium xhigh by default for independent supervision. Use high when requested. Sol high by default or medium for bounded coordination. Astra medium only as above |

## Context and review

`maxContext` is an informational ceiling. The selector uses a confirmed session window or the matching provider’s default `context`. Never budget against the ceiling.

Use `role: "review"` for an independent check within the authorized scope. For a mechanical review use Luna medium. For design or integration prefer Sol or Helium high. DeepSeek and Ember support max for bounded reviews. Require read-only scope in the assignment and use host restrictions where available. Never delegate to Astra.

The profile’s `context` is a provider-specific catalog default. Codex values come from `models_cache.json` (use `context_window`, not the opt-in `max_context_window`). Pi values come from its configured model catalog. The Antigravity model list advertises Helium efforts without a verified window. Keep that limit unknown until confirmed for the actual session. Do not borrow an identically named model’s limit from a different provider.

Optionally supply `budget` with token counts `used` and `reserve` for the next step including tools and response. Include `window` when the active provider or session exposes its effective limit. It overrides the matching provider default. Reject unknown or insufficient capacity when a budget is requested. If the session has insufficient room, finish a stable step, reconcile ownership and hand off before compaction. Without reliable counts keep inputs small, reassess at milestones and avoid assuming headroom.

## Provider selection

For an authorized Claive worker, use Pi with opencode2api for DeepSeek and Ember, AGY for Helium and Codex for Sol and Luna. Confirm support in the installed engine and its allowlist before dispatch. Validate configuration and use a private temporary copy via CLAIVE_CONFIG when specifying a model could persist a new default. Preserve other settings, restrict permissions and remove the copy after the job settles. Disable automatic model fallback. OpenCode is a separate T3 option. T3 Pi uses thinking, OpenCode uses variant, Antigravity uses thought_level and Codex uses reasoningEffort. Verify the executed selection where observable.

## Account continuity

A director can use the [supervisor recovery recipe](recipes.md#supervisor-quota-exhaustion-and-recovery) for an explicitly authorized model change. Account retries below preserve the model.

Claive owns retries within an explicitly authorized Codex or AGY profile pool. It preserves the model and effort across eligible account failures, including account-specific model access failures. The `--no-fallback` flag disables model fallback only. For a pinned account, use an explicit CODEX_HOME or GEMINI_HOME. A bound session stays on its winning profile. Stop and report a failure there before proposing a fresh session. Inspect the attempt history before taking further action. Never wrap the pool in another retry loop.

### T3 account selection

Discover currently authorized instances from the live catalog. Prefer the current matching account, then the configured primary when starting on another driver. Use only the user's authorized pool for that environment. Never assume six Codex or three Antigravity accounts will remain. Do not preemptively rotate or use an account outside the authorized pool.

Only on confirmed account-specific usage exhaustion, mark that instance exhausted until reset and try the next eligible account of the same driver, model and effort. Respect host rules and provider limits. Do not rotate on an authentication problem, permission error, ambiguous timeout, provider-wide limit or unavailable model. If the runtime requires stopping on provider failure, report it. Never switch a pinned account without authorization.

Before a retry confirm the old attempt has stopped and inspect partial changes. Reuse completed checks. Pass a compact handoff to the new attempt with a fresh request ID and the same mission, baseline, ownership and remaining checks. Record the account change. Try each eligible instance at most once per exhaustion episode. If none remain, report the blocker. A running primary session cannot migrate through this helper.

## Offline selection helper

Run from the skill root. This command returns arguments only.

```sh
echo '{"via":"claive","model":"ember","role":"mechanical"}' | node scripts/route.mjs
```

For T3 pass via t3-codex, t3-antigravity, t3-pi or t3-opencode, a profile key as model, its role key, and catalog containing the live orchestrator_capabilities result filtered to authorized instances ordered by preference. Only T3 Codex and Antigravity accept nonempty exhausted lists. Claive manages its own profiles and rejects a T3 current pin. Optional current pins the active instance unless it is listed in exhausted, an array of confirmed exhausted instance IDs. Exclude unauthorized alternatives before calling. For a hard pin supply only that instance. Search a truncated catalog before declaring a model missing.

For `$conductra supervise` pass `action: "supervise"`, the actual mode and the filtered live catalog. The default is Antigravity Helium with `thought_level: "xhigh"` (stretch-supervisor). The result contains `modelSelection` and `notifyOnCompletion: true` for `t3_thread_launch`. An explicit supported supervisor model and role override the defaults. Preserve Astra’s separate authorization requirement.

All supervisor roles now return thread modelSelection. Only workers return a delegate target. Check top-level launch access separately. For a worker on the inherited instance require `canRunChildTask`. A different instance, even on the same driver, requires `canRunCrossProviderChildTask`. Without an inherited ID the helper requires cross-provider access. The helper prepares settings. It does not grant permission, check quota, retry jobs, launch agents or change settings.

For broad reading prefer a fast inexpensive worker with enough headroom. Ask for concise file and line pointers. Avoid slow long-context calls in tight loops. For ambiguous prose requirements consider Sol or Helium high when repeated clarification would outweigh lower token prices. Use measured speed and availability where known. Explicitly set model and effort for every launch. Never inherit Astra by omission. Preserve the inherited driver as inheritedDriverKind when filtering ambiguous instance IDs. A missing same-driver parent requires confirmation before switching.
