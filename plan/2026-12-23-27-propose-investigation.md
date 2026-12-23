---
status: approved
issue: 27
spec: spec/2026-12-23-27-propose-investigation.md
coders:
  1: codex  # Named by the owner's wave-5 brief; heavy and long, with its own red-to-green check in one test file.
  2: codex  # Named by the owner's wave-5 brief; same coder as step 1 keeps its context of the manager entry it calls.
  3: codex  # Named by the owner's wave-5 brief; one implementer leaves agy free as the diff reviewer that did not implement.
tiers:
  1: "heavy — call binding, slot races and text checks on an agent-written request, with red manager tests"
  2: "heavy — per-key authorization and project allowlists on a new MCP tool, with red MCP integration tests"
  3: "heavy — what the approver sees decides consent; a spoofed proposer or request must not pass, with red page tests"
reviewers:
  - codex (plan)  # Check the plan against the action path it copies (#125) before coding.
  - agy (diff)  # Did not implement; checks discovery, page display, record and audit coverage in the diff.
files:
  - web/investigations.js
  - web/call.js
  - web/actions.js  # only to export the shared UNSAFE_DISPLAY rule
  - core/src/actions/allowlist.js
  - web/agent-tools.js
  - web/public/app.js
  - README.md
  - web/test/investigations.test.js
  - web/test/call.test.js  # the project-call test compares the whole investigation target
  - web/test/agent-tools.test.js
  - web/test/agents.test.js
  - web/test/app.test.js
  - core/test/actions.test.js  # only if the terms text gets its unit test there
  - plan/2026-12-23-27-propose-investigation.md
  - graphify-out/**  # generated index refresh after code changes
dependencies: []
---

# Plan: Let an MCP agent propose an investigation

Add `propose_investigation` to the existing MCP listener for `write` keys. It submits a free-text investigation request for one repository of the live call's project. The investigation manager, page queue, approval route, record and runner are the existing ones. No new switch, scope, route or dependency; deployment defaults stay off, and production has no write key.

Approved decisions carried from the spec:

- **Arguments:** `{ request: string, repository?: string }` only. No project selector, no `show_log` (always false), no identity, generation or hash fields.
- **Visibility:** listed and dispatched only when the call manager and an investigation manager with `requestAgent` are composed and the key's scope is exactly `write`.
- **Project:** the live call's project (`!slot.starting && call.running && call.project.id`), in both the key's list and the deployment allowlist, checked before any read. Idle, starting and each allowlist miss answer the same `action-unavailable`.
- **Liveness:** `generation`, the frozen binding's project and an `isLive()` predicate from the call, checked before reads, after every await, after the record write, and at approval.
- **Text:** 1 to 2000 characters, none of `[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]`, unchanged by `redactor.logSafe` and `redactor.toModel`; refused with 400 before any read or record line. The context's `repo` and `test_command` pass the same character rule.
- **Repository:** exact match on a binding repository's `path` or last path segment, exactly one match; optional only when the binding has one repository.
- **Capacity:** one pending slot as today; at most two agent proposals per call over all write keys; a valid spoken request replaces a pending agent proposal at the moment it claims the slot.
- **Provenance:** `proposed_by: "MCP: <key>"` in the payload, and a server-set `origin: { kind: "mcp", key_name }` on the entry, the record lines and the page event, not in the hashed payload.
- **Page:** for origin `mcp`, the terms (repository, commit, tests, limits) come from the server without the request; the request is printed as its own literal text; the proposer line is `Proposed by agent key <key_name>`.
- **Answer:** exactly `{ id, state: "pending" }`; errors `bad-request`, `action-refused`, `action-unavailable`, `source-error`; the existing metadata-only audit line.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A write key can discover and call `propose_investigation` with agents, calls and investigations enabled; a read key or a deployment with calls or investigations off cannot | Per-key MCP discovery and dispatch through the real listener, for both scopes and each missing manager | pre-merge |
| O2 A proposal is bound to the live call's project and one repository of its frozen binding | Identical refusals with zero source reads for idle, starting and each allowlist miss; selector refusal; repository matching; call replacement during each held await | pre-merge |
| O3 The proposal reaches the page queue and the record, only a signed-in approver approves it, and the page shows the agent key and the literal request apart from the server's terms | MCP-to-browser test with zero writer calls before approval and one approved run; page render tests | pre-merge |
| O4 Unsafe or redaction-changing text is refused before any read or record line, and each attempt has a metadata-only audit line | Manager tests with zero reads and zero record lines; exact audit lines with a synthetic marker absent | pre-merge |
| O5 A spoken request is never blocked by a pending agent proposal, and agents get at most two proposals per call | Manager tests for replacement, a failed spoken request, an approval race and the third proposal | pre-merge |

## Steps

1. **Add the agent entry to the investigation manager** in `web/investigations.js:83-101,125-134,288-334,417-436,460-480`, `web/call.js:1043`, `web/actions.js:11,614`, `core/src/actions/allowlist.js:110-115` `web/test/investigations.test.js` and `web/test/call.test.js:2196-2207` → verify by `node --test web/test/investigations.test.js web/test/call.test.js core/test/*.test.js`.
   Deps: none.
   Traps: Rule (CLAUDE.md): `graphify-out/graph.json` exists; run `graphify query "<question>"` before grepping or reading source. `call.running` is true while joining and stopping; only the call's `isLive(c)` says the call is live. The investigation target is `{ binding, view }` and is absent for a call without a project: then `requestAgent` answers 409. The hashed payload's field set is fixed by `INVESTIGATION_FIELDS`; `origin` must stay outside it. `expire`, `publicEntry`, `row` and `recover` are shared with spoken investigations: change them only to carry `origin`, plus an optional reason on `expire` that is written to the `expired` record line and page event. `web/test/call.test.js:2198` compares the whole investigation target with `{ binding, view }`: keep its binding and view assertions and add one that the target's `isLive` follows the call (true in the call, false once it is stopping). Do not change `investigationApprovalText`; spoken entries and the bot's speech use it. Never stage, commit or push.
   Skills: none.
   - Write the tests first, named `agent investigation proposal …`: `is recorded with its origin` (the success case; write it first so later refusals cannot pass because the entry is absent), `follows the live call`, `refuses unsafe or redaction-changing text`, `names one repository of the binding`, `yields to a spoken request`, `is capped per call`, `keeps its origin after a restart`. Run the red command in `## Tests` before any production edit. Then, with the basic success path written and each guard still missing, show each guard test red on its own.
   - `web/call.js:1043`: pass `isLive: () => isLive(c)` in the investigation target, as `:1029` does for actions.
   - `web/actions.js`: export `UNSAFE_DISPLAY`; use that one definition in `web/investigations.js`.
   - `core/src/actions/allowlist.js`: add and export `investigationTermsText(payload)`: the sentence of `investigationApprovalText` without the request (`Investigate in <repo> @ <sha7>. Read-only; <tests>; at most 30 minutes, 2 M tokens and 200 turns.`).
   - `requestAgent(name, project, callGeneration, { request, repository }, viewOf)`, in this order: investigations on, else 403; live (`generation === callGeneration`, `callTarget.binding.projectId === project`, `callTarget.isLive() === true`), else 409; text rule, else 400; repository rule, else 400; no slot in use, no pending proposal and fewer than two agent proposals this call, else 409; `view = viewOf(callTarget.binding)`, then `view.investigateAvailable()` (false gives 403) and `view.investigationContext(repository.id)` (an error or a wrong `repository_id` gives 503), with liveness rechecked after each await; the context's `repo` and non-null `test_command` pass the character rule, else 400; build the existing payload with `show_log: false` and `proposed_by: 'MCP: ' + name`; `revalidate`; then the promotion rule in the next bullet. Reuse `request`'s payload building rather than copying it.
   - The entry keeps `origin: Object.freeze({ kind: 'mcp', key_name: safe(name) })`, the liveness predicate, and `view: callTarget.view` for the approved run (the bounded agent view is for proposal reads only). `publicEntry`, `row` and `recover` carry `origin`. For origin `mcp`, `approval_text` (page event and `proposed` record line) is `investigationTermsText`.
   - Promotion rule (no reservation state; the entry is a local variable until it is pending). Synchronously after `revalidate`: answer 409 when a slot is in use, a proposal is pending, or the per-call agent counter is 2; otherwise increment the counter. Append the `proposed` row with `record.append(row(entry, 'proposed', { approval_text }))` directly, not through `write()`, which would call `show()` and publish (`web/investigations.js:142-146`). If the append rejects, answer 500 and write nothing more. When it resolves, promote synchronously only if all hold: `generation === callGeneration`, the call's `isLive()`, `now() < Date.parse(payload.expires_at)`, no pending proposal, no slot in use. Promotion is `pending = entry`, the expiry timer for the remaining time (not a fresh ten minutes), one `show()`, and 202. Otherwise answer 409 and append exactly one `expired` row with `record.append` only: never `note()` or `expire()` for an unpromoted entry, because both publish. Nothing is stored for `endCall`, `stop`, `reject` or a spoken request to detach: an unpromoted entry is in no page event, no history and not in `list()`, and `approve`, `reject` and `stop` cannot find it.
   - Promotion tests: while the append is held, `list().pending` is empty, no event or history item names the entry, and `approve` and `stop` with its id answer 409; a held append that rejects answers 500 with only the attempted `proposed` row and nothing published. Call A's append is held, the call is replaced and call B's agent proposes; A's append then resolves, and again rejects: A answers 409 or 500, B is pending and still has one proposal left. A valid spoken request during a held agent append takes the slot; on release the agent answers 409, its rows are `proposed` then `expired`, and no event or history item ever showed it. With the fake clock, an append released just before `expires_at` gives a pending entry that expires at `expires_at`; one released at `expires_at` answers 409.
   - The counter resets in `startCall` and `endCall`. It counts attempts that reached the record append and is never given back, so a failed or unpromoted attempt uses one of the two.
   - `request` (spoken): let a pending entry with origin `mcp` pass the first `pending` check (`:300`). At the claim point (`:321`), refuse as today when a slot is in use or a spoken proposal is pending; otherwise expire the pending agent proposal with reason `replaced by a spoken request`, then claim. Tests: a valid spoken request replaces it, the replaced entry's record line and page event carry the reason, and the replaced id cannot be approved; a spoken request that fails on repository or context leaves it pending; an approval that claimed the slot first wins.
   - `approve` (`:417-436`): an entry with a liveness predicate that returns false is expired and answers 409.
   - Liveness tests, generation unchanged: hold `investigateAvailable`, make `isLive()` false, release, and assert 409 and zero context reads; the same at `investigationContext` with zero record lines; the same at the record append with no approvable entry; and approval after `isLive()` turned false answers 409 with zero writer calls. Then replace the call (same project, new generation) during a held read and assert 409, no approvable entry and no writer call.
   - Cap test: two different key names each propose once and a signed-in approver rejects each, then a third proposal is refused with 409 while the slot is empty; after `startCall` with a new generation a proposal succeeds.

2. **Add the `propose_investigation` tool** in `web/agent-tools.js:14-17,53-77,93-102`, `web/test/agent-tools.test.js` and `web/test/agents.test.js:19-60,245-465` → verify by `node --test web/test/agent-tools.test.js web/test/agents.test.js core/test/agent-endpoint.test.js web/test/server.test.js`.
   Deps: 1.
   Traps: The graphify rule above. `web/server.js:833-840` already passes `investigations` to the tools; do not edit it. The endpoint lists and looks up tools per authenticated key (`core/src/agent-endpoint.js:72-98`); keep one visibility rule for listing and dispatch. The agents' read projection (`web/agent-tools.js:14`) must not gain `origin`, `proposed_by` or `hash`. The MCP listener ignores forwarded identity headers. Use synthetic keys only. Never stage, commit or push.
   Skills: none.
   - Write the tests first, named `MCP investigation proposal …`: `reaches browser approval` (first), `is hidden from read keys and disabled compositions`, `requires both project allowlists`, `rejects selectors and identity fields`, `audits metadata only`. Run the red command before production edits.
   - Visibility: `call && investigations?.requestAgent && agent.scope === 'write'`, for listing and for dispatch. A read key guessing the name gets the unknown-tool `bad-request` with zero reads.
   - Schema: `{ request: string, repository?: string }`, `required: ['request']`, `additionalProperties: false`. Refuse any other key (`project`, `show_log`, `email`, `generation`, `hash`, `origin`) and non-string values with `bad-request` before any manager call.
   - Project: as `propose_action` (`:97-99`); set the audit project only after both allowlists pass. Call `investigations.requestAgent(agent.name, id, call.generation, { request, repository }, binding => reads.viewOf(source, binding))`. Map 202 to `{ id, state: 'pending' }`, 400, 403 and 409 as for actions, everything else to `source-error`. Add the two-field result schema beside `propose_action` (`:17`).
   - `reaches browser approval`: real MCP client, real investigation manager and page routes, fake CFactory reads and a spy writer. Send `?project=<live project id>` on the list and on every decision request, as the action test does (`web/test/agents.test.js:237-239`); without it the allowlist fixture answers 403 before the intended check. Assert the entry in `GET /api/investigations?project=…` with its origin, with `approval_text` exactly equal to the server-only terms sentence (no request text in it) and `request` exactly the submitted string including its trailing periods, and the same two values on the `proposed` record line, and zero writer calls; bearer-only, non-approver and wrong-hash approvals refused; a signed-in approver's approval gives one card create and one investigate call; `approvals` and `record` show the investigation for the same key without `origin`, `proposed_by` or `hash`.
   - `audits metadata only`: exact `rfactory-agents: <key> propose_investigation <project-or-dash> <code>` lines for success, a refused request and a source error whose text carries a synthetic marker; the marker and the request text are in neither the response nor the audit output.

3. **Show an agent's proposal on the page and document the tool** in `web/public/app.js:1238-1250`, `web/test/app.test.js` and `README.md:247` → verify by `node --test web/test/app.test.js`.
   Deps: 1 (the `origin` and `approval_text` shape; the tests use fixtures).
   Traps: The graphify rule above. `el()` sets text content; keep it that way, no HTML from entry fields. The action panel's label at `web/public/app.js:506-507` is the wording to match. No real key, hostname or email address in the README. Never stage, commit or push.
   Skills: none.
   - Write the tests first, named `investigation panel …`: `shows an agent key origin apart from a spoken name` (an entry with origin `mcp` reads `Proposed by agent key build`; an entry without origin and `proposed_by: 'MCP: build'` keeps `(display name, not verified)`), and `keeps an agent request literal and apart from the terms` (a request holding markup, a trailing `. Read-only; no tests.` and trailing periods appears unchanged in its own element; the terms element is exactly the server's `approval_text`). Run the red command before production edits.
   - For origin `mcp`, in every state: first element is `approval_text` when proposed, else `Investigate in <repo> @ <sha7>`; then the proposer line `Proposed by agent key <key_name>`; then `Request from agent key <key_name>:` with the request as its own text element. The page test asserts this element order. Other entries render as today. Approve and Reject stay approver-only.
   - README, beside the `propose_action` paragraph: the tool, its two arguments, that it needs calls and investigations enabled and a write key, that a person approves on the page, that a spoken request replaces a pending agent proposal, and the limit of two per call.

## Post-merge

1. Lead: no deploy step belongs to this slice. It ships with the next web image, and nothing changes in production while no write key exists.
2. Owner-gated, unchanged from the earlier plans: provisioning a write key, and the live MCP check (`plan/2026-11-27-27-mcp-server.md` step 11). If the owner wants the writer to refuse sending after call end for all investigations (intent question 4), the lead opens a follow-up issue.

## Tests

A fresh worktree has no dependencies: run `(cd core && npm ci) && (cd web && npm ci)` first, and see `node --test web/test/investigations.test.js` pass on the unchanged code before collecting red evidence (without this the red command fails with `MODULE_NOT_FOUND`, which proves nothing).

Run each red command before that step's production edits and record the failure, then the passing result. For each guard, also show its test red with the basic proposal path working and only that guard missing.

| Command | Expected |
|---|---|
| `node --test --test-name-pattern='agent investigation proposal' web/test/investigations.test.js` | Red before step 1 (no `requestAgent`), then green. |
| `node --test --test-name-pattern='MCP investigation proposal' web/test/agents.test.js web/test/agent-tools.test.js` | Red before step 2 (tool absent), then green. |
| `node --test --test-name-pattern='investigation panel' web/test/app.test.js` | Red before step 3 (agent proposals shown as an unverified display name, request inside the terms), then green. |
| `node --test web/test/investigations.test.js web/test/agent-tools.test.js web/test/agents.test.js web/test/app.test.js web/test/actions.test.js web/test/server.test.js web/test/call.test.js core/test/*.test.js` | Targeted suites and earlier regressions pass. |
| `node --test core/test/*.test.js web/test/*.test.js` | Full suites pass; existing spoken-investigation tests are unedited. |
| `graphify update .` | The manager refreshes the generated index after code changes. |

## Rollback

Revert the PR and release the previous web image. Or, with no code change, set write keys back to `read`: the tool disappears. Pending proposals end with the call. Record lines written meanwhile carry an extra `origin` field that the old code ignores; no data is migrated.

## Open questions

Each is answered by its recommendation (owner pre-approval, 2026-12-23).

1. `show_log` for agents: no.
2. Naming the repository: an exact `repository` argument; no free-text matching.
3. The per-call limit of two agent proposals: keep it (Codex advised dropping it, agy keeping it).
4. A writer pre-send check after call end: not in this slice; a follow-up issue if the owner wants it for all investigations.

## Deviations

- Step 1 has two extra tests the lead asked for at approval, pinning behaviour that plan review r3 accepted: `agent investigation proposal may still become pending after a spoken proposal that claimed the slot was rejected`, and `agent investigation proposal lets a second agent use the second allowance while the first append is in flight` (with the variant where the first stays pending and the second gets a record-only `expired` row).
- Step 1 refuses a whitespace-only `request` before any read (agy diff r1 F1). The plan's text rule said 1 to 2000 characters; the validator already refused blank text, but only after the context reads.
- Red runs used a copy of the pre-step sources with the new test files, since nothing is committed between steps.

## Evidence

- 1 red: `node --test --test-name-pattern='agent investigation proposal' web/test/investigations.test.js` → 19 tests, 0 pass, 19 fail on the approved-plan commit's sources (no `requestAgent`)
- 1 red: `node --test --test-name-pattern=unsafe.or.redaction-changing web/test/investigations.test.js` → 0 pass, 1 fail with the blank-request case before the review fix
- 1: `node --test --test-name-pattern='agent investigation proposal' web/test/investigations.test.js` → 19 pass, 0 fail
- 1: `node --test core/test/*.test.js` → 657 pass, 0 fail
- 2 red: `node --test --test-name-pattern='MCP investigation proposal' web/test/agents.test.js web/test/agent-tools.test.js` → 8 tests, 0 pass, 8 fail with step 1 in place and the unchanged `web/agent-tools.js`
- 2: `node --test web/test/agent-tools.test.js web/test/agents.test.js core/test/agent-endpoint.test.js web/test/server.test.js` → 159 pass, 0 fail
- 3 red: `node --test --test-name-pattern='investigation panel' web/test/app.test.js` → 3 tests, 1 pass, 2 fail with the unchanged `web/public/app.js`
- 3: `node --test --test-name-pattern='investigation panel' web/test/app.test.js` → 3 pass, 0 fail
- O1: web/test/agents.test.js
- O2: web/test/agent-tools.test.js
- O3: web/test/app.test.js
- O4: web/test/investigations.test.js
- O5: web/test/investigations.test.js
- Full, before the review fix: `node --test core/test/*.test.js web/test/*.test.js` → 1435 tests, 1432 pass, 0 fail, 3 skipped
- Full, after the review fix (two runs): 1431 pass, 1 fail, 3 skipped. The failure is `version probe timeout leaves no child; next snapshot succeeds` in `core/test/github-web.test.js`, a file this change does not touch; alone it gives 9 pass, 0 fail, and it also failed on the unchanged sources under load.
- Coder reports (not rerun by the manager): each guard test red with the basic path working and only that guard missing (step 1: 42 runs; step 2: four guards).
- Who: codex implemented steps 1, 2 and 3; the manager applied the one-line review fix; agy reviewed the diff.
- Not checked: a live MCP client against a deployed endpoint, a real browser, and CFactory's runner confinement.

## Review triage

- codex-plan r1: 7 findings
- codex-plan r1 F1 [blocker] A proposal is approvable before its `proposed` record line is durable => fixed (step 1 promotion rule: `pending` set only after the append resolves; held and failed append tests)
- codex-plan r1 F2 [blocker] `web/test/call.test.js` is missing from `files:` and its target assertion breaks => fixed (`files:` and step 1 trap)
- codex-plan r1 F3 [blocker] The race tests pass without a liveness check because a new generation already expires the entry => fixed (step 1: same-generation `isLive()` tests at each await and at approval)
- codex-plan r1 F4 [blocker] The browser test omits the project selector and would get 403 first => fixed (step 2: `?project=` on list and decisions)
- codex-plan r1 F5 [blocker] The step 1 red command fails with `MODULE_NOT_FOUND` in a fresh worktree => fixed (`## Tests`: `npm ci` and a green baseline first)
- codex-plan r1 F6 The cap test cannot tell a shared cap from a per-key cap => fixed (step 1 cap test with two keys, an empty slot and a new call)
- codex-plan r1 F7 `expire` may only carry `origin`, yet the replacement needs a reason => fixed (step 1 trap: optional reason on `expire`)
- codex-plan r2: 5 findings
- codex-plan r2 F1 [blocker] An old call's reservation can block or disturb the next call => fixed (r3: the reservation is gone; step 1 promotion rule checks the generation, with the two-call test)
- codex-plan r2 F2 [blocker] Reusing `write()` publishes the proposal before the final ownership and liveness check => fixed (step 1 promotion rule: direct append, one `show()` at promotion; event, history and stop assertions)
- codex-plan r2 F3 [blocker] A slow append can return success for an already-expired proposal => fixed (step 1 promotion rule: `expires_at` rechecked, timer for the remaining time; fake-clock test)
- codex-plan r2 F4 [blocker] O3's tests pass while the server still embeds the request in its terms => fixed (step 2: exact terms and request on the real queue entry and record line)
- codex-plan r2 F5 The plan reverses the spec's display order => fixed (step 3: terms, proposer, request, with an order assertion)
- codex-plan r3: 3 findings
- codex-plan r3 F1 [blocker] Without a reservation, an agent proposal can still become pending after a spoken request claimed the slot and was then rejected or stopped => rejected: the plan now drops the rule that an agent must lose once a spoken request claimed; the slot is free again, the spoken request was not blocked (O5) and the proposal is within the limit of two
- codex-plan r3 F2 [blocker] Without a reservation, a second agent can use an allowance while the first append is in flight, and may be promoted if the first is rejected meanwhile => rejected: both stay within the limit of two per call and each promotion is a fresh check of an empty slot; the spec no longer says the first append owns the slot
- codex-plan r3 F3 [blocker] Detached failure and terminal publication were ambiguous; `note()` and `expire()` publish => fixed (step 1 promotion rule: a rejected append answers 500 with no further row, an unpromoted entry gets one record-only `expired` row and is never published)
- agy-diff r1: 1 finding
- agy-diff r1 F1 A whitespace-only `request` passes the pre-read text check and reaches the CFactory reads before the validator refuses it => fixed (web/investigations.js)
