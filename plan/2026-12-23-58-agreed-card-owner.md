---
status: approved
issue: 58
spec: spec/2026-12-23-58-agreed-card-owner.md
coders:
  1: codex # Independent: no deps, passes its own check alone; the wave 5 brief hands coding to Codex or agy.
  2: codex # Heavy and long: approval binding of text to a remote write across five source files.
  3: codex # Same provider as step 2, whose response contract it renders; keeps agy free to review the diff.
  4: codex # Sequential after 2 and 3 in the same warm session.
tiers:
  1: "light — one optional boolean beside existing scope checks, with the existing scope suite"
  2: "heavy — binds page-approved text to a remote card write; approval integrity and redaction"
  3: "standard — page text beside one control and a preview regression, checked by the app suite"
  4: "standard — browser regression with a fake writer, the full suites and the graph refresh"
reviewers:
  - codex (plan) # Read-only review of this draft: approval binding, redaction and the sink's rules.
  - agy (diff) # Did not implement; reviews the diff in plan mode against this plan.
files:
  - plan/2026-12-23-58-agreed-card-owner.md
  - core/src/scope.js
  - core/test/scope.test.js
  - core/src/notes.js
  - core/test/notes.test.js
  - core/src/sinks/cfactory-write.js
  - core/test/cfactory-write.test.js
  - web/actions.js
  - web/notes.js
  - web/test/actions.test.js
  - web/test/notes.test.js
  - web/test/server.test.js
  - web/public/app.js
  - web/test/app.test.js
  - web/test/meeting-browser.test.js
  - graphify-out/** # Graph refresh after code changes.
dependencies: []
---

# Plan: Keep the owner and the source on a backlog card made from an approved action item

A backlog card proposed from an approved standup action item (#126) gets a server-built description: an `Owner: <owner>` line when the note has a non-blank owner, then `From the standup notes of <YYYY-MM-DD>.` (the set's UTC start date). The text comes only from the stored, redacted, page-approved note. It is off by default behind the scope flag `agreed_card_details_enabled`, which requires `agreed_items_enabled`; with the flag off everything is unchanged byte for byte. The page approval hash binds the exact description, eligibility uses the same builder and validator, and the write goes through the existing description path of #129 with its capability check and exact confirmation. No due date (decision 8 of 2026-11-27), no assignee (decision 6), no caller-supplied text, no new route, tool, credential or environment variable.

## Design

One function in the action manager builds and validates the agreed card's arguments. Eligibility, the page approval hash and staging all call it, so the approver sees, approves and writes the same bytes. The notes list carries the exact text for an eligible item so the page can show it, with the 90-day retention sentence, before the approver proposes. A capability refusal that sent nothing ends as `refused` for an approved-note card, so the item can be proposed again.

Suggestions asked for before writing (agent-mcp batch 46cb6f90, 2026-12-23):

- **Codex** recommended this slice without the `Due:` line (decision 8), the UTC start date, binding the exact built description in the hash, a scope-only flag, and showing the retention consequence beside the control before the click. It noted that a capability refusal ends as `failed` and blocks the item. Taken: all of it.
- **agy** recommended this slice with `Owner:` and `Due:`, a scope-only flag, omitting a blank owner, validating the date, a helper on the action manager as the single source for the flag, and either accepting the capability lockout or mapping it to `refused`. It noted the odd "check the card and any linked issue" wording when a new card's proposal expires. Taken: all but the `Due:` line, which stays an open question for the owner (recommended answer: no).

Open questions and the answers this plan uses:

1. Due date on the card: no; decision 8 stands.
2. Scope flag alone, no environment pair: yes.
3. A description when there is no owner: yes, the source line alone.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The exact description shows beside the control and in the Actions preview, and approving notes and proposing each send zero writes | Notes, route and page tests with the real managers and a fake writer; the Chromium project-page case | pre-merge |
| O2 The card carries exactly the approved text, an owner change after the preview voids the page approval, one separate approval writes at most once, and a no-write refusal can be proposed again | The two red tests of step 2 and the action and sink tests | pre-merge |
| O3 Off by default with hash, payload, eligibility, download and publication unchanged, and no control for an item the validator would refuse | Scope tests, the flag-off regressions against independently computed legacy values, and the two refused-owner fixtures | pre-merge |
| O4 The deployed CFactory accepts the description and one disposable card shows it | The lead's check on the deployed test project | post-merge |

## Steps

1. `core/src/scope.js:226-230`, `core/test/scope.test.js`: add the optional boolean `agreed_card_details_enabled` straight after the agreed-items checks. A non-boolean value throws `agreed-card-details-enabled`. `true` with `agreed_items_enabled !== true` throws the same error. No environment variable; do not touch `deploy/`. Test absent, `false`, `true` with the parent on, wrong type, and `true` with the parent off or absent. Verify by `cd core && node --test test/scope.test.js`.
   Deps: none.
   Traps: follow the error-name convention of the neighbouring checks. If a standalone scope composer copies agreed-items fields, it must not turn this flag on.
   Skills: none.

2. Bind the description end to end. Write the two red tests first and record their failing output against the unchanged sources:
   - `cd web && node --test --test-name-pattern='agreed card carries the approved owner' test/notes.test.js`: real notes and action managers, flag on, a set started on 2026-12-23 with one action item owned by `Ada`; approve the page, propose, and expect the pending action's `args.description` to equal `Owner: Ada\nFrom the standup notes of 2026-12-23.`, its effects text to say the description is on the card only, and zero writer calls. Today the payload has no description.
   - `cd web && node --test --test-name-pattern='owner spacing change voids the page approval' test/notes.test.js`: flag on; read the preview hash, change only the spacing inside the owner so the Markdown stays identical, approve with the old hash and expect 409 with the set still unapproved. Today the old hash is accepted.

   Then implement:
   - `core/src/notes.js:120-124`, `core/test/notes.test.js`: a pure exported builder `agreedCardDescription(note, startedAt)`. `Owner: <owner>` only when `note.owner` is a string that is not blank; then `From the standup notes of <date>.`, where the date is `startedAt.slice(0, 10)` and must match `^\d{4}-\d{2}-\d{2}$`, else return `null`. Join with one LF, no trailing newline, never the due date. Test owner, no owner, blank owner, a due value that stays out, a bad date, a call that crosses midnight UTC, and that the note is not changed.
   - `web/actions.js:258-285`: beside `agreedRepository()`, add one exported function that returns the validated agreed-card arguments for `(note, startedAt, repository)` or `null`: title `note.text`, status `backlog`, and `description` from the builder only when `scope.agreed_card_details_enabled === true` and agreed items are available. It runs the existing `validate`. Also expose whether details are on. `submitAgreedCard` takes `startedAt` in its options and uses this function in place of its inline `validate` call; everything after it (effects, freeze, payload, `enqueue`) stays. With the flag off the payload is identical to today's.
   - `web/notes.js:132-175,241-244`: `approvedSource` also requires those arguments to validate; for this check the function gets a one-element repository list holding the configured repository ID from `agreedRepository()`, while staging passes the repository object from the fresh binding as today. `approvalHash` binds `{id, text, description}` for every action item when details are on, where `description` is the pure builder's output (a string or `null`), never the validator's result, so a set that holds a refused item can still be approved. With details off it binds `{id, text}` exactly as today. With details on, an item whose description does not build or validate is never staged as a title-only card. `list()` adds `agreed_card_description` to a note only when it also gets `can_propose_agreed_card` and details are on. `propose` passes `startedAt: set.started_at` to `submitAgreedCard`. The route body stays `{ "what": "agreed_card" }`; a body with a description or date is still refused (`web/server.js:422`).
   - `core/src/sinks/cfactory-write.js:124`: add `reason: 'description-unsupported'` to the capability refusal, nothing else. `web/actions.js:478-534`, for an entry with `origin: 'approved_note'` only:
     - the sink's `failed` result with that reason (zero sends) finishes as `refused` with the sink's detail and a 409. The existing `outcome === 'refused'` branch at line 516 does not catch a `failed` result, so this needs its own branch. Every other caller keeps `failed`;
     - a `description_conflict` reply, which arrives after the send, finishes as `uncertain` instead of `refused` (line 530), so the note cannot be proposed again. Description updates from a call keep `refused`;
     - a description write that expires keeps the wording the title-only agreed card shows today, not `DESCRIPTION_CONFLICT`, on both paths: during dispatch (`proposal-expired`, lines 501-506) and before it (lines 521-525).
   - Tests in `web/test/notes.test.js`, `web/test/server.test.js`, `web/test/actions.test.js`, `core/test/cfactory-write.test.js`:
     - flag off, run twice (flag absent, and explicit `false`, both with agreed items on) under a fixed clock: the test computes the legacy expectations itself from the captured note IDs and timestamps, namely `hashPayload({ page, actions: [{ id, text }] })` for the writable-project approval hash and a literal staged payload with no `description` key, and compares them with the real results. It also compares `can_propose_agreed_card`, the frozen download bytes and the bytes sent to the publication fake (as the existing publication tests capture them) with the same run's values before any agreed-card proposal;
     - flag on, no owner: the description is the source line alone;
     - a refused owner, in two separate fixtures entered through note intake: one holding a synthetic secret registered with the real redactor (stored as `[redacted]`), and one of forty `A`s, which redaction leaves unchanged and the preview check refuses. For each: no control, no `agreed_card_description`, a direct POST returns 409, no pending action, zero journal rows added after the page-approval row, zero writer calls;
     - one set with an eligible item and a refused item, flag on: page approval succeeds, only the eligible item offers the control, its listed description equals the staged `args.description`, and the refused item is never staged as a title-only card;
     - a POST body with `description` or a date is refused over real HTTP;
     - after the separate approval: the fake client sees `listTools`, then the binding re-read, then exactly one `callTool` whose `description` is the approved text; a reply with `FCT-7`, `issue_ref: null` and the exact text is `done`; a different text or a non-null `issue_ref` is `uncertain` and the item cannot be proposed again;
     - `listTools` without a string `description`: zero `callTool`, HTTP 409 with the sink's detail, the item ends `refused`, and a second proposal for the same note is accepted;
     - a `description_conflict` error reply to the sent create: exactly one `callTool`, the item ends `uncertain`, and a second proposal for the same note is refused; the same reply to an in-call description update still ends `refused`;
     - binding drift, loss of access and expiry while `listTools` is held open: zero `callTool`; for expiry, during dispatch and before it, also assert the returned text is the title-only agreed card's expiry wording;
     - the serialized action journal and the Actions list hold the redacted, exact description and nothing from the unredacted fixture.

   Verify by `cd core && node --test test/notes.test.js test/cfactory-write.test.js test/actions.test.js` and `cd web && node --test test/notes.test.js test/server.test.js test/actions.test.js test/call.test.js`.
   Deps: 1 (the flag name; tests set the scope object directly).
   Traps: keep the claim before the first await in `propose`. Do not add an await between the synchronous dispatch check and `callTool`. Do not parse the Markdown; use the stored note. Keep in-call, Jira, Confluence and publication paths untouched, and keep the hunks inside the agreed-card code because other wave 5 teams may edit the same files. Use synthetic credentials only.
   Skills: none.

3. `web/public/app.js:649-655`, `web/test/app.test.js`: when a note row has the control and a string `agreed_card_description`, add under the button a plain-text block with that exact text and the sentence `Proposing keeps this text in the action record for 90 days.` Render with text nodes only. No other page change: the Actions preview already shows `Proposed description` and its retention line for any `args.description` (`web/public/app.js:489-501`). Tests: the block and sentence appear only with the field; literal markup in an owner renders as text; a pending approved-note action with a description renders the `Proposed description` block with the exact multi-line text; Propose still posts only `{ what: 'agreed_card' }`; a member and a flag-off fixture show neither. Verify by `cd web && node --test test/app.test.js`.
   Deps: none for the check (fixtures use the step 2 response shape); hand off after step 2.
   Traps: do not change the publication or Confluence renderers or the polling code.
   Skills: none.

4. `web/test/meeting-browser.test.js:55,185-end`: extend the existing agreed-card Chromium case, or add one beside it, with the flag on and an owner on the note: the row shows the description, proposing sends no write, the Actions preview shows the same text, and the single write after the Actions click carries it. Verify by `cd web && CHROMIUM_BIN="$(command -v chromium)" RFACTORY_REQUIRE_BROWSER=1 node --test test/meeting-browser.test.js` (must report zero skipped), then `cd core && node --test` and `cd web && node --test` with zero failures, then `graphify update .`.
   Deps: 2, 3.
   Traps: the browser case must not skip. No deployed service, cluster or credential is used.
   Skills: none.

## Post-merge

1. Lead, before turning the flag on: confirm on the deployed CFactory that `cfactory_create_card` lists a string-capable `description`, and that a backlog create replies with `issue_ref: null` and the exact description. Use a disposable probe card in the test project; it is separate from the card of step 3.
2. Lead, with the owner's OK for the deploy: release the web image through factory-gitops, add `agreed_card_details_enabled: true` to the production scope, and announce the deploy on the agent bus.
3. Lead: on the project page, approve a test note with an owner, check the text beside the control and in the Actions preview, approve once, and see one new backlog card with that description and one action ID in the action record with the rows `proposed`, `approved`, `executing` and the final result. Record the result for O4 on #58 with `Refs #58`.

## Tests

Run each step's command, then both full suites (`cd core && node --test`, `cd web && node --test`) with the Chromium variables of step 4. Expect zero failures and zero skipped browser cases. The red tests of step 2 must fail on the unchanged sources and pass after the change.

## Rollback

Remove `agreed_card_details_enabled` from the scope or set it to `false` and restart through the normal release; no environment variable changes. Agreed cards return to title only. Cards already written keep their description; there is no compensating write. Pending proposals live in memory and are not resumed.

## Deviations

- Steps 3 and 4 went to Codex in one run (a751e255), in order, not two runs. No code deviation in any step.
- The worktree has no `node_modules`, and `web` resolves `@rfactory/core` to the main checkout through `NODE_PATH`. The manager's checks therefore ran in a scratch copy of the working tree whose `web/node_modules/@rfactory/core` points at the copy's own `core`, with `playwright-core` and `graphql` linked from existing installs. The red runs used the same layout with the sources of f2f834c and the new test files.

## Evidence

Manager-run, 2026-12-23, on the uncommitted working tree over f2f834c. Coder runs: step 1 99c1964b, step 2 cb5bf9a0, steps 3 and 4 a751e255 (all Codex).

- 1: `cd core && node --test test/scope.test.js` → 59 passed, 0 failed, 0 skipped
- 2: `cd core && node --test test/notes.test.js test/cfactory-write.test.js test/actions.test.js` → 100 passed, 0 failed, 0 skipped
- 2: `cd web && node --test test/notes.test.js test/server.test.js test/actions.test.js test/call.test.js` → 428 passed, 0 failed, 0 skipped
- 2 red: `cd web && node --test --test-name-pattern='agreed card carries the approved owner' test/notes.test.js` → pass 0, fail 1 on the f2f834c sources (AssertionError: the staged description is undefined); pass 1 after the change
- 2 red: `cd web && node --test --test-name-pattern='owner spacing change voids the page approval' test/notes.test.js` → pass 0, fail 1 on the f2f834c sources (`200 !== 409`); pass 1 after the change
- 3: `cd web && node --test test/app.test.js` → 62 passed, 0 failed, 0 skipped
- 4: `cd web && CHROMIUM_BIN="$(command -v chromium)" RFACTORY_REQUIRE_BROWSER=1 node --test test/meeting-browser.test.js` → 2 passed, 0 failed, 0 skipped
- 4: `cd core && node --test` → 661 tests, 660 passed, 0 failed, 1 skipped (the existing owner-only tenant check)
- 4: `cd web && CHROMIUM_BIN="$(command -v chromium)" RFACTORY_REQUIRE_BROWSER=1 node --test` → 770 passed, 0 failed, 0 skipped
- 4: `graphify update .` → graph.json, graph.html and GRAPH_REPORT.md updated in graphify-out
- O1: `cd web && node --test test/notes.test.js test/server.test.js test/app.test.js test/meeting-browser.test.js` → 225 passed, 0 failed, 0 skipped: the listed, staged and previewed description match, with zero writes before the Actions approval (Chromium cases not skipped)
- O2: `cd web && node --test test/notes.test.js test/actions.test.js test/server.test.js` → 271 passed, 0 failed, 0 skipped: both red tests now pass; one write with the exact text, `uncertain` after a post-send conflict, re-proposal after the capability refusal
- O3: `cd core && node --test test/scope.test.js` → 59 passed; flag absent and `false` equal the independently computed legacy hash, payload, download and publication bytes (`web/test/notes.test.js`); both refused-owner fixtures pass (`web/test/server.test.js`)
- Not checked: O4 (the deployed CFactory's description capability and reply shape), which is post-merge. One earlier full core run in the scratch copy failed `version probe timeout leaves no child` once and passed on the rerun; the diff does not touch that code.

## Review triage

Plan review, Codex read-only, run 5a0f4200 (2026-12-23). Verdict NOT READY; it confirmed by an in-memory probe that both red tests of step 2 fail on today's code.

- codex-plan r1: 6 findings
- codex-plan r1 F1 [blocker] a post-send `description_conflict` ends as `refused`, so a sent create could be proposed again => fixed (plan/2026-12-23-58-agreed-card-owner.md step 2: `uncertain` for an approved-note create, with a test; spec write and confirmation rule)
- codex-plan r1 F2 [blocker] the page hash had no defined input for an item the validator refuses, and the repository form passed to the helper was unstated => fixed (plan/2026-12-23-58-agreed-card-owner.md step 2: hash uses the pure builder's output for every item; repository forms named; mixed-set test)
- codex-plan r1 F3 [blocker] both redaction fixtures reached eligibility as `[redacted]`, so the preview check was untested => fixed (plan/2026-12-23-58-agreed-card-owner.md step 2: forty-`A` owner fixture through intake, list and POST; zero added journal rows)
- codex-plan r1 F4 [blocker] the flag-off claim had no independent baseline and O3 dropped publication => fixed (plan/2026-12-23-58-agreed-card-owner.md step 2 and Done when: computed legacy hash and payload, flag absent and false, download and publication bytes)
- codex-plan r1 F5 post-merge asked for one journal entry, but one approval writes several rows => fixed (plan/2026-12-23-58-agreed-card-owner.md Post-merge 1 and 3)
- codex-plan r1 F6 the expiry wording edit missed the pre-dispatch branch at `web/actions.js:521-525` => fixed (plan/2026-12-23-58-agreed-card-owner.md step 2: both paths cited and their text asserted)

Not re-reviewed: the brief allows one plan review round, so Codex has not seen these fixes.

Diff review, agy read-only in plan mode, run 29c2aa35 (2026-12-23), given the plan, the working-tree diff against origin/main without `graphify-out`, and the reviewer contract. Verdict READY.

- agy-diff r1: 0 findings

It confirmed by reading: one builder feeds eligibility, the hash and staging; the three result-state changes apply only to approved-note cards; the flag-off paths are unchanged; every step 2 test exists; every changed file belongs to a step. It could not run tests (no shell) and did not see `graphify-out/**`.
