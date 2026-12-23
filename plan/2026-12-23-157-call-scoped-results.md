---
status: approved
issue: 157
spec: spec/2026-12-23-157-call-scoped-results.md
coders:
  1: codex # Heavy and small tricky logic: a result racing with a call replacement; the owner asked for Codex and agy teams, and Codex found the issue.
  2: codex # Same invariant at the page boundary; one coder per worktree, and agy stays free to review the diff.
tiers:
  1: "heavy — concurrency: a finished action races with the call being replaced; cross-call publication is the invariant"
  2: "heavy — concurrency: the same invariant where events reach the page of a call without a project"
reviewers:
  - codex (plan) # Checks the ownership rule and the visible-behaviour table before any code is written.
  - agy (diff) # Did not implement; it advised on the slice and reviews the diff against this plan.
files:
  - web/actions.js
  - web/call.js
  - web/test/actions.test.js
  - web/test/call.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - intent/2026-12-23-157-call-scoped-results.md
  - spec/2026-12-23-157-call-scoped-results.md
  - plan/2026-12-23-157-call-scoped-results.md
dependencies: []
---

# Plan: An action's result stays with the call that asked for it

The action manager's list of finished actions belongs to the last started call. A row of an older call is written to the audit record and emitted with its own generation, but it is not put in the list, and a call without a project no longer keeps it for replay or for its meeting outcomes. A call that only ended keeps its rows listed until the next call starts. Two source files change, `web/actions.js` and `web/call.js`, each with its test. There is no switch. This ships in one branch and one PR with #158 (`plan/2026-12-23-158-reject-durable.md`), which is built on top.

The spec's decisions, copied so this plan stands alone (line numbers are `origin/main` at `7dcce21`):

- **Facts.** `finish` (`web/actions.js:140-151`) appends the audit row, then `remember(item)` (`:126-131`) pushes it into the one `history`, then emits `action-updated` with `entry.generation`. `publishDenial` (`:133-138`) remembers and emits first and swallows the append error. `startCall` (`:740-748`) sets the generation, removes the non-agreed rows from `history`, then expires the old pending entries through `finish`, so their rows land in the new call's list every time. `endCall` (`:750-756`) sets the generation to `undefined` and keeps `history`. `web/call.js:88-96`: a project call drops an event of another generation; a call without a project strips the generation and delivers it, and `emit` (`:79`) stores it for replay. Speech is already tied to the asking call (`:94`). `web/notes.js:333-348` settles note proposals from `action-updated` of any generation. Agreed-card entries have no generation (`web/actions.js:411`).
- **D1 Audit unchanged.** `record.append` runs for every row as today, with today's error handling.
- **D2 The list belongs to the last started call.** `historyGeneration` is set in `startCall` and not reset in `endCall`. One helper publishes a finished item: `remember(item)` only when `item.origin === 'approved_note'` or the item's generation equals `historyGeneration`; then always `emit('action-updated', item, generation)`. `finish` and `publishDenial` both use it. In `finish` it runs after the append has settled. `recover` keeps calling `remember` directly.
- **D3 Events unchanged in the manager.** Every row is emitted with the asking call's generation.
- **D4 The page of a call without a project.** That page keeps one event stream across calls and never clears its rows (`web/public/app.js:549-554,1547-1548`); dropping the old call's event would leave an open page's old row "waiting" for good. So in the actions subscriber of `web/call.js:91-96`, an `action-pending` or `action-updated` event of a call without a project whose `generation` is defined and differs from `callCount` is passed to the listeners (without the generation, as today) but is not stored in `actionEvents`: it is not replayed by `current()` (`:1093`) and not counted by `meetingOutcomes` (`:347-352`). `foreign` is not changed: project calls keep dropping it. Events without a generation and events of the last call after it ended are stored and delivered as today.
- **D5 What is visible.**

  | Case | Audit | List (`/api/actions`) | Page event | Speech |
  |---|---|---|---|---|
  | (a) waiting when the call is replaced | expired row | not in the new call's list | project call: not delivered. Without a project: delivered once to open pages, never replayed | none |
  | (b) waiting when the call ends | expired row | listed until the next call starts | as today | none |
  | (c) send in flight when the call ends | final row | listed until the next call starts | as today | none, as today |
  | (d) send in flight when the call is replaced | final row | not in the new call's list | as (a) | none, as today |
  | (e) agreed-card rows | as today | as today | never on the call stream, as today | none |

  In (c) and (d) the approver's HTTP reply carries the result and the note proposal is settled, both as today. Through `web/call.js` a call can only start after the previous one ended (`:968`), so there (a) is reached only as "ended, then replaced", and (d) is the case that happens. Known limit: without a project, a page that loads during the new call and before the old result arrives receives that one event live and shows the row until it reloads. Clearing an open page's rows when a new call starts is not part of this slice (the intent's open question 3).
- **D6 Elevation.** After a replacement, approving the old elevated id answers 409 (`web/actions.js:497-500`), because its row is not listed. After a plain end it answers 403 as today.
- **D7 Unchanged.** `confirmStop`, the budget, `detachCallEntries`, the record, the page script, `web/server.js`, shares, investigations, notes. No switch.

What the two advisers suggested on 2026-12-23, and what was taken:

- **Codex (plan review, round 1):** dropping the old event without a project would leave an open page's old row "waiting", because that page never clears its rows. Taken: D4 now delivers the event once and only keeps it out of the replay and the meeting outcomes.
- **Codex:** agreed with D1 to D4 as first drafted. Keep the generation that owns the list apart from the active one; check ownership at the moment of insertion, because a check before `await record.append` misses a replacement during the append; apply the same rule to `publishDenial`; keep emitting the original generation; scope the page guard to actions and keep untagged recovery events; replaced elevated ids answer 409, an ended call's still 403. Tests: expiry visible after an end and gone after a replacement (with the 403 and 409), a late send settles the proposal and the reply, a replacement during the final append, agreed rows survive, and the unbound page drop with positive controls. Taken: all of it.
- **agy:** agreed with D1 to D4. Put the unbound check only in `actions.subscribe`, not in `foreign`; one helper for `finish` and `publishDenial`, `recover` unchanged; the helper also closes `submit`'s elevation refusal after a replacement (`web/actions.js:280-288`) and an entry replaced while its proposal row is appended (`:474-485`); `confirmStop`, the budget and notes are already safe. Tests: the two candidates, a late result after a plain end stays listed, an elevated refusal after a replacement, and both call tests. Taken: all of it.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A new call starts with an empty list of call actions. Actions of the previous call that were waiting, and results of the previous call that arrive later, never appear in the new call's list. | Manager tests `a result that arrives after the call was replaced is recorded but stays out of the new call's history`, `pending actions expired by a replacing call stay out of its history`, `a replacement during the final append cannot repopulate history` and `an elevated refusal after a replacement stays out of the new call's history`. | pre-merge |
| O2 Such a row is still written to the audit record, the person who approved still gets the result in the reply to their approval, and a note proposal of the old call is still settled. | The first O1 test asserts the audit row, the reply's status and item, and one `action-updated` event with the old generation. `no event is emitted for an ended set` (`web/test/notes.test.js:378-396`) passes unchanged: it proves that such an event settles the ended set's proposal. | pre-merge |
| O3 When a call only ends and no new call has started, nothing changes: its expired actions and late results stay listed until the next call starts, and an elevated action that expired for lack of a grant still answers "Needs elevation". | Manager test `an ended call keeps its expired and late rows until the next call starts`, with the 403 after the end and the 409 after a direct replacement. | pre-merge |
| O4 In a deployment without projects, an action event of a replaced call is not replayed to a page that loads during the new call, and it does not enter the new call's meeting outcomes. A page that stayed open since the old call still sees its own old row settle, so no row is left showing "waiting". Events of the running call, recovery events and events after a plain call end arrive and replay as today. | Call tests `without a project an action event from a replaced call is delivered once and never replayed` and `without a project an action event after a call ends is still delivered and replayed`. | pre-merge |
| O5 Agreed-card actions, which belong to no call, are listed as today. | The existing agreed-card tests, among them `only the newest 100 approved-note results survive recovery and call rotation`, pass unchanged. | pre-merge |

## Steps

1. The list rule in the action manager. Write the red test first, in `web/test/actions.test.js`: `a result that arrives after the call was replaced is recorded but stays out of the new call's history`. It uses `setup` (`:12-30`) with a writer whose `apply` resolves a `sent` deferred and returns a `response` deferred's promise (as the stop test at `:1042-1053` does), `recover()`, `startCall(1)`, one `proposal(f)`, `approve` not awaited, `await sent.promise`, `await f.manager.startCall(2)`, then resolves `{ outcome: 'done', detail: '', card: f.card }` and awaits the approval. It expects: the reply has status 200 and `action.id` of the proposal; `f.entries.at(-1)` has that id and state `done`; `f.manager.list().history` has no item with that id; exactly one `action-updated` event for that id in state `done`, with `generation === 1`. Record the red result of `cd web && node --test --test-name-pattern='a result that arrives after the call was replaced' test/actions.test.js` before any production edit (today the row is in the new call's history).
   - `web/actions.js:99-105` (manager state): add `historyGeneration`.
   - `web/actions.js:126-138`: add the D2 helper next to `remember`; `publishDenial` calls it in place of its `remember` and `emit`, and keeps its append and its swallowed error.
   - `web/actions.js:147-149` (`finish`): keep `await record.append(item)` first, then call the helper with `entry.generation` in place of `remember` and `emit`.
   - `web/actions.js:740-748` (`startCall`): set `historyGeneration = nextGeneration` where `generation` is set. `endCall` is not changed.
   - Add the other manager tests named under Done when:
     - `pending actions expired by a replacing call stay out of its history`: two proposals in call 1, `await startCall(2)`; both ids have an `expired` audit row and an `action-updated` event with generation 1; `list().history` and `list().pending` are empty.
     - `a replacement during the final append cannot repopulate history`: `options.append` holds the `done` row on a deferred; `startCall(2)` runs while it waits; after release the id is not in `list().history`.
     - `an elevated refusal after a replacement stays out of the new call's history`: with `elevated: true` and a `grants` fake as the grant tests use (`:1137-1180`), a `code_card` request whose `getCard` is held on a deferred, `startCall(2)` while it waits, and the grant then missing; the refused row is in the audit record and not in `list().history`.
     - `an ended call keeps its expired and late rows until the next call starts`: one waiting proposal and one send in flight; `await endCall()`, release the send; both rows are in `list().history`. With `elevated: true` a second case: the entry expired by `endCall` answers 403 on approve (as today). And a third: an elevated entry still waiting when `startCall(2)` replaces the call directly answers 409 on approve (D6; today 403).
   → verify by `cd web && node --test test/actions.test.js`: every test passes (149 pass today, plus the five new ones).
   Deps: none
   Traps: run `graphify query "<question>"` before any grep or source read. Do not change `emit`, `remember`, `recover`, `confirmStop`, `endCall` or `detachCallEntries`. Do not add a guard on `generation === entry.generation`: after a plain end the generation is `undefined` and the rows must stay listed. Tests need `npm ci` in `core/` and `web/` of this worktree (already done); do not set `NODE_PATH`. No commit, no staging.
   Skills: none

2. The page of a call without a project. Write the red test first, in `web/test/call.test.js`: `without a project an action event from a replaced call is delivered once and never replayed`. Model it on `a project call drops a manager event from another call` (`:2269-2298`) without a binding: `fakeManager()` for actions, `f.manager.start('link')`, `endCall(f)`, `f.manager.start('link')`, then fire `action-updated` with `action: { id: 'old', state: 'done' }` and `generation: 1`. It expects: exactly one new entry in `f.events`, with `action.id === 'old'` and no `generation` key; `JSON.stringify(f.manager.current())` does not contain `old`. Then fire `action-updated` with `{ id: 'new', state: 'done' }` and `generation: 2`, and one with `{ id: 'recovered', state: 'uncertain' }` and no generation: both are delivered without a `generation` key and both are in `current()`. Record the red result of `cd web && node --test --test-name-pattern='without a project an action event from a replaced call' test/call.test.js` before the production edit (today `old` is in `current()`).
   - `web/call.js:91-96` (the actions subscriber): when the call has no project (`!bound`) and `event.generation !== undefined && event.generation !== callCount`, pass `outgoing(event)` to the listeners without going through `emit`'s `actionEvents.set` (`:79`). Leave `foreign`, `outgoing` and the `action-result` branch as they are.
   - Add `without a project an action event after a call ends is still delivered and replayed`: start, `endCall(f)`, fire `action-updated` with generation 1; it is in `f.events` and in `current()`.
   → verify by `cd web && node --test test/call.test.js`: every test passes, among them `without a project the managers' events reach the page without the generation tag` (`:2514`) and `a project call drops a manager event from another call` (`:2269`) unchanged.
   Deps: none (independent of step 1; run it after step 1 in the same worktree)
   Traps: as step 1. Change only the actions subscriber: shares, investigations and notes subscribers stay as they are. Set `RF_TEST_CHROME=$(readlink -f $(command -v chromium))` if a browser test runs.
   Skills: none

## Post-merge

1. The lead bumps `factory-gitops` when the owner wants this on the deployment (merges only push images). No live check is needed: every outcome is proven before the merge.

## Tests

- `cd web && node --test test/actions.test.js` → all pass.
- `cd web && node --test test/call.test.js` → all pass.
- `cd web && npm test` and `cd core && npm test` → all pass, except the known timing-flaky timeout tests in `core/test/github-web.test.js`.

## Rollback

Revert the PR's commits for this plan. No data, record format or configuration changes.

## Deviations

None yet.

## Evidence

- 1: `cd web && node --test test/actions.test.js` → 154 tests, 154 pass, 0 fail (after step 1; 159 pass after #158)
- 1 red: `cd web && node --test --test-name-pattern='a result that arrives after the call was replaced' test/actions.test.js` → 1 test, 0 pass, 1 fail on the pre-step `web/actions.js` (AssertionError: the old id was in the new call's history)
- 2: `cd web && node --test test/call.test.js` → 171 tests, 171 pass, 0 fail
- 2 red: `cd web && node --test --test-name-pattern='without a project an action event from a replaced call' test/call.test.js` → 1 test, 0 pass, 1 fail on the pre-step `web/call.js` (AssertionError: `current()` held `{"id":"old","state":"done"}`)
- O1: `cd web && node --test --test-name-pattern='replaced is recorded|expired by a replacing call|final append cannot repopulate|elevated refusal after a replacement' test/actions.test.js` → pass 4, fail 0
- O2: `cd web && node --test --test-name-pattern='no event is emitted for an ended set' test/notes.test.js` → pass 1, fail 0 (the audit row, reply and old-generation event are asserted in the first O1 test)
- O3: `cd web && node --test --test-name-pattern='an ended call keeps its expired and late rows' test/actions.test.js` → pass 1, fail 0
- O4: `cd web && node --test --test-name-pattern='without a project an action event' test/call.test.js` → pass 2, fail 0
- O5: `cd web && node --test --test-name-pattern='only the newest 100 approved-note results' test/actions.test.js` → pass 1, fail 0
- O1: `cd web && RF_TEST_CHROME=$(readlink -f $(command -v chromium)) npm test` → 909 tests, 909 pass, 0 fail; `cd core && npm test` → 723 tests, 722 pass, 0 fail, 1 skipped (both with #158 applied)

## Review triage

- agy-diff r1: 2 findings
- agy-diff r1 F1 The diff removes the "In-call answer providers: Gemini" section of `docs/operator-guide.md`, outside the plan's files => rejected: the branch does not touch that file; `origin/main` moved to `b39ec2e` (PR #163, docs only) after the branch point `7dcce21`, and the review diff was taken against the newer main. `git diff --stat HEAD` shows only the four planned source files and `graphify-out/`.
- agy-diff r1 F2 `## Evidence` was empty and the reviewer could run nothing => fixed (plan/2026-12-23-157-call-scoped-results.md)

- codex-plan r1: 2 findings
- codex-plan r1 F1 [blocker] Without a project an already-open page keeps the previous call's rows, so dropping the old call's event leaves its row waiting for the whole next call (`web/public/app.js:549,1547`) => fixed (plan/2026-12-23-157-call-scoped-results.md)
- codex-plan r1 F2 O2's fixture creates no note, so the emitted event proves only the producer half => fixed (plan/2026-12-23-157-call-scoped-results.md)
