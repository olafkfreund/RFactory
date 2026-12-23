---
status: approved
issue: 27
intent: intent/2026-12-23-27-propose-investigation.md
---

# Spec: Let an MCP agent propose an investigation

## Design

**The tool** (`web/agent-tools.js`). `propose_investigation` takes `{ request: string, repository?: string }` and nothing else. It is listed and dispatched only when the call manager and an investigation manager with `requestAgent` are composed and the key's scope is exactly `write`, by the same per-key rule as `propose_action` (`web/agent-tools.js:55,63,71`). The project is the live call's: `!slot.starting && call.running && call.project.id`, checked against the key's projects and the deployment allowlist before any read. Idle, starting and either allowlist miss give the same `action-unavailable`. Success is exactly `{ id, state: "pending" }`. Manager statuses map as for actions: 400 `bad-request`, 403 `action-refused`, 409 `action-unavailable`, anything else `source-error`. The existing audit line `rfactory-agents: <key> <tool> <project-or-dash> <code>` is the only log.

**The manager entry** (`web/investigations.js`). `requestAgent(name, project, callGeneration, { request, repository }, viewOf)` sits beside `request` (`:295-334`) and shares its tail (payload, `revalidate`, record write, 10-minute expiry). Order of checks:

1. Investigations on (`enabled`, `scope.investigations_enabled`), else 403.
2. Live: `generation === callGeneration`, `callTarget.binding.projectId === project`, and `callTarget.isLive() === true`, else 409. `web/call.js:1043` passes `isLive: () => isLive(c)` in the target, as it does for actions (`:1029`). `call.running` alone is true while joining and stopping.
3. Text: `request` is a string of 1 to 2000 characters with no `[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]` (the `UNSAFE_DISPLAY` rule of `web/actions.js:11`, one shared definition), and is unchanged by `redactor.logSafe` and `redactor.toModel`. Else 400, before any read or record line.
4. Repository: with `repository` given, exactly one binding repository whose `path` or last path segment equals it; without it, the binding must have exactly one repository. Else 400. `namedRepository` is not used.
5. Capacity: no approved investigation in a slot, no pending proposal, and fewer than two agent proposals in this call. Else 409.
6. Reads through `viewOf(callTarget.binding)`, the agents' bounded CFactory source (`web/server.js:836`), so an agent never uses the page's client: `investigateAvailable()` then `investigationContext(repository.id)`. Liveness is checked again after each await. The context's `repo` and `test_command` must also pass the `UNSAFE_DISPLAY` rule.
7. The payload is the existing one with `show_log: false` and `proposed_by: "MCP: <key>"`. The entry (not the hashed payload, whose fields are fixed by `INVESTIGATION_FIELDS`) carries `origin: { kind: "mcp", key_name }`, the liveness predicate, and the normal call view for the approved run. There is no reservation: the entry is a local value until it is pending. After the capacity check the counter is incremented and the `proposed` line is appended without publishing. When the append resolves, the entry becomes pending, and so visible and approvable, only if the call generation and liveness still hold, `expires_at` has not passed, no proposal is pending and no slot is in use; the expiry timer runs for the remaining time. Otherwise the answer is 409 and one record-only `expired` line follows. A failed append answers 500. The counter counts attempts and is never given back. (Codex round 3 preferred keeping a reservation so that the first append owns the slot; rejected as more state for no outcome: every promotion is a fresh check of an empty slot within the limit of two.)

`publicEntry` and `row` carry `origin`, and recovery after a restart keeps it. `approve` also requires the entry's liveness predicate, and expires the proposal when it fails. The agents' read projection (`web/agent-tools.js:14`) stays without `origin`, `proposed_by` and `hash`.

**Spoken priority.** `request` no longer answers 409 for a pending proposal whose origin is `mcp`. It resolves the repository, reads the context and validates as today; only then, synchronously at the point where it claims the slot (`:321`), it expires the pending agent proposal with reason `replaced by a spoken request`. A spoken request that fails leaves the agent proposal alone. An approval that already claimed the slot wins.

**What the approver sees.** For an entry with origin `mcp`, `approval_text` is the server's terms only (repository, commit, tests, limits), from a new `investigationTermsText` in `core/src/actions/allowlist.js`. The page (`web/public/app.js:1244-1249`) prints the terms, then `Proposed by agent key <key_name>`, then the request as its own literal text element labelled as the agent's request. Entries without that origin render as today, so a participant named `MCP: x` still reads "display name, not verified". The bot does not speak an agent investigation's result (`web/call.js:118` speaks only what the call asked for); the agent reads it through `approvals` and `record`.

**Advice taken (2026-12-23).** Codex and agy both recommended this slice. Taken from both: the liveness predicate, the bounded agent source for proposal reads, spoken priority at the claim point, the origin on entry, record and page, and the unsafe-character check on context fields. Taken from Codex: the request shown apart from the server's terms. Taken from agy: the per-call limit of two, and refusing an ambiguous last path segment. Not taken: Codex's advice to drop the limit (intent question 3), agy's writer pre-send hook (intent question 4), and a Stop button for pending proposals (approvers have Reject, and a spoken request replaces the proposal).

## Alternatives rejected

- **A `kind: "investigate"` action inside `propose_action`:** investigations have their own manager, slot and approval route; mixing them would put two lifecycles behind one tool.
- **Free-text repository matching for agents (`namedRepository`):** it guesses from prose; an agent can name the repository exactly.
- **A second pending slot for agents:** more state and a second approval ordering for no user-visible gain; spoken priority solves the blocking.
- **Putting `origin` in the hashed payload:** it changes `INVESTIGATION_FIELDS`, the validator and every recovered record line.
- **A new switch:** the tool already needs three switches and a write key that production does not have.

## Risks

- **The request steers the runner.** Readable text can still ask the runner for more than the approver expects. The runner's repository, commit, test command, tools and limits are set by the server and CFactory, not by the text, and a person reads the literal request before approving. Runner confinement itself is CFactory's and is not verified here.
- **Races around the single slot** (spoken request, approval, call end, record write). Covered by held-await tests in step 1.
- **Spoken behaviour changes** in one case: a spoken request now replaces a pending agent proposal instead of being refused. Without a write key this cannot occur.
- **A card can still be created if the call ends while the writer connects after approval.** This is today's behaviour for every investigation; the run is stopped on call end (intent question 4).

## Verification

- O1: `web/test/agents.test.js` and `web/test/agent-tools.test.js`: per-key discovery and dispatch through the real MCP listener for write and read keys, and with calls or investigations not composed.
- O2: `web/test/agent-tools.test.js`: idle, starting and each allowlist miss give the same answer with zero source reads; selectors and identity fields are refused. `web/test/investigations.test.js`: repository matching, and call replacement during each held await.
- O3: `web/test/agents.test.js`: MCP proposal to page queue and record, zero writer calls, refusals for bearer-only, non-approver and wrong hash, then one approved run. `web/test/app.test.js`: the agent key label and the literal request apart from the terms.
- O4: `web/test/investigations.test.js`: unsafe and redaction-changing requests leave zero record lines and zero reads. `web/test/agents.test.js`: exact audit lines with a synthetic marker absent.
- O5: `web/test/investigations.test.js`: a valid spoken request replaces a pending agent proposal, a failed one does not, and a third agent proposal in one call is refused.
