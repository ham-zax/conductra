# Conductra

Conductra is an orchestration skill for coding agents. The primary clarifies the intended result, decides what to handle directly, assigns authorized work and checks the integrated result.

[Install the skill and global instructions](setup/install.md) for Codex and Gemini/AGY. Use Node.js 22 or later to run `node --test`. The offline helpers validate selections and assignments without launching workers.

## Working modes

- `$conductra director` lets the primary coordinate authorized workers and supervisors.
- `$conductra supervise <goal>` requests a top-level T3 supervisor in director mode. Default to Helium XHigh. The supervisor coordinates authorized work and reports back for your primary’s final review.
- `$conductra direct` keeps all workers directly under the primary.
- `$conductra manual` prepares recommendations and waits for your instructions before each action.
- `$conductra catch-up` summarizes progress and open questions without changing the project.

## Choosing a worker

Keep small changes inline. In T3 Code, keep related work with the same eligible implementer and use a fresh delegate for each delegated review. Choose Claive when permitted for durable teams, peer messages, automatic checks or configured account pools. The host and your permissions govern every launch.

Read the [skill](SKILL.md), [adapter guide](references/adapters.md), [model selection rules](references/routing.md) and [repository coordination guide](references/repository.md).
