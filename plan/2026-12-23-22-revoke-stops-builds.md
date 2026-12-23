---
status: approved
issue: 22
spec: spec/2026-12-23-22-revoke-stops-builds.md
coders:
  1: codex # Another provider named by the owner; Codex wrote the #28 writer code this extends.
  2: codex # Heavy: revoke races with in-flight writes and stops; one implementer keeps agy free to review the diff.
tiers:
  1: "standard — local reply parsing at a trust boundary, with table tests"
  2: "heavy — concurrency: revoke races with an in-flight write, a run that changes and a call that ends"
  3: "light — three documentation files, about ten lines"
reviewers:
  - codex (plan) # Checks the receipt rules and the race handling before code is written.
  - agy (diff) # Did not implement; reviews the diff against this plan.
files:
  - intent/2026-12-23-22-revoke-stops-builds.md
  - spec/2026-12-23-22-revoke-stops-builds.md
  - plan/2026-12-23-22-revoke-stops-builds.md
  - core/src/sinks/cfactory-write.js
  - core/test/cfactory-write.test.js
  - web/actions.js
  - web/test/actions.test.js
  - README.md
  - docs/operator-guide.md
  - docs/user-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Revoke stops the builds the grant started

## Design

Revoke on an elevated grant also stops the stage attempts that actions approved
under that grant started. Only Revoke does this; expiry and call end stop
nothing. Active only when `scope.elevated_builds_enabled` and
`scope.stage_stop_enabled` are both true. No new switch, route, UI or
dependency. CFactory is unchanged (it already returns `dispatch_receipt`,
`sha-9702924`).

Advice taken before drafting:

- Codex suggested: best-effort cancellation of receipted attempts; parse the receipt independently of write success; `null` means nothing, missing or malformed means "check the board"; mark revoked synchronously; dedupe; test then code then plan; one retry on `revision_mismatch`; never a replacement run. All taken.
- agy suggested: the same slice; track in-flight writes per grant; a `create_card` receipt without a card key is unknown; stops skip the grant check and the work limit; drop state on expiry and end; keep stops running across a call change but speak only into their own call. All taken.
- agy also suggested a separate record kind so that `unfinished()` ignores these rows. Not taken: a stop cut off by a restart should recover as `uncertain`.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Revoke stops what the grant started and says what happened | step 1 and 2 tests | pre-merge |
| O2 late replies are stopped; unknowns say to check the board | step 2 race and failure tests | pre-merge |
| O3 nothing else is stopped | step 2 negative tests | pre-merge |

## Steps

1. `core/src/sinks/cfactory-write.js:126-235` (`apply`): add `started` to every result of a non-stop write that reached `client.callTool`; results from before the send, and `stop_stage`, do not carry it. `started` is `{ card_key, runs: [{ stage, run_id, repository_id }] }` or `null` (unknown).
   - `dispatch_receipt` an array, every item valid (stage in `plan|code|test`, no stage twice; `run_id` a UUID; `revision` and `repository_id` positive integers; `status` in `dispatched|queued`): those runs. One bad item: `null`.
   - `dispatch_receipt: null`: `runs: []`.
   - Key absent with a string `error` other than `Internal error`: `runs: []`. Key absent otherwise: `null`.
   - Send threw or timed out, `isError`, unreadable or non-object reply: `null`.
   - `card_key` = `result.card_key ?? result.card?.card_key ?? args.card_key`; when `args.card_key` exists it must match, else `null`. Non-empty runs with no card key: `null`.
   - Read the receipt once, right after parsing, so every later return (description errors, `confirmsDescription` failure, stage replies, card replies) carries it.
   Add table tests in `core/test/cfactory-write.test.js` covering each rule for `code_card`, `run_card` with three stages, `create_card`, and an error reply that has a receipt.
   - Verify: `node --test core/test/cfactory-write.test.js`
   Deps: none
   Traps: existing tests compare whole result objects with `deepEqual`; update them rather than dropping `started`. The `UUID` pattern exists in `web/meetings.js`; core must not import from web, so define or reuse one in core.
   Skills: none

2. `web/actions.js`: stop on revoke. Write the red test first in `web/test/actions.test.js`: `revoke stops the build the grant started` (build it from `elevationFixture`, `:1165`, with `stageStop: true`, a `code_card` writer result carrying `started`, a card whose `code` run has the same `run_id` and a higher `revision`; after approve, `grants.revoke(owner, { grantId })`; expect a second `writer.apply` with `'stop_stage'` and `{ card_key, stage: 'code', run_id, revision, repository_id: 1 }`). It fails today because nothing subscribes revoke to stops.
   Then:
   - `autoStop = scope?.elevated_builds_enabled === true && scope.stage_stop_enabled === true`.
   - `grantRuns: Map<grant_id, { revoked, items, seen, chain }>`. In the existing `grants?.subscribe` block (`:225-231`), keep the pending expiry and add: state `granted` creates the record; `revoked` sets `revoked`, flushes, then deletes it from the map; `expired` and `ended` only delete it.
   - In `approve()`, where the entry is claimed (`:527-530`, synchronous, grant just checked), capture `const grantRecord = autoStop && entry.requiresElevation ? grantRuns.get(entry.payload.grant_id) : undefined`; the captured object, not a later map lookup, tracks the in-flight write, so a revoke during the write is seen on it. Directly after the `writer.apply` try/catch (`:648-654`) and before any further `await`: if `grantRecord`, add the started attempts with `entry.view`, `entry.generation` and the project id (`entry.payload.project_id ?? entry.project_id`). `started === null`, or a thrown `apply` (set `started: null` in the catch), adds an unknown item for `entry.payload.card_key`; `started === undefined` adds nothing. If `revoked`, flush.
   - Flush: take the items, order test, code, plan, unknowns last, skip `run_id`s already seen, and append to `chain` so one grant's stops run one at a time. A failure on one item must not stop the next.
   - Per attempt: `item.view.getCard(card_key)`. Validate before any silent branch. Read error, `!inRepository`, another `card_key`, no run for the stage, or a run without a UUID `run_id`, with another `service` than the stage's, or with a `repository_id` other than the item's: report unknown. A valid run with another `run_id`, or status `done|failed|stopped|stopping`: nothing. Otherwise `stopIdentity` (`:38`) must succeed, else unknown.
   - Append a row `{ id, action: 'stop_stage', card_key, args: { card_key, stage }, stop, grant_id, effects: { startsWork: false, stages: [], github: false, text }, proposed_by: 'Revoke', proposed_at, project_id?, state: 'executing' }` (through `safe`). If the append fails, send anyway. Then `writer.apply('stop_stage', { card_key, stage, run_id, revision, repository_id })`; a throw is `uncertain`. On `reason: 'revision_mismatch'`, read and send once more with the same row. An appended row is always closed: if the second read finds nothing to stop, finish it `refused` with `STOP_CHANGED`; if it is unknown, finish it `uncertain` with the check-the-board detail; a second mismatch is `refused` with that detail.
   - Finish with `stopResult`; for any state other than `stopped` or `stop accepted` use the detail `Revoke could not stop <card>'s <planning|build|tests>. Check the board.`. Append, `publishFinished`, emit `action-result` with the detail and the item's generation. `stop accepted` in the current generation calls `confirmStop` (`:165`).
   - Unknown item: one row in state `uncertain` with detail `Revoke could not tell whether work on <card or 'a new card'> is still running. Check the board.`, published and spoken the same way.
   - No `checkElevation`, no `budget` change, no `callTarget` read in the stop path.
   Tests to add (names begin `revoke`): multi-stage order and arguments; reply arriving after revoke (hold `writer.apply` with `deferred`); unknown reply before and after revoke; `create_card` uses the returned key; replaced, finished and `stopping` runs; wrong repository, also on a finished-looking run; a run with no `run_id`; read error; a mismatch followed by a replacement (one send, no `executing` row left in `record.unfinished()` terms); a late reply stopped after a second grant has opened; failed, refused and `uncertain` stop; `revision_mismatch` retried once and then reported; `stop accepted` then confirmed; duplicate attempt stopped once; record append failure still stops; call ended or replaced mid-stop (stop sent, nothing spoken into the new call); grant expiry, call end, either switch off, `plan_card`, and another grant's attempts stop nothing.
   - Verify: `node --test web/test/actions.test.js web/test/agents.test.js web/test/grants.test.js`
   - Red: `node --test --test-name-pattern='revoke stops the build the grant started' web/test/actions.test.js` fails with `web/actions.js` from `origin/main`.
   Deps: 1
   Traps: `grants.revoke` emits synchronously before its own record append, and the subscriber must not throw. `elevationFixture`'s `propose` and `card` need a `repository_id` and a `stage_runs` entry. `publishFinished` drops rows from an older generation from page history by design. Subscribe only when `elevated_builds_enabled`, as today.
   Skills: none

3. `README.md:273`, `docs/operator-guide.md:50`, `docs/user-guide.md:111`: replace "cannot stop a build already accepted by CFactory" with: with `stage_stop_enabled` also on, Revoke (only Revoke) stops the stages started under that grant; expiry and call end do not; a restart forgets them; check the board when told to.
   - Verify: `grep -n "stage_stop_enabled" README.md docs/operator-guide.md docs/user-guide.md`
   Deps: 2
   Traps: none
   Skills: none

## Post-merge

1. Lead: deploy the web image by the usual gitops bump. Check that the deployed CFactory is `sha-9702924` or later.
2. Lead, live check on a deployment with both switches on (turning either on is an owner decision): in a scheduled call, elevate, approve a build on a test card, press Revoke, and confirm the page, the spoken line and the board show the build stopped.

## Tests

- `npm --prefix core test` → all pass.
- `RF_TEST_CHROME="$(readlink -f "$(command -v chromium)")" CHROMIUM_BIN="$(command -v chromium)" npm --prefix web test` → all pass.
- `graphify update .`

## Rollback

Revert the merge commit, or set `stage_stop_enabled` or `elevated_builds_enabled`
off (either turns the automatic stop off). No stored data changes; the new rows
are ordinary action rows.

## Deviations

- `coders:` names Codex for steps 1 and 2, but run `17d913ea-a4db-4ce3-96b1-3825e8aab27b` failed with `quota_exhausted` ("the codex subscription is out of quota; try later or use another backend") and changed no files. The manager did both steps.

## Evidence

- 1: `node --test core/test/cfactory-write.test.js` → tests 38, pass 38, fail 0
- 2: `node --test web/test/actions.test.js web/test/agents.test.js web/test/grants.test.js` → tests 209, pass 209, fail 0
- 2 red: `node --test --test-timeout=15000 --test-force-exit --test-name-pattern='revoke stops the build the grant started' web/test/actions.test.js` with `web/actions.js` from `origin/main`, in a scratch copy → tests 1, pass 0, fail 1 (AssertionError, not strictly deep-equal)
- 3: `grep -n stage_stop_enabled README.md docs/operator-guide.md docs/user-guide.md` → one matching line each (README.md:273, operator-guide.md:50, user-guide.md:111)
- O1: steps 1 and 2 tests above pass
- O2: step 2 `revoke` race and failure tests pass (in the 209)
- O3: step 2 `revoke` negative tests pass (in the 209)
- Full suites: `npm --prefix core test` → tests 742, pass 741, fail 0, skipped 1; `npm --prefix web test` (chromium set) → tests 950, pass 950, fail 0

## Review triage

- codex-plan r1: 3 findings
- codex-plan r1 F1 [blocker] a run without a run_id or from another repository could be skipped silently => fixed (step 2: validate before any silent branch)
- codex-plan r1 F2 [blocker] a revision_mismatch retry could leave the row executing => fixed (step 2: an appended row is always closed)
- codex-plan r1 F3 revoked grant records were never removed and in-flight writes were not tracked => fixed (step 2: capture the record at claim, delete on revoke)
- agy-diff r1: 0 findings
