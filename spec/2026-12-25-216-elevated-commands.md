---
status: approved
issue: 216
intent: intent/2026-12-25-216-elevated-commands.md
---

# Spec: elevated test command

## Design

A "command run" is an investigation whose payload carries `grant_id`. It reuses
the investigation's approval, record, sandbox, lease, Stop, slot and restart
recovery (`web/investigations.js`).

- **Switch.** Scope key `elevated_commands_enabled`, default false; true needs
  `investigations_enabled`. No new environment variable.
- **Start.** Page only: `POST /api/call/grant/command`, with the pairing routes'
  checks (approver, strict same origin, call generation, project). The body names
  the bound repository's id. Project calls
  only: a call with no project binding is offered nothing. No user text reaches the run: the request is a fixed
  sentence, the command comes from CFactory's context.
- **Payload.** The investigation fields plus `grant_id`, hashed as before, so the
  approval is bound to that grant. `limits` gains `test_calls: 1` for these runs
  only, so one approval is one execution.
- **Grant.** Scope `tests` (or higher). The pinned `grant_id`, the call binding
  and `isLive` are checked at proposal, at approval and immediately before each
  send. Approval source must be `page`.
- **End.** `grants.subscribe`: any state but `granted` for that `grant_id` expires
  the pending run or stops the running one (`grant-revoked`, `grant-expired`,
  `grant-ended`). A web restart drops grants; `recover()` already stops every
  unfinished run.
- **Output.** For command runs only, keep the last 20000 characters of
  AIFactory's `tests[].tail`, redacted before it is cut, in memory, newest run
  only, shown on the page. RFactory does not record it, speak it or give it to
  agent keys. The run's agent can quote it in its report, so for command runs
  the report is left out of agent answers and is not summarised into speech.
- **Whether it ran.** AIFactory stores a result only after the test job ends, so
  for command runs `usage.run_tests` decides: 1 or more without a result is
  "started, no result captured"; 0 is "not run"; absent is "could not tell".
- **Counts.** `readTests` reads `item.counts` (the deployed shape) as well as the
  flat shape, for all investigations.

## Alternatives rejected

- Gating the existing investigation: changes live behaviour.
- A new run kind or manager in RFactory: copies the whole lifecycle for one field.
- Free-form command: needs CFactory and AIFactory changes and opens command injection.
- #3 VM, web pod, AIFactory web terminal: see the intent.
- Reusing `RFACTORY_ELEVATED_BUILDS`: enabling builds must not enable commands.
- Recording the output: the record is kept 90 days and the redactor does not know
  the workspace's secrets.

## Risks

- The agent may not call `run_tests`. The page then says no tests were run.
- AIFactory keeps the scrubbed tail (200 lines) and the report in its own
  database, as for every investigation. Not changed here.
- A later card-status lookup (`core/src/lookups.js`) reads the run's report from
  AIFactory, so quoted output can still reach the model that way.
- The sandbox is a hardened pod on the node kernel (no VM), with public HTTPS
  egress through the proxy and no resource limits. This is what every
  investigation already does; the grant adds no isolation.
- The output can hold something no redactor recognises. AIFactory scrubs it and
  removes secret files first; RFactory redacts again. Project members see it, as
  they see the report.
- A grant ending does not undo what the command already did inside the sandbox.
- Each run costs one agent run and creates a card.

## Verification

- O1: `web/test/investigations.test.js`, `server.test.js`, `app.test.js`.
- O2: refusal cases in the same files; no write call is recorded by the fake writer.
- O3: revoke, expiry, call-end and revoke-while-sending cases in `investigations.test.js`.
- O4: record rows asserted to carry `grant_id` and `exit_code`, and no output; a
  run stopped mid-test is not recorded as not run.
- O5: `core/test/scope.test.js`; the existing investigation tests pass unchanged.
- O6: live, after the owner turns the switch on.
