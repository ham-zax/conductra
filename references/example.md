# Example — parser change and independent documentation

The Director owns integration. An authorized T3 supervisor coordinates a Dot lead on parser implementation. The supervisor alone handles PARSE. A separate writer updates the existing setup guide. A small verifier gets the settled parser candidate after the Director accepts the implementation for testing. Final acceptance still requires combined checks.

```json
{"tasks":[
  {"id":"parser","state":"running","owner":"parser-supervisor","route":"PARSE","needs":[],"writes":["src/parser","tests/parser"],"envelope":{"tier":1,"scope":"Fix empty input location","limits":"Same public error and API, no flag","check":"Parser cases","escalateTo":"director"}},
  {"id":"guide","state":"ready","owner":"docs-worker","needs":[],"writes":["docs/setup.md"],"envelope":{"tier":0,"scope":"Explain existing setup","limits":"Existing setup only","check":"Check documented command","escalateTo":"director"}},
  {"id":"verify","state":"planned","owner":"test-worker","needs":["parser"],"reads":["src/parser"],"writes":[],"exclusive":["local-heavy"],"envelope":{"tier":0,"scope":"Check rejected input","limits":"Read only, no snapshots","check":"Reproduce and check unchanged neighbor","escalateTo":"director"}}
]}
```

For direct Dot operation, the Director owns PARSE instead. Choose either ownership arrangement for this ticket. If the supervisor's first turn ends after sending DO, keep parser waiting and verify planned. After the lead returns, inspect the candidate, release the parser reservation on acceptance, then mark verify ready. Keep the candidate stable for the check.

## From dispatch to acceptance

Save the JSON as a private batch snapshot. From the skill root run `node scripts/check-batch.mjs --dispatch < batch.json`. Expect parser and guide reserved. Send the [brief and exception example](mission.md#decision-envelope) using the authorized route. A delayed receipt keeps PARSE reserved. Reconcile before retrying. When the confirmed return matches route, ticket and reply, verify the candidate and handle the event once. Acknowledge it using the adapter’s exact event key.

From the candidate checkout run the [path check and review](repository.md#director-review). A new flag in an owned file still fails the Director’s inspection. Return that change to the original owner. After correction, recheck the new revision, release parser on acceptance for verification, then verify the integrated result. Record the decision and outstanding gates before closing.

## Patterns adapted

- [Matt Pocock implement-spec](https://github.com/mattpocock/skills/blob/main/skills/engineering/implement-spec/SKILL.md) inspired dependency-based scheduling. Here readiness also depends on exclusive resources.
- [Superpowers](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md) informed per-task and whole-change review. Reuse implementers for corrections when allowed.
- [Model orchestration](https://github.com/divyamrastogi/model-orchestration) informed the split between judgment and execution. The Director retains direct execution discretion.
- [cc-delegate](https://github.com/EtienneLescot/cc-delegate) and [subagents-mcp](https://github.com/aattaran/subagents-mcp) informed isolated work and independent review.
- [Claude subagent delegation](https://github.com/gaztrabisme/claude-subagent-delegation) informed compact result reporting. The Director also inspects consequential implementation details.

These are design references. No upstream runtime or benchmark assumptions are required.
