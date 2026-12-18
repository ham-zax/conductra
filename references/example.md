# Example — parser change and independent documentation

Astra owns integration. An authorized T3 supervisor coordinates a Dot lead on parser implementation. The supervisor alone handles PARSE. A separate writer updates the existing setup guide. A small verifier gets the settled parser candidate after Astra accepts the implementation for testing. Final acceptance still requires combined checks.

```json
{"tasks":[
  {"id":"parser","state":"running","owner":"parser-supervisor","route":"PARSE","needs":[],"writes":["src/parser","tests/parser"]},
  {"id":"guide","state":"ready","owner":"docs-worker","needs":[],"writes":["docs/setup.md"]},
  {"id":"verify","state":"planned","owner":"test-worker","needs":["parser"],"reads":["src/parser"],"writes":[],"exclusive":["local-heavy"]}
]}
```

For direct Dot operation, Astra owns PARSE instead. Choose either ownership arrangement for this ticket. If the supervisor's first turn ends after sending DO, keep parser waiting and verify planned. After the lead returns, inspect the candidate, release the parser reservation on acceptance, then mark verify ready. Keep the candidate stable for the check.

## Patterns adapted

- [Matt Pocock implement-spec](https://github.com/mattpocock/skills/blob/main/skills/engineering/implement-spec/SKILL.md) inspired dependency-based scheduling. Here readiness also depends on exclusive resources.
- [Superpowers](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md) informed per-task and whole-change review. Reuse implementers for corrections when allowed.
- [Model orchestration](https://github.com/divyamrastogi/model-orchestration) informed the split between judgment and execution. Astra retains direct execution discretion.
- [cc-delegate](https://github.com/EtienneLescot/cc-delegate) and [subagents-mcp](https://github.com/aattaran/subagents-mcp) informed isolated work and independent review.
- [Claude subagent delegation](https://github.com/gaztrabisme/claude-subagent-delegation) informed compact result reporting. Astra also inspects consequential implementation details.

These are design references. No upstream runtime or benchmark assumptions are required.
