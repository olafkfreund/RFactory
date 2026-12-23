---
status: approved
issue: 154
intent: intent/2026-12-23-154-stop-confirmation.md
---

# Spec: Say "stopped" once a stop that was only accepted is confirmed

## Design

All of it lives in the action manager, `web/actions.js`. No other production file changes.

Facts it rests on:

- CFactory (`main` at `3058fb2`, `apps/backend/cfactory/card_intake.py`): a `stopping` run becomes `stopped` only when the upstream really ends (`_settle`, `:1209-1214`) or through `_confirm_stop` (`:1169-1180`). A PFactory plan cannot be interrupted, so it stays `stopping` until the plan ends. A TFactory stop answered with 404 can stay `stopping` for good. The run's `revision` rises on each change. After `stopped`, a start request makes a new attempt with a new `run_id`.
- The record keeps the last row per action id (`web/actions-record.js:70-81`), and only an `executing` row is recovered after a restart (`:94`). The page keys actions by id (`web/public/app.js:549-554`).
- `action-result` is spoken only in the call whose generation asked, and not while it is stopping (`web/call.js:91-96`). In a deployment without projects, `action-updated` is not filtered by generation (`web/call.js:88-90`), so the manager must not emit one for an old call.

Decisions:

- **D1 Start.** In `approve`, after a stop's `finish` returned state `stop accepted` (`web/actions.js:583-587`) and only when the manager's `generation` still equals `entry.generation`, start one confirmation for that entry. Every accepted reason, and no reason, is treated alike. No other outcome starts one.
- **D2 Schedule.** Constants `STOP_CONFIRM_INTERVAL = 10000` and `STOP_CONFIRM_READS = 12`. One timer at a time with `(clock.setTimeout || setTimeout)` and `unref?.()`, as at `web/actions.js:426-427`; never `setInterval`. A timer fires, one `entry.view.getCard(card_key)` runs, and only after it settles is the next timer set. After the twelfth read the confirmation ends. The deadline is `accepted_at + (STOP_CONFIRM_READS + 1) * STOP_CONFIRM_INTERVAL`: before a timer is set, before a read starts and after a read settles, a `now()` past the deadline ends the confirmation, so a late timer starts no read and a late result is discarded.
- **D3 What a read means.**
  - The read threw, or returned `{ error }`: try again at the next tick.
  - Otherwise the read shows the same attempt only when all of these hold: `found.inRepository === true`; `found.card.card_key` is the proposal's card key; the repository (`found.repositoryId`, or `scope.source.repository_id` only when the view returned no `repositoryId`, as `stopIdentity` does at `web/actions.js:41`) equals `payload.stop.repository_id`; `run = found.card.stage_runs[stage]` is an object; `run.repository_id` equals `payload.stop.repository_id`; `run.service` is the stage's service; `run.run_id === payload.stop.run_id`. `revision` is not compared, because it rises when the status changes.
  - Same attempt with status `stopped`: confirm (D4). Same attempt with status `stopping`: try again at the next tick. Anything else (another run, a missing run, another status, another card, out of the repository): end, say nothing.
  - `stopIdentity` is not reused for this: it accepts only `queued` and `dispatched`.
  - The run's `history` is not read. Once a new attempt replaced the stopped one, "Later stages are held" would be false.
- **D4 Confirm, once.** In this order, with `generation === entry.generation` checked before the append and again after it:
  1. Append one record row: the accepted item with `state: 'stopped'`, `detail` set to the existing fixed sentence "`<key>`'s `<stage>` was stopped. Later stages are held." (from `stopResult(entry.payload, { outcome: 'stopped' })`), and without the accepted `reason`.
  2. Replace the item with the same id in `history` in place; do not call `remember`, which would add a second row.
  3. Emit `action-updated` with the new item, then `action-result` with `{ generation: entry.generation, text: detail }`, both with `entry.generation`.
  If the append throws, end without changing the history and without emitting. If the generation changed during the append, end without changing the history and without emitting; the record row stays `stopped`, which is true.
- **D5 End with the call.** The manager keeps the running confirmations in a `Set`. `startCall` and `endCall` (`web/actions.js:679-693`) cancel all of them: the timer is cleared with `(clock.clearTimeout || clearTimeout)` and the confirmation is marked ended, so a read in flight does nothing when it settles. Each confirmation also checks `generation === entry.generation` before it sets a timer and after each read.
- **D6 Unchanged.** The accepted sentence, the page, the sink, hearing, the scope file, the MCP path (`submitAgent`), restart recovery and the lifetime of a proposal. A `stop accepted` row is a truthful final state, so a restart or a timeout leaves it.
- **D7 Switch.** A stop can be proposed only with `stage_stop_enabled: true` (#28), so the confirmation is unreachable without it. No new switch.

## Alternatives rejected

- **Routine single-file plan, tier standard** (agy): the rule grades risk before size and names concurrency; Codex graded it heavy. See the intent's open question 1.
- **Speak at the timeout** ("still not confirmed"): repeats what was said. Both advisers asked for silence.
- **Keep checking after the call to update the record**: the late update would need filtering out of the next call's history and of the page of a deployment without projects (agy's risk B). Both advisers asked to end with the call.
- **Read the run's `history` for a replaced attempt** : "Later stages are held" could then be false (both advisers).
- **Only check stops the upstream can confirm soon** (skip `upstream_stop_unsupported`): a short plan can end within two minutes, and one rule is simpler (both advisers).
- **Compare the whole `payload.stop` identity** with `stopIdentity`: the status and the revision change by design when a stop lands (agy).
- **Recover a confirmation after a restart**: the call generation is gone after a restart, so nothing could be spoken; the row is already final (Codex).
- **Guard `finish` against a call change during its own record write** (Codex, as adviser and again as plan review F1): `finish` serves every action and publishes into the current history on `origin/main` too (`web/actions.js:134-136`); a guard there also changes how expired rows of an ended call are shown. Out of this slice: the confirmation checks the generation itself before it starts, and the lead files the `finish` gap as its own issue.
- **Let MCP agents propose a stop**: both advisers said no. See the intent's open question 4.

## Risks

- Saying "stopped" for the wrong run. Guard: D3's identity and the tests for each differing field.
- Saying it twice or overlapping reads. Guard: one timer at a time, the confirmation ends before it publishes, tests count events.
- A leak into another call. Guard: D5 and the generation checks around both awaits; tests end and replace the call during the timer wait, the read and the append.
- A timer left alive. Guard: `unref`, cancellation on both call paths, the read bound; tests assert no timer remains.
- Twelve extra `cfactory_get_card` reads per accepted stop, each with a repository list read (`core/src/sources/cfactory.js:253-255`). Bounded and only after an approved stop.
- A PFactory plan that runs longer than two minutes, or a TFactory stop that never settles, is not confirmed by voice. The earlier sentence pointed to the board.
- "`<key>`'s planning was stopped" is said when a plan that could not be interrupted has ended by itself. That is what the board shows (`stopped`, later stages held).

## Verification

- O1: manager test `accepted stop is confirmed once when the same run reads stopped` (the red test) in `web/test/actions.test.js`: one `stopping` read, then `stopped` at a higher revision; one appended `stopped` row without the reason, one history item with that id, one `action-updated` and one `action-result` with the fixed sentence, one writer call, no timer left. For a project view and the legacy view.
- O2: manager tests: another `run_id`, a missing run, another card key, another repository (view and run), another service, status `done`, and `inRepository: false` each end silently; a thrown read and an `{ error }` read are retried; twelve `stopping` reads end silently with no timer left and the row still `stop accepted`; a result after the deadline is discarded and a timer fired after it starts no read; a failing append emits nothing.
- O3: manager tests: `endCall` and `startCall` during the timer wait, during a read in flight and during the append leave no timer, no new event and no item in the new call's history; a stop that finishes as accepted after the call ended starts no confirmation.
- O4: manager tests: `stopped`, `refused`, `failed`, `uncertain` and `expired` stops start no timer; the existing switch-off, model-path and agent tests of #28 pass unchanged (`web/test/actions.test.js`, `web/test/agents.test.js`).
- O5: the lead's test call on the deployment, with one stage throughout and both sentences heard; an immediate "was stopped" does not prove it.
