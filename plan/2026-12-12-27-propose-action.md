---
status: approved
issue: 27
spec: spec/2026-12-12-27-propose-action.md
coders:
  1: codex  # Independent provisioning change with synthetic key fixtures.
  2: codex  # Independent proposal path with in-memory principals and a local HTTP check.
tiers:
  1: "heavy — credential scope validation at startup and provisioning, with a red write-key fixture"
  2: "heavy — project authorization, browser consent and grant lifetime, with red MCP integration tests"
reviewers:
  - codex  # Check authorization, frozen targets and call/grant races against the existing action path.
  - agy  # Check discovery, browser approval, action record and metadata-only audit coverage.
files:
  - core/src/scope.js
  - core/test/scope.test.js
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - README.md
  - core/src/agent-endpoint.js
  - core/test/agent-endpoint.test.js
  - web/agent-tools.js
  - web/server.js
  - web/actions.js
  - web/test/agent-tools.test.js
  - web/test/agents.test.js
  - web/test/actions.test.js
  - plan/2026-12-12-27-propose-action.md
  - graphify-out/** # Lead refresh of the generated index after code changes.
dependencies: []
---

# Plan: Let an MCP agent propose a card action

Add `propose_action` to the existing MCP listener for explicit `write` keys. It submits structured card actions to the current call. The browser queue, audit record, approval, and writer use the existing action manager. Deployment defaults stay off. #120's `grant_status` remains available on the same terms as today.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A write key can propose with agents, calls and writes enabled, and a read key retains its existing tools | Runtime and bootstrap scope fixtures, plus per-key MCP discovery and dispatch under each switch setting | pre-merge |
| O2 The live call, both allowlists and frozen repository binding determine the target | Selector refusal, shared-repository cross-project refusal, card and create repository checks, and held-read/append races | pre-merge |
| O3 The existing page approves the pending proposal and enforces the call's elevation grant | Local MCP-to-browser check, reserved capacity for human proposals, and zero upstream writes before approval, after grant loss, or after the call ends during writer connection | pre-merge |
| O4 Redaction protects proposed text and audit output contains only metadata | Format-control, redaction and source failure tests with exact response and audit assertions and an unchanged record on invalid text | pre-merge |

## Steps

1. **Accept and document the explicit MCP write scope** in `core/src/scope.js:294-319`, `core/test/scope.test.js:532-581`, `deploy/k8s/bootstrap-secrets.sh:74-105`, `deploy/k8s/bootstrap-secrets.test.sh:156-203`, and `README.md:27,200-208` → verify by `node --test core/test/scope.test.js` and `bash deploy/k8s/bootstrap-secrets.test.sh`.
   Deps: none.
   Traps: `write` is the MCP scope for proposing. It confers no browser role and uses the same agent key provisioning as `read`. The bootstrap test uses a fake kubectl. Leave deployment values and real credentials alone.
   - First add the runtime test `MCP write key scope is accepted` and a bootstrap fixture with `scope: "write"`. Run the red checks below before production edits. Accept exactly `read` and `write` in both validators. Keep unsupported scopes in the refusal tests. Assert the runtime retains a write principal's scope and allowlist and registers its key for redaction. Preserve the private-file, duplicate, foreign-project and MCP switch checks.
   - Document that a write key can enqueue a card action in its authorized live call when calls and writes are enabled. Include the structured arguments, human approval requirement, and the existing key provisioning path. Leave the default deployment configuration untouched.

2. **Wire and verify proposals through the existing action path** in `core/src/agent-endpoint.js:72-98`, `web/agent-tools.js:16-28,52-145`, `web/server.js:747-757,865-879`, `web/actions.js:45-96,101-182,235-256,259-380,401-435`, `core/test/agent-endpoint.test.js:12-34,127-147`, `web/test/agent-tools.test.js:11-35,209-end`, `web/test/agents.test.js:19-60`, and `web/test/actions.test.js:12-48,348-360,536-end` → verify by `node --test core/test/agent-endpoint.test.js web/test/agent-tools.test.js web/test/agents.test.js web/test/actions.test.js web/test/server.test.js web/test/grants.test.js web/test/actions-record.test.js`.
   Deps: none. The test listener takes its synthetic principals directly.
   Traps: `call.running` includes joining and stopping. The action manager already has the real predicate in `grantCtx.isLive` for the captured call. Start sets the manager's target and generation synchronously. The validator rejects redactor changes and uses snapshot keys for existing cards. `defaultRepositoryOnly` is true for note callers. Use the full frozen binding for MCP as the voice path does, while preserving note defaults. The MCP listener ignores forwarded identity headers. The browser uses its own role, project, origin, request header and proposal hash checks.
   - Write the tests `MCP proposal reaches browser approval` and `MCP proposal follows the call grant` first and run the red check below. Use the existing MCP client, in-memory synthetic keys, and the real action manager and browser HTTP routes with fake CFactory reads and a spy writer. Where elevation is tested, use the existing grant manager fixture pattern with a deterministic clock.
   - Pass the authenticated principal to tool discovery and the endpoint's known-tool lookup. Use the same per-principal visibility rule in direct tool dispatch before argument handling. Enable the proposal tool only with the call and write action managers composed and exactly `scope === 'write'` for that key. Keep MCP off behavior through the existing empty-agent early return. Verify a read key guessing `propose_action` gets the unknown-tool refusal with zero reads or submission. Verify both scopes have their existing reads including `grant_status` when available. With calls or writes off, verify absence from discovery and refusal on invocation. Verify that guessing approval, rejection, pairing or revocation tools grants no access, even with an injected approver email header.
   - Accept only `{ action, args }` with a string action and plain object args. Use the shared card allowlist and argument validator for action-specific checks. For existing cards, apply the existing card-key syntax check before snapshot lookup. Refuse project selectors and caller-supplied identity, generation, grant or approval fields at either level. Resolve the candidate project from the current call, reject a starting or unbound slot, and check both allowlists before creating a view. Test both allowlist denials independently, including two projects sharing a repository, with zero view reads and zero proposals. Return the same `action-unavailable` error as an idle call.
   - Add an agent submission entry to the manager. Pass only the authenticated key name, checked project, captured generation, proposal and a factory for a bounded view of the manager's frozen binding. Verify the target project, generation and captured `grantCtx.isLive()` before any source read. Obtain snapshot keys for existing cards through that bounded view and send the proposal through shared `submit` with the frozen repositories and the same view for card verification. Keep the existing check of the found card's repository and its last update at approval. Check the same call after awaited reads and across enqueue's record append. Expire a just-recorded proposal if the call became unavailable before publication. Keep the existing queue, hash, timer, work budget, browser event and record paths. Verify call replacement during a held snapshot, card read or record append cannot publish an approvable entry or write. Cover single- and multi-repository create, an out-of-binding repository ID and an existing card outside the allowed snapshot or binding.
   - In `web/actions.js:235-245`, limit MCP to two entries in the shared pending map for the current call, counting all write keys and both `recording` and `pending` entries. Use server-controlled proposal origin to count the entries. Check capacity and insert the reservation synchronously after stale-entry cleanup and before awaiting the append. Keep release on record failure and removal on approval, rejection or expiry. Return a queue conflict through the existing `action-unavailable` mapping. In `MCP proposal cap reserves room for human actions`, hold one MCP append, submit with another write key, and verify a third MCP proposal is refused before append or publication. Show that a human proposal can still enqueue through the call path. Verify a subsequent MCP proposal can use a slot after one is released.
   - In the agent submission path, reject any Unicode general-category `Cf` code point with `/\p{Cf}/u` in every string argument and each acceptance criterion before shared submission, including before any elevation-refusal record. This covers U+202A–U+202E, U+2066–U+2069, U+200E, U+200F and U+061C. Return `bad-request` and preserve the existing validator and redactor for all other checks. In `MCP proposal rejects invisible format controls`, use a synthetic U+202E string that the redactor leaves unchanged in a title and a criterion. Also cover U+200B as a format control outside the directional set. Assert no proposal record, page event or raw text in the response or audit line.
   - Store `proposed_by` as `MCP: <key-name>`, server-generated. Project MCP success to exactly `{ id, state: "pending" }`. Map bad input to `bad-request`, action manager authority refusal to `action-refused`, a call or queue conflict to `action-unavailable`, and unexpected errors to `source-error`. Audit attempts using `rfactory-agents: <key-name> <known-tool-or-unknown> <checked-project-or-dash> <code>`. Assert exact audit and response payloads on success, denial, and a source error carrying a synthetic sensitive marker. Assert a synthetic redactor match in a title or criterion cannot be recorded, published or returned. Keep the named-field projections for reads and verify `can_approve` stays false.
   - Submit a valid action over MCP, check the browser queue and proposed record, and verify zero writer calls. Check bearer-only and non-approver browser requests and wrong project or hash are refused. Approve through the signed-in approver fixture with the existing headers, then verify one writer call and its approved, executing and final record lines for the original project and proposal ID. For elevated code and run actions, cover refusal with no grant, a bound grant in the stored payload, replacement or revocation before approval, and expiry before upstream dispatch. Reuse the existing action tests for per-call limits, timeout, card freshness and grant recheck at the writer boundary.
   - In `web/actions.js:78-84,259-279,345-369`, keep the captured call predicate and generation with every MCP entry. Require both and an unexpired proposal at approval and at the existing writer pre-send hook (`core/src/sinks/cfactory-write.js:91-107`). Pass that hook for every MCP action, including `create_card` with elevation off. When elevation is required, also check the exact bound grant. Route lifetime refusal through the expired outcome and release the reserved budget. Keep the existing elevation refusal for a failed grant check. In `MCP proposal stops before send when the call ends during connect`, use the real writer with a held synthetic connection and a spy for the upstream client's `callTool`. Approve a non-elevated MCP `create_card`, wait for the writer to attempt connection, end the captured call, then release the connection. Assert zero upstream writes, a browser expiry response, and an expired terminal record.

## Post-merge

None.

## Tests

Run the red checks before each step's production edits and record the failure and the subsequent passing result.
For the three review regressions, also demonstrate each failure with the basic proposal path working and the corresponding guard missing, so an absent tool cannot account for the failure.

| Command | Expected |
|---|---|
| `node --test --test-name-pattern='MCP write key scope is accepted' core/test/scope.test.js` | Red on the original read-only validator. |
| `bash deploy/k8s/bootstrap-secrets.test.sh` | Red on the new write fixture before the bootstrap validator change, then green. |
| `node --test --test-name-pattern='^MCP proposal' web/test/agents.test.js` | Red when the tool is absent, then green through the local MCP and page listeners. |
| `node --test --test-name-pattern='MCP proposal stops before send when the call ends during connect' web/test/agents.test.js` | Red when an approved non-elevated action reaches the upstream client after call end, then green with zero writes. |
| `node --test --test-name-pattern='MCP proposal rejects invisible format controls' web/test/agents.test.js` | Red when a synthetic format control reaches the queue, then green with no append or publication. |
| `node --test --test-name-pattern='MCP proposal cap reserves room for human actions' web/test/agents.test.js` | Red when a third MCP proposal gets a slot, then green with the human proposal accepted. |
| `node --test core/test/scope.test.js core/test/agent-endpoint.test.js web/test/agent-tools.test.js web/test/agents.test.js web/test/actions.test.js web/test/server.test.js web/test/grants.test.js web/test/actions-record.test.js` | Targeted checks and prior regressions pass. |
| `node --test core/test/*.test.js web/test/*.test.js` | Lead verifies the full suites. |
| `graphify update .` | Lead refreshes the generated index after code changes. |

## Rollback

The lead can remove configured write-scope entries or change them to read before rolling back the web image, since the previous validator rejects write scope. Pending proposals expire on call end. The existing action record requires no migration.

## Deviations

- Step 2 also checks the selected repository path for Unicode format and control characters and line and paragraph separators before enqueueing an MCP proposal. The path appears in the approval panel and in descriptions for multi-repository calls.
- Step 2 now rejects Unicode control characters and line and paragraph separators as well as format characters in MCP arguments. The same check covers the derived effects text, which can contain a fetched card title.
- The action and field allowlist runs before the bounded view is created. This adds `core/src/actions/allowlist.js` to the changed files so both checks use the same allowlist. Snapshot membership is still checked after the read.
- MCP proposals carry a server-set origin with the authenticated key name. The approval panel uses it to distinguish agent keys from meeting display names, including names beginning with `MCP: `. This adds `web/public/app.js` and its regression suite `web/test/app.test.js` to the changed files.

## Evidence

- 1 red: `node --test --test-name-pattern='MCP write key scope is accepted' core/test/scope.test.js` → invalid-agents, 1 failed
- 1 red: `bash deploy/k8s/bootstrap-secrets.test.sh` → exit 2 with the synthetic write fixture
- 1: `node --test core/test/scope.test.js` → 49 passed
- 1: `bash deploy/k8s/bootstrap-secrets.test.sh` → bootstrap-secrets tests passed
- 2 red: `node --test --test-name-pattern='^MCP proposal' web/test/agents.test.js` → 5 failed with the tool absent. With basic submission implemented, browser approval and grant binding passed, while the held connection returned 200 and the format-control and third proposals were accepted (3 failed).
- 2: `node --test core/test/scope.test.js core/test/agent-endpoint.test.js web/test/agent-tools.test.js web/test/agents.test.js web/test/actions.test.js web/test/server.test.js web/test/grants.test.js web/test/actions-record.test.js` → 259 passed
- O1: core/test/scope.test.js
- O1: core/test/agent-endpoint.test.js
- O2: web/test/actions.test.js
- O2: web/test/agent-tools.test.js
- O3: web/test/agents.test.js
- O4: web/test/agents.test.js

## Review triage

- codex r1: 3 findings
- codex r1 F1 [blocker] A non-elevated MCP action may send after its call ends => fixed (step 2 writer pre-send check and held-connection test)
- codex r1 F2 [blocker] Unicode format controls can alter the browser approval text => fixed (step 2 format-control refusal and regression test)
- codex r1 F3 MCP submissions can occupy the entire pending queue => fixed (step 2 aggregate cap and human capacity test)

Lead triage of the diff reviews:

- codex diff r1: P2 Cc/Zl/Zp not refused; P2 card-derived approval text unchecked; P2 snapshot read before the allowlist => all fixed in 1d06fd2 (recorded in Deviations).
- agy diff r1 (plan mode): NOT READY. Moderate: MCP proposals were labelled as an unverified display name and a participant named `MCP: x` could imitate one => fixed in 1d06fd2 with a server-set origin. Low: snapshot read before validation => same fix as codex r1 F3.
- codex diff r2: P2 repository path unchecked => fixed in 5dbd8e1.
- codex diff r3: no P1 or P2.

Lead evidence, 2026-12-12:

- 1-2 red: with the changed sources from the approved-plan commit, the changed suites → 137 passed, 15 failed; with 9334e00 → 152 passed, 0 failed.
- Review fix 1 red: with 9334e00's sources → 5 failed; with 1d06fd2 → 63 passed.
- Review fix 2 red: with 1d06fd2's `web/actions.js` → 2 failed; with 5dbd8e1 → 25 passed.
- Full: `node --test web/test/*.test.js core/test/*.test.js` → 1147 passed, 0 failed, 1 skipped.
- Not checked: a live MCP client proposing through the deployed endpoint; the write key is not provisioned in production.
