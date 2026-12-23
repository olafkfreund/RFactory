---
status: approved
issue: 154
spec: spec/2026-12-23-154-stop-confirmation.md
coders:
  1: codex # Heavy: timers, reads and a record write racing with the end of a call; the owner asked for Codex and agy teams, and Codex wrote the #28 stop code this builds on.
tiers:
  1: "heavy — concurrency: a timed poll and a record write that race with the call ending or being replaced"
reviewers:
  - codex (plan) # Checks the identity rule, the generation guards and the cancellation before any code is written.
  - agy (diff) # Did not implement; it advised on the slice and reviews the diff against this plan.
files:
  - web/actions.js
  - web/test/actions.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - intent/2026-12-23-154-stop-confirmation.md
  - spec/2026-12-23-154-stop-confirmation.md
  - plan/2026-12-23-154-stop-confirmation.md
dependencies: []
---

# Plan: Say "stopped" once a stop that was only accepted is confirmed

After an approved stop that CFactory only accepted, the action manager re-reads the card every 10 seconds, at most 12 times. When the same attempt reads `stopped`, it records that, updates the action on the page and says "`<key>`'s `<stage>` was stopped. Later stages are held." once. Otherwise it stays silent. The checking ends with the call. Only `web/actions.js` and its test change, and all of it is reachable only with `stage_stop_enabled: true`.

The spec's decisions, copied so this plan stands alone:

- **Facts.** CFactory (`main` at `3058fb2`, `apps/backend/cfactory/card_intake.py:1169-1180,1209-1214`): a `stopping` run becomes `stopped` only when the upstream really ends or the stop is confirmed; the run's `revision` rises on each change; after `stopped` a start makes a new attempt with a new `run_id`. The record keeps the last row per id and recovers only `executing` rows (`web/actions-record.js:70-81,94`). The page keys actions by id (`web/public/app.js:549-554`). `action-result` is spoken only in the call whose generation asked (`web/call.js:91-96`); in a deployment without projects `action-updated` is not filtered by generation (`web/call.js:88-90`).
- **D1 Start.** In `approve`, after a stop's `finish` returned state `stop accepted` and only when the manager's `generation` still equals `entry.generation`, start one confirmation for that entry. Every accepted reason, and no reason, alike. No other outcome starts one.
- **D2 Schedule.** `STOP_CONFIRM_INTERVAL = 10000`, `STOP_CONFIRM_READS = 12`. One timer at a time with `(clock.setTimeout || setTimeout)` and `unref?.()`; never `setInterval`. A timer fires, one `entry.view.getCard(card_key)` runs, and only after it settles is the next timer set. After the twelfth read the confirmation ends. The deadline is `accepted_at + (STOP_CONFIRM_READS + 1) * STOP_CONFIRM_INTERVAL`: before a timer is set, before a read starts and after a read settles, a `now()` past the deadline ends the confirmation, so a late timer starts no read and a late result is discarded.
- **D3 What a read means.** Threw, or returned `{ error }`: try again at the next tick. Otherwise it shows the same attempt only when `found.inRepository === true`; `found.card.card_key` is the proposal's key; the repository (`found.repositoryId`, or `scope.source.repository_id` only when the view returned no `repositoryId`) equals `payload.stop.repository_id`; `run = found.card.stage_runs[stage]` is an object; `run.repository_id` equals `payload.stop.repository_id`; `run.service` is the stage's service; `run.run_id === payload.stop.run_id`. `revision` is not compared. Same attempt and `stopped`: confirm. Same attempt and `stopping`: next tick. Anything else: end silently. `stopIdentity` is not reused (it accepts only `queued` and `dispatched`). The run's `history` is not read.
- **D4 Confirm, once.** Check `generation === entry.generation`; append one record row (the accepted item with `state: 'stopped'`, the fixed `detail`, no `reason`); check the generation again; replace the item with the same id in `history` in place (not `remember`); emit `action-updated` with the item, then `action-result` with `{ generation: entry.generation, text: detail }`, both with `entry.generation`. A throwing append, or a generation that changed during it, ends the confirmation with no history change and no event.
- **D5 End with the call.** Running confirmations are kept in a `Set`. `startCall` and `endCall` cancel all of them: timer cleared with `(clock.clearTimeout || clearTimeout)`, confirmation marked ended so a read in flight does nothing when it settles. Each confirmation also checks the generation before it sets a timer and after each read.
- **D6 Unchanged.** The accepted sentence, the page, the sink, hearing, the scope file, `submitAgent` (MCP agents stay refused), restart recovery, `finish`. A timeout or a restart leaves the `stop accepted` row. Known and not changed here: `finish` publishes any action's result into the current history after its record write, also when the call was replaced during the send (`web/actions.js:134-136`, the same on `origin/main` for every action); see Post-merge 4.
- **D7 Switch.** No new switch: a stop can only be proposed with `stage_stop_enabled: true`.

What the two advisers suggested on 2026-12-23, and what was taken:

- **Codex:** keep the two-file slice; add a wall-clock deadline and one read in flight; every accepted reason; silent on timeout, call end and a changed attempt; skip the run history; require the full identity but let the revision advance; retry thrown reads and `{ error }` replies; cancel on both call paths and check the generation before scheduling, after the read and after the append; replace the item by id and drop the old reason; grade it heavy; keep MCP refused. Taken: all of it. Not taken: the same guard inside `finish` for the first "accepted" row, because `finish` serves every action and behaves so on `origin/main`.
- **agy:** the candidate is the right slice; 10 s × 12 with sequential timers for all reasons; no history read; match card key, repository, service and run id, not `stopIdentity` and not the revision; cancel in `startCall` and `endCall`; start no poll when the call already ended; a late `action-updated` would reach the page of a deployment without projects; catch append errors; grade it standard; keep MCP refused. Taken: all of it except the tier (heavy, see the intent's open question 1) and treating an out-of-repository read as transient (it ends the confirmation: the read succeeded and does not show the attempt).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 After the bot said a stop was accepted but not confirmed, and the board shows that same attempt as stopped within about two minutes, the bot says once that the stage was stopped, and the action on the page changes from "stop accepted" to "stopped". | Manager test `accepted stop is confirmed once when the same run reads stopped`, for a project view and the legacy view. | pre-merge |
| O2 The bot never says "stopped" for another attempt, another card, another repository, or a stage that is still stopping. When the attempt does not show as stopped in time, the bot says nothing more and the action stays "stop accepted". | Manager tests for each differing identity field, retried read errors, twelve `stopping` reads, a result after the deadline and a failing append. | pre-merge |
| O3 A confirmation never reaches another call. When the call ends or a new call starts, the checking ends, nothing is spoken, and nothing is added to the new call's actions. | Manager tests that end and replace the call during the timer wait, a read in flight and the append. | pre-merge |
| O4 With `stage_stop_enabled` absent or false nothing changes. MCP agents are still refused a stop, with the switch on or off. | Manager tests that no other stop outcome sets a timer; the #28 switch-off, model-path and agent tests unchanged. | pre-merge |
| O5 In a test call after deployment, the owner stops a running stage on a disposable card, hears "accepted, not confirmed yet", and then hears "was stopped" when the board shows it. | The lead's test call on the deployment. | post-merge |

## Steps

1. The confirmation in the action manager. Write the red test first: in `web/test/actions.test.js`, `accepted stop is confirmed once when the same run reads stopped`. It uses `setup` (`web/test/actions.test.js:12-30`) with `stageStop: true`, a writer result `{ outcome: 'stop accepted', reason: 'upstream_unconfirmed' }` and `setTimeout` and `clearTimeout` installed on the returned `f.clock` (a list of pending `{ fn, ms }` entries the test fires by hand while it advances `clock.t`; the proposal's own expiry timer, `web/actions.js:426`, goes through the same list and is cleared by `finish`). After the approval it asserts exactly one pending timer of 10000 ms. It proposes and approves a stop of a `dispatched` test run as the existing stop tests do (`:52-78`), sets the card's run to `stopping` at a higher revision, fires the timer, then sets it to `stopped` at a still higher revision and fires again. It expects: the last record row for the id has `state: 'stopped'`, the detail `FCT-9's tests was stopped. Later stages are held.` and no `reason`; `manager.list().history` has exactly one item with that id, in state `stopped`; after the accepted events exactly one more `action-updated` and one more `action-result` with that sentence and the call's generation; one `writer.apply` call; no pending timer. Record the red result of `node --test --test-name-pattern='accepted stop is confirmed once when the same run reads stopped' web/test/actions.test.js` directly, before any production edit (today no timer is set after the approval and the row stays `stop accepted`).
   - `web/actions.js:22-34`: add `STOP_CONFIRM_INTERVAL = 10000` and `STOP_CONFIRM_READS = 12`.
   - `web/actions.js:36-45`: next to `stopIdentity`, add a small pure function for D3 that takes the read result, the entry's payload and the default repository and returns `'stopped'`, `'stopping'` or `null`. Use the same service map and repository fallback as `stopIdentity`; do not change `stopIdentity`.
   - `web/actions.js:83-92` (manager state): a `Set` of running confirmations.
   - `web/actions.js:583-588` (`approve`, the stop branch): after `finish`, when `state === 'stop accepted'` and `generation === entry.generation`, start the confirmation with the entry and the finished item. Start it after the `action-result` emit so the accepted sentence is queued first. The reply of `approve` does not wait for it.
   - The confirmation (one function inside `createActionManager`, by D2, D4 and D5): one timer at a time; before each timer is set and on each tick check ended, the generation and the deadline, read with `entry.view.getCard(entry.payload.card_key)` inside `try`, then check ended, the generation and the deadline again; classify with the D3 function; on `'stopped'` end the confirmation first, then publish by D4 with the sentence from `stopResult(entry.payload, { outcome: 'stopped' }).detail`; pass every value through `safe` as `finish` does (`:131`). Every path that ends it removes it from the `Set`. No rejection may escape: the timer callback catches everything.
   - `web/actions.js:679-693` (`startCall`, `endCall`): cancel every running confirmation before the generation changes.
   - Tests in `web/test/actions.test.js`, table-driven where the cases differ only in data, expected sentences written out:
     - O1: the red test, for the project view (`getCard` returns `repositoryId`, with a repository id that differs from `scope.source.repository_id`, so the fallback is proven unused there) and the legacy view (it returns none).
     - O2: a read with another `run_id`, no run, another `card_key`, another view repository, another `run.repository_id`, another `service`, status `done`, `inRepository: false` with `card: null` → no further read, no new row, no new event, no timer left; a thrown read and an `{ error }` read → retried, then confirmed by a later `stopped` read; twelve `stopping` reads → exactly twelve `getCard` calls after the approval's own read, no new row, no new event, no timer left; a deferred read that resolves `stopped` after the clock passed the deadline → discarded; a timer fired after the clock passed the deadline → no `getCard` call; `record.append` rejecting on the `stopped` row → history still shows `stop accepted`, no new event, no timer left.
     - O3: `endCall()` and `startCall(next)` each (a) while a timer waits, (b) while a deferred `getCard` is in flight and then resolves `stopped`, (c) while a deferred `record.append` of the `stopped` row is in flight → no timer left, no event after the call change, and `manager.list().history` of the new call has no item with that id; a stop whose deferred `writer.apply` resolves `stop accepted` after `endCall()`, and one after `startCall(next)` → no timer is set (what `finish` publishes for that first result is not asserted; see D6).
     - O4: writer results `stopped`, `refused` (`stop_in_progress`), `failed`, `uncertain` and a stop that expired at approval → no timer is set. Two accepted stops for two stages of one call are confirmed independently, each once.
   - Verify: `node --test web/test/actions.test.js web/test/agents.test.js`, then the full suites `npm --prefix core test` and `RF_TEST_CHROME="$(readlink -f "$(command -v chromium)")" CHROMIUM_BIN="$(command -v chromium)" npm --prefix web test`, then `graphify update .`.

   Deps: none.
   Traps: run `npm ci` in `core/` and `web/` of the worktree first and do not set `NODE_PATH`. The fixture's clock has no timers today (`web/test/actions.test.js:13`), so existing tests fall back to real timers: the new timer must be `unref`'d and only ever set after a `stop accepted`, or other tests would hang. Do not use fake-timer libraries or `setInterval`. `finish` (`web/actions.js:127-137`) and `remember` (`:113-118`) are not changed; a second `remember` for the same id would duplicate the row. `startCall` clears the history of the old call (`:684`); nothing of an old call may be pushed after it. Keep the #22 grant paths, the description checks and every other action's behaviour as they are; the existing tests must pass unchanged. Never send a stop again. The timeout tests in `core/test/github-web.test.js` are flaky on main; ignore them. Rule: `graphify-out/graph.json` exists, so run `graphify query "<question>"` before grepping or reading source files.
   Skills: none.

## Post-merge

1. The lead gets the owner's deployment approval, announces on the agent bus, deploys (factory-gitops bump; `stage_stop_enabled: true` stays as set for #28), and checks the service starts.
2. In the test Meet, on a disposable card, with one stage throughout: start that stage, ask the bot to stop it, approve on the page, and hear "accepted, but it is not confirmed yet". When the board shows that stage stopped within two minutes, hear "`<key>`'s `<stage>` was stopped. Later stages are held." once and see the action change from `stop accepted` to `stopped` on the page. Both sentences and the page change must be observed: a stop that answers "was stopped" at once leaves O5 open. A dispatched plan that is close to its end is a good candidate, since its stop is always only accepted (`upstream_stop_unsupported`) and its end settles it. Record the result for O5 on the issue.
3. The lead asks the owner whether MCP agents should be able to propose a stop, and files an issue for it if so (intent open question 4).
4. The lead files an issue for `finish` publishing a result into the history and page of a call that replaced the asking one during the send (every action, since before #28; found by the plan review).

## Tests

Run the red command before the production edit and keep the failing summary line. Then the step's verify commands. Expected: all pass, with the existing stop, action, description, grant and agent tests unchanged. No live credentials and no network.

## Rollback

Revert the merge, or set `stage_stop_enabled` to false in the scope file and redeploy (this also turns the stop itself off). A row already recorded as `stopped` stays; it is true.

## Deviations

- Post-merge 4 is already done: the lead filed the issue for `finish` publishing into a replaced call when the plan was approved. Nothing is left to do for it after the merge.
- No code deviation from step 1.

## Evidence

- 1 red: `node --test --test-name-pattern='accepted stop is confirmed once when the same run reads stopped' web/test/actions.test.js` → 1 failed, 0 passed with `web/actions.js` from dd1b9a6 and the new test file: `actual: [], expected: [ 10000 ]` (no confirmation timer after the approval)
- 1: `node --test web/test/actions.test.js web/test/agents.test.js` → 178 passed, 0 failed
- 1: `npm --prefix core test` → 710 passed, 0 failed, 1 skipped
- 1: `RF_TEST_CHROME="$(readlink -f "$(command -v chromium)")" CHROMIUM_BIN="$(command -v chromium)" npm --prefix web test` → 871 passed, 0 failed, 0 skipped
- O1: web/test/actions.test.js
- O2: web/test/actions.test.js
- O3: web/test/actions.test.js
- O4: web/test/agents.test.js
- Who did what: step 1 by Codex (agent-mcp run 80b63b29, heavy tier, rung r1); every check above re-run by the manager in the worktree with its own `node_modules`; `graphify update .` run by Codex and again by the manager.
- Not checked: a live call (O5) and the deployed CFactory.

## Review triage

- codex-plan r1: 4 findings
- codex-plan r1 F1 [blocker] A stop whose result or record write settles after a new call started is published by `finish` into the new call's history and page, so O3's late-approval test could pass while the old action appears there => rejected: `finish` does this for every action on `origin/main` (`web/actions.js:134-136`), it is not the confirmation O3 covers, and a guard in `finish` changes the expiry rows of every action; D6 and the test now say so and Post-merge 4 has the lead file it
- codex-plan r1 F2 [blocker] O5 could be recorded without a confirmation: the post-merge call allowed an immediate "was stopped" and mixed build and tests => fixed (Post-merge 2: one stage, both sentences and the page change required, a plan near its end as candidate)
- codex-plan r1 F3 The deadline was checked only after a read, so a late timer could start a read past it => fixed (D2 in spec and plan: checked before a timer is set, before a read and after it; test of a late timer)
- codex-plan r1 F4 [simplify] Run the red test directly, without a scratch copy; install the timers on `f.clock` and assert one confirmation timer after approval => fixed (step 1 red test and traps)
- agy-diff r1: 0 findings
