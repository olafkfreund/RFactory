---
status: approved
issue: 157
intent: intent/2026-12-23-157-call-scoped-results.md
---

# Spec: An action's result stays with the call that asked for it

## Design

Facts on `origin/main` at `7dcce21`:

- `finish` (`web/actions.js:140-151`) appends the audit row, then `remember(item)` pushes it into the manager's one `history`, then emits `action-updated` tagged with `entry.generation`. `publishDenial` (`:133-138`) does the same with the append last and its error swallowed.
- `startCall` (`:740-748`) sets the new generation, removes the non-agreed rows from `history`, and then expires the old call's pending entries through `finish`. `endCall` (`:750-756`) sets the generation to `undefined` and keeps `history`.
- `web/call.js:88-96`: a project call drops an event of another generation; a call without a project strips the generation and delivers it, and `emit` stores it in `actionEvents` for replay (`:79`). `action-result` is spoken only when `callCount === event.action.generation` (`:94`).
- `web/notes.js:333-348` settles proposals of the running and ended note sets from `action-updated`, whatever its generation.
- `approve` (`web/actions.js:497-499`) answers 403 for an id whose expired `NEEDS_ELEVATION` row is in `history`.
- Agreed-card entries (`origin: 'approved_note'`) are enqueued with no generation (`:411`) and survive calls.

Decisions:

- **D1 Audit unchanged.** `record.append` runs for every row as today, with today's error handling in both functions.
- **D2 The list belongs to the last started call.** The manager keeps `historyGeneration`, set in `startCall` to the new generation and not reset in `endCall`. One helper inside `createActionManager` publishes a finished item: it calls `remember(item)` only when `item.origin === 'approved_note'` or the item's generation equals `historyGeneration`, and then always emits `action-updated` with the item's generation. `finish` and `publishDenial` both use it, so the check happens at the moment of insertion: in `finish` after the append has settled, so a replacement during the append is seen. `recover` keeps calling `remember` directly.
- **D3 Events unchanged in the manager.** The event is emitted for every row with the asking call's generation, for `web/notes.js`.
- **D4 The page of a call without a project.** That page keeps one event stream across calls and never clears its rows (`web/public/app.js:549-554,1547-1548`), so a page left open still holds the old call's row, and dropping the old call's event would leave that row "waiting" for good. So in the actions subscriber of `web/call.js` (`:91-96`), an `action-pending` or `action-updated` event of a call without a project whose `generation` is defined and differs from `callCount` is passed to the listeners (without the generation, as today) but is not stored in `actionEvents`. It is then not replayed to a page that loads later (`current()`, `:1093`) and not counted in the new call's meeting outcomes (`meetingOutcomes`, `:347-352`). `foreign` is not changed, so project calls keep dropping it, and shares, investigations and notes keep their behaviour. Events without a generation (recovery) and events of the last call after it ended are stored and delivered as today.
- **D5 What is visible.**

  | Case | Audit | List (`/api/actions`) | Page event | Speech |
  |---|---|---|---|---|
  | (a) waiting when the call is replaced | expired row | not in the new call's list | project call: not delivered. Without a project: delivered once to open pages, never replayed | none |
  | (b) waiting when the call ends | expired row | listed until the next call starts | as today | none |
  | (c) send in flight when the call ends | final row | listed until the next call starts | as today | none, as today |
  | (d) send in flight when the call is replaced | final row | not in the new call's list | as (a) | none, as today |
  | (e) agreed-card rows | as today | as today | never on the call stream, as today | none |

  In (c) and (d) the approver's HTTP reply carries the result as today, and the note proposal is settled as today. Through `web/call.js` a call can only start after the previous one ended (`:968`), so (a) is reached there only as "ended, then replaced": those rows are listed until the next call starts and removed by its `startCall`, as today. (d) is the case that happens: a send outlives its call and returns after the next call started.
- **D6 Elevation.** After a replacement, approving the old elevated id answers 409, because its row is not listed. After a plain end it answers 403 as today.
- **D7 Unchanged.** `confirmStop` and its generation checks, the budget (held on the entry), `detachCallEntries`, the record, the page script, `web/server.js`. No switch.

## Alternatives rejected

- **A guard `generation === entry.generation` in `finish`.** It would also hide the rows of a call that merely ended (the generation is then `undefined`), so the result of a send that outlived the call would vanish from the page.
- **Not emitting the event for a replaced call.** `web/notes.js` would leave the old set's proposal unsettled.
- **Changing `foreign` in `web/call.js`.** It also filters shares, investigations and notes, which this issue does not cover.
- **Dropping the old event for a call without a project.** A page left open would keep the old row "waiting" with dead buttons (found by the plan review).
- **Clearing the page's rows when a new call starts.** It would make an open page equal to a fresh load, but it is a change to the page script and its state handling that this issue does not need; see the intent's open question 3.
- **A history per call.** More state for the same visible result: only the last started call is ever shown.
- **A switch.** See the intent's open question 3.

## Risks

- A row that used to appear (wrongly) in the next call no longer appears; someone may have relied on seeing an "expired" row after rejoining. The audit record still has it.
- Known limit: without a project, a page that loads during the new call and before the old result arrives receives that one event live and shows the row until it reloads.
- `submit`'s elevation refusal calls `publishDenial` with the proposal's generation after awaits (`web/actions.js:280-288,306-309,351-354`); the helper covers it.
- An entry replaced while its proposal row is being appended (`:474-485`) is expired by `enqueue` afterwards; the helper covers it.
- #107 (open) changes `approve` and `reject` in the same file but not `finish`, `publishDenial`, `startCall` or `web/call.js`; no semantic conflict is expected.

## Verification

- O1: manager tests in `web/test/actions.test.js`: a result that arrives after `startCall`, pending entries expired by `startCall`, a replacement during the final append, and an elevation refusal after a replacement all leave `list().history` of the new call without the old id.
- O2: the same tests assert the audit row, the approval's reply and the emitted event with the old generation; `no event is emitted for an ended set` (`web/test/notes.test.js:378-396`) proves that such an event settles the ended set's proposal.
- O3: manager test that ends the call without starting another: the expired row and the late result are listed, and the elevated id answers 403; an elevated entry still waiting when the call is replaced directly answers 409.
- O4: call tests in `web/test/call.test.js`: without a project an action event of a replaced call is delivered once and is not in `current()`; events of the running call, without a generation, and after a plain end are delivered and replayed.
- O5: the existing agreed-card tests pass unchanged, among them `only the newest 100 approved-note results survive recovery and call rotation` (`web/test/actions.test.js:1615`).
