---
status: approved
issue: 57
tiers:
  1: "standard — new local logic (demo turn list, per-turn decision, judge rules) in a pure module with its own unit test"
  2: "standard — runner change against fakes: scenario switch, an off-by-default card gate, decision calls and their record, all checked offline by verify.test.js"
  3: "light — documentation only"
reviewers:
  - agy (plan) # Plan reviewer: Codex is out of quota until 2026-12-27, so agy (read-only, plan mode) takes the plan review.
  - agy (diff) # Did not implement (the manager did); checks the gate, the decisions and the judge against this plan.
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - desktop/verify/standup.sh
  - desktop/verify/verify.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-23-57-standup-scenario-2.md
dependencies: []
---

# Plan: a second synthetic standup scenario: share the board, add notes, start a card

Slice 1 (`plan/2026-12-23-57-synthetic-standup.md`, merged) runs a scripted 6-guest standup. The owner asked on 2026-12-23: "what about screen sharing? Showing the issue list adding meeting notes. Starting a new task inside the Factory services." This slice adds a `demo` scenario to the same runner. It scores what the product can do today and reports each missing capability as `NOT CHECKED` with a reason. No product code changes (nothing under `bot/`, `web/`, `core/`, `stt/`, `deploy/`). Live runs stay with the lead.

## Why

The synthetic standup only asks read-only questions and dictates one action item. Any share or action event stops it as "unexpected". Nothing tests the approval flows in a call with several speakers: a guest asks the bot to share the board, an approver approves it, a guest asks for a new card. Nothing scripted shows which of the owner's asks the product cannot do yet.

## Proposed outcome

- **O1.** `standup.js` builds the `demo` turn list, and the real classifier (`core/src/call/hearing.js`) gives every demo line its expected kind.
- **O2.** The judge scores a demo run: board share proposed, started (or not available) and stopped; the issue-list request answered; a decision note and an action item added; a card proposal made and rejected by default, or approved only behind the gate. Each missing capability is reported as `NOT CHECKED` with its reason, never `FAIL`.
- **O3.** `standup.sh` with `VERIFY_SCENARIO=demo` runs offline against fakes. It refuses the card gate unless the project is named disposable. By default it rejects the card proposal, so nothing is created. It stops the share it approved and discards its notes set. The default scenario is unchanged.
- **O4.** `docs/multi-participant-test.md` explains the demo scenario, its gate, its report lines and its known gaps.
- **O5.** A live demo run by the lead on the test project gives a report with no `FAIL` caused by the harness.

## Design

### What exists today (audit, 2026-12-23, origin/main 02d403d)

| Owner's ask | What the product does | Source | Scenario |
|---|---|---|---|
| Share the screen | "Hey Factory, share the board" is a `share` request. It makes a share proposal (`share-pending` event). An approver approves it with `POST /api/shares/<id>/approve` and `{hash}`, the board runs in the shared view (`share-updated` with state `running`), and `POST /api/shares/stop` with `{id}` stops it (`stopped`). If there is no shared view or sharing is off, a `share-unavailable` event with a reason is sent instead. Views: `board`, `card`, `log`. | `core/src/call/hearing.js:22,111`, `web/call.js:658-671`, `web/shares.js:44-47,147-220,316`, `web/server.js:445-476` | Scored |
| Show the issue list | No issue-list view. `SHARE` needs the word "board" or "screen", so "show us the issue list" becomes a plain `question`. The bot answers it in speech, with a lookup if lookups are on. | `core/src/call/hearing.js:22,34-43` | Answer scored; share reported `NOT CHECKED` (gap 1) |
| See what is shared | The guests (`observer.js`) cannot see the presented screen. | `desktop/verify/observer.js` | `NOT CHECKED` (gap 2) |
| Add meeting notes | `note` requests ("decision: …", "action item for …") add a note of kind `decision`/`action`/`blocker` to the call's notes set (`notes` event). | `core/src/call/hearing.js:45`, `web/notes.js:25` | Scored |
| Start a task in Factory | "Hey Factory, create a card for …" is an `action` request. It makes a `create_card` proposal (`action-pending` with `action.id`, `action.hash`). Approve or reject it with `POST /api/actions/<id>/approve|reject` and `{hash}`. Approval creates a real CFactory card; the approve reply and the `action-updated` event carry it at `action.card.card_key` (`action.card_key` stays null for a create). Final states: `rejected`, `done`, `done (started)`, `done, start failed`, `failed`, `refused`, `expired`, `uncertain`. When changes are off for the deployment (`scope.writes_enabled` false), the actions manager is null, `GET /api/actions` is 404, and `web/call.js:795` rewrites the request's kind to `question`, so the bot answers it as a question. | `web/actions.js:145-160,237,263,500,702`, `web/call.js:608-636,795`, `web/server.js:727,744` | Scored; approval gated |
| Clean up a created card | RFactory has no card delete or archive. The harness has no CFactory credentials. | `web/actions.js` (no delete operation) | `NOT CHECKED` with the card key (gap 3) |

The decision routes take the page path when the request carries a same-origin `Origin` header. `lib.sh`'s `web` helper already sends that header, so `approver POST` works without CLI approvals.

### The scenario

The scenario is a switch on the existing runner, `VERIFY_SCENARIO=demo` (default `standup`), not a second script. The join, stream reader, guests, stop, notes discard and cleanup code stays in one place. `standup.js` reads `VERIFY_SCENARIO` in `main()` and passes it to `turns`, `manifest`, `state` and `judge`. A value other than `standup` or `demo` is refused.

The demo roles are fixed to guest ids, so each line has one WAV. A role whose guest did not join is `SKIP`ped. Fewer than 5 joined guests blocks the run, as today.

| Turn id | Guest | Kind | Line (after "Hey Factory, ") |
|---|---|---|---|
| `warmup` | p1 | ask | can you hear us? (platform only, unscored, as today) |
| `p1-update` | p1 | update | (no wake) "Yesterday I reviewed the login page. …", the same text as slice 1 |
| `share` | p2 | share | share the board. |
| `issues` | p3 | ask | show us the issue list. |
| `decision` | p4 | note | decision: we ship the login fix on Friday. |
| `card` | p5 | action | create a card for the login timeout. |
| `note` | p1 | note | action item for Dev: update the runbook by Friday. (as today) |
| `leave` | p1 | leave | goodbye. (as today) |

### Decisions during a turn

A new pure function `decide(turn, events, decisions, { createCard })` returns the next call to make, or nothing. It is exposed as `standup.js decide <turn id> <events file> <cursor> <run log> <mode>`, which prints `approve shares <id> <hash>`, `stop shares <id>`, `reject actions <id> <hash>`, `approve actions <id> <hash>` or `wait`.

- `share` turn: the first `share-pending` with view `board` that has no decision yet gets `approve`. After an approve that worked, a `share-updated` `running` for that id gets `stop`. A `share-unavailable` needs no call.
- `card` turn: the first `action-pending` with `action.action === 'create_card'` gets `reject`. It gets `approve` only when `createCard` is true.
- Any other turn: `wait`.

`standup.sh` runs `decide` in the turn's polling loop, before `state`. For each decision it calls `approver POST "/api/<kind>/<id>/<verb>?project=$project"` with `{hash}` (or `/api/shares/stop?project=$project` with `{id}`). It appends `{rec:"decision",turn,kind,id,verb,ok}` to the run log, so the same decision is never sent twice. An approved action adds `card`, the reply's `action.card.card_key` when it matches `^[A-Za-z][A-Za-z0-9]*-\d+$`. A decision call that fails is recorded with `ok:false`, and the turn's result is `failed decision`.

### When a demo turn is done

`evaluate` gets these cases. Each waits for speech to settle, as today:

- `share`: the question has kind `share`. Then one of these happens within the turn wait:
  - a `share-updated` `stopped` for the approved id, after `running`;
  - a `share-unavailable`;
  - a `share-updated` `rejected`, `expired` or `failed`.
  Otherwise the turn fails with "no share outcome".
- `issues`: as an `ask` (kind `question` and an `answer` event).
- `decision`: as `note`, but the new note must have kind `decision`. Platform mode needs the word "login" in its text. Audio mode needs two of "ship", "login", "friday". This generalises the existing note check to a per-turn `{ noteKind, words }`.
- `card`: the question has kind `action`, then an `action-pending` `create_card`. After the recorded decision, an `action-updated` for that id must reach a final state. By default only `rejected` passes. Behind the gate only `done`, `done (started)` and `done, start failed` pass. Any other final state (`failed`, `refused`, `expired`, `uncertain`) fails the turn at once with that state as the reason. An `uncertain` card may exist, so the report then also prints the cleanup line.
- `card` when the features probe found no actions route (404): the question has kind `question` (the server's rewrite) and an `answer` follows. The turn is done; `card-proposed`, `card-decided` and `card-created` are `NOT CHECKED` ("changes are turned off on this deployment").

### How the options reach the judge

`standup.js` reads three variables in `main()` and passes them as options to `decide`, `evaluate` and `reportRun`: `VERIFY_SCENARIO`, `VERIFY_STANDUP_CREATE_CARD` (only `1` counts) and `VERIFY_FEATURES` (`actions=<status>,shares=<status>`, which `standup.sh` sets from its probe). The `state` command keeps its arguments. A decision call that fails is handled in `standup.sh`: the turn's result becomes `failed decision` and the loop stops, as for `failed unexpected`. The judge reads the `decision` records from the run log.

### What counts as unexpected

`unexpected(event, turn, scenario)` and `standup.sh`'s `unsafe_since` both change:

- `investigation*` events are always unexpected.
- In `demo`, a new proposal (`share-pending`, `share-unavailable`, `action-pending`) is allowed only inside the `share` or `card` turn's window.
- A later update for an id already proposed in the run (`share-updated`, `action-updated`) is allowed anywhere, and so is `action-result` after an action was proposed. The call's end (`web/call.js:248-251`, `shares.endCall()`, `actions.endCall()`) sends `expired`, `stopping` and `stopped` updates after the last turn, so an aborted run must not turn its own cleanup into `FAIL standup-unexpected`.
- A `question` whose kind is not an answer kind is allowed when it equals the turn's kind (`share`, `action`, `note`, `leave`).

The `standup` scenario keeps today's rule: every share or action event is unexpected.

### The card gate

The card is approved only when both of these hold:

- `VERIFY_STANDUP_CREATE_CARD=1`;
- `VERIFY_STANDUP_DISPOSABLE_PROJECT` equals `VERIFY_PROJECT_ID`.

The double key keeps one stray variable from creating a card on a real project. `VERIFY_STANDUP_CREATE_CARD=1` without the matching disposable project dies before the call starts (`die 'VERIFY_STANDUP_CREATE_CARD needs VERIFY_STANDUP_DISPOSABLE_PROJECT=VERIFY_PROJECT_ID'`). The default rejects the proposal: it proves the request, the proposal and the decision, and creates nothing.

### Cleanup

- A running share stops through the turn's own `stop`. If the run aborts, the call's end stops it (`web/shares.js`, "stops after 30 minutes or when the call ends"), and `close_call` already ends the call.
- A pending action expires when the call ends.
- Notes go through the existing discard.
- A card approved behind the gate cannot be deleted through RFactory. The run log records the card key from the action result, and the report prints `NOT CHECKED standup-card-cleanup: RFactory cannot delete a card; delete <key> in CFactory`. This is gap 3. The lead deletes it with the CFactory tools after the run.

### Features probe

In `demo` only, before the call, the script reads the HTTP status of `GET /api/actions?project=` and `GET /api/shares?project=`, records `{rec:"features", actions:<status>, shares:<status>}`, and exports `VERIFY_FEATURES`. A 404 means the manager is off for the deployment (`web/server.js:727,744`). The judge then reports the matching checks `NOT CHECKED` ("changes are turned off on this deployment", "sharing is turned off on this deployment"). With the route present, a missing proposal is a `FAIL`.

### Audio cache

The demo lines need their own WAVs. With `VERIFY_WAV_DIR` set, the demo scenario uses `$VERIFY_WAV_DIR/demo`, so a filled slice-1 cache is never mistaken for the demo's. The default scenario's cache path is unchanged.

### Report lines (demo)

- `share-heard`, `share-speaker`, `share-proposed`, `share-started`, `share-stopped`.
- `share-visible`: `NOT CHECKED`, "the guests cannot see the shared screen".
- `share-issue-list`: `NOT CHECKED`, "no issue-list share view; the request is answered as a question".
- `issues-heard`, `issues-speaker`, `issues-answered`, `issues-seconds`.
- `decision-heard`, `decision-speaker`, `decision`.
- `card-heard`, `card-speaker`, `card-proposed`, `card-decided`.
- `card-created`: `NOT CHECKED` "card creation is off" unless gated.
- `card-cleanup`: `NOT CHECKED` with the key when a card was created.
- The existing `p1-no-wake`, `note`, `note-owner`, `leave`, `unexpected`, `spend`, `notes-discard`, `audible` and `on-topic` lines.

A `share-unavailable` is reported as `share-started` `NOT CHECKED` with its reason. The capability exists, but this deployment cannot run it now. That is not a harness failure. The standup-only `NOT CHECKED` lines (`followup-context`, `overlap`, `watch`) are left out of the demo report.

### Alternatives rejected

- **A second script (`demo.sh`):** it would copy about 300 lines of join, reader and cleanup code that slice 1 and its reviews hardened.
- **Approving through the CLI route:** it needs `RFACTORY_CLI_APPROVALS=1` and a Keycloak bearer token. The page route with the approver cookie is already in use.
- **Creating the card by default:** it creates a real card with no way to delete it from the harness.
- **Building an issue-list share or a card delete:** the lead ruled product features out of this slice.
- **Asking the bot to plan or run the new card:** that starts paid model work in CFactory. The ask is covered by creating the card. Running it stays a later, separately gated slice.

### Risks

- The audit read today's code. If a classifier or event name changes, the O1 classifier test and the judge fixtures fail loudly. That is intended.
- On a multi-repository project, "create a card for …" makes the bot ask which repository, so there is no proposal. Run the demo on a single-repository test project. The doc says so.
- An approved board share uses the deployment's shared view. If another share runs, it is refused with a reason (`share-unavailable`), which is reported as `NOT CHECKED`, not as a harness failure.

### Suggestions

The brief's pre-draft Codex and agy asks were not run. Codex is out of quota until 2026-12-27, and the lead's wave 11 brief asks for one agy plan review only. The agy plan review is recorded under `## Review triage`.

### Open questions (each with the recommended answer)

1. Approve the card only behind a gate, or never? **Recommended:** behind the double-key gate, off by default. Report the cleanup as `NOT CHECKED` with the key.
2. Should a `share-unavailable` count as a `FAIL`? **Recommended:** no. Report `NOT CHECKED` with the reason, because it depends on the deployment's shared view.
3. Scenario switch or a second script? **Recommended:** `VERIFY_SCENARIO=demo` on `standup.sh`.

### Capability gaps for the lead to file

1. No issue-list share view: `SHARE` needs "board" or "screen", and the share views are `board`, `card` and `log` only.
2. The harness cannot confirm what the call shows on screen: the observers have no check for a presented screen.
3. RFactory has no card delete or archive, so a card created in a call cannot be cleaned up through RFactory.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the demo turn list is built and the real classifier gives every demo line its expected kind | `cd desktop && node --test verify/standup.test.js` | pre-merge |
| O2 the judge scores demo runs (share flow, issue-list answer, two notes, card rejected by default or approved behind the gate) and reports the gaps as NOT CHECKED | `cd desktop && node --test verify/standup.test.js` | pre-merge |
| O3 standup.sh demo runs offline: gate refused without a disposable project, card rejected by default, share stopped, notes discarded, default scenario unchanged | `cd desktop && node --test verify/verify.test.js` | pre-merge |
| O4 the doc explains the demo scenario, gate, report lines and gaps | `grep -n 'VERIFY_SCENARIO' docs/multi-participant-test.md` | pre-merge |
| O5 a live demo run on the test project has no harness-caused FAIL | lead's live run with `VERIFY_SCENARIO=demo` and the kept report | post-merge |

## Steps

1. `desktop/verify/standup.js` (turn list L35-62, `unexpected` L89-92, `evaluate` L94-181, `reportRun` L196-301, `main` L312-353) and `desktop/verify/standup.test.js`: add the `demo` scenario, `decide`, the per-turn note spec, the scenario-aware `unexpected` and the demo judge lines. Write the tests first and capture a red run against the unchanged `standup.js`. The tests cover: the demo turn list per mode; the real-hearing kinds for every demo line (extend the test at L40); `decide` for share (approve, then stop, none after unavailable) and card (reject by default, approve only with `createCard`); judge fixtures for a passing demo run per mode, share unavailable → `NOT CHECKED`, shares disabled → `share-proposed NOT CHECKED`, actions route 404 → card answered as a question and `NOT CHECKED`, no card proposal with the route present → `FAIL`, a final `refused` or `uncertain` card state → `FAIL` at once, the gated approval → `card-created PASS` and `card-cleanup NOT CHECKED` with the key, a share event in the `card` turn → `unexpected FAIL`. All slice-1 tests pass unchanged. → verify by `cd desktop && node --test verify/standup.test.js`
   Deps: none
   Traps: keep `standup` output byte-for-byte the same (existing fixtures); `VERIFY_SCENARIO` is read only in `main()`; graphify query before reading other files; one named test file at a time (loaded host).
   Skills: none
2. `desktop/verify/standup.sh` and `desktop/verify/verify.test.js`: read and validate `VERIFY_SCENARIO`. Check the card gate before the call, after `need_env`. Record the features probe next to `probe_meetings`. Map each turn to its expected kind in the loop (`note`/`decision` → `note`, `share` → `share`, `card` → `action`, `leave` → `leave`). Make `unsafe_since` scenario-aware with the same rule as `unexpected` (new proposals only in their turn; updates for seen ids anywhere). Export `VERIFY_FEATURES` after the probe. Use `$VERIFY_WAV_DIR/demo` for the demo cache. Treat a failed decision call as `failed decision` (stop the loop). In the turn loop, run `standup.js decide` before `state`, send each decision with `approver POST`, and append the `decision` record. Pass `VERIFY_SCENARIO` through to every `standup.js` call. Extend the fake server in `verify.test.js` to emit share and action events and answer the decision routes. Add tests: the demo run rejects the card and never calls approve on actions; the demo run with the gate and a matching disposable project approves; the gate without the matching project dies before `POST /api/call`; the share is approved and then stopped; an invalid `VERIFY_SCENARIO` is refused; the default scenario's request log is unchanged; the call's end sending `share-updated stopped` and `action-updated expired` after the last turn gives no `unexpected` FAIL; a failed approve gives `failed decision`; a 404 actions probe makes the card turn pass as an answered question with `NOT CHECKED` lines. → verify by `cd desktop && node --test verify/verify.test.js`
   Deps: 1
   Traps: never `set -x` (cookies); quote ids and hashes through `jq -n --arg`; validate ids (`^[\w-]{1,64}$`) and hashes (`^[0-9a-f]{64}$`) before they reach a URL; the features probe and the gate run only in `demo`, so the default scenario sends no new requests and the slice-1 request-log assertions stay unchanged; never `git` stage or commit.
   Skills: shell-scripting:bash-defensive-patterns
3. `docs/multi-participant-test.md` (after "Synthetic standup", L119-159): add a "Demo scenario" part: what the guests say, `VERIFY_SCENARIO`, the gate variables, the single-repository project rule, the report lines, the cleanup of a gated card by hand, and the three gaps. → verify by `grep -n 'VERIFY_SCENARIO' docs/multi-participant-test.md`
   Deps: 1, 2
   Traps: plain English, short sentences.
   Skills: none

## Post-merge

1. Lead: `VERIFY_AUDIO_ONLY=1 VERIFY_SCENARIO=demo desktop/verify/standup.sh 6` (new lines need their WAVs).
2. Lead: one live run, `VERIFY_SCENARIO=demo xvfb-run -a desktop/verify/standup.sh 6` on the single-repository test project, default (card rejected). Keep the report and post it to #57 (O5).
3. Lead, optional: one gated run on a disposable project, then delete the reported card in CFactory.
4. Lead: file the three capability gaps as issues.

## Tests

- `cd desktop && node --test verify/standup.test.js` → all pass.
- `cd desktop && node --test verify/verify.test.js` → all pass.
- Final: `cd desktop && node --test verify/*.test.js` → all pass.
- `bash -n desktop/verify/standup.sh` and `shellcheck desktop/verify/standup.sh` → clean.

## Rollback

Revert the PR. The default scenario is unchanged, and no product code or deployment is touched.

## Deviations

- Step 1: the judge also handles a share that expires at once with no `share-pending`. `web/shares.js:302-310` sends `share-updated proposed` and then `expired` when there is no shared view, not a `share-unavailable`. It is reported as `NOT CHECKED standup-share-proposed: no shared view: the proposal expired at once`.
- Step 1: the card key comes from the `action-updated` stream event (`action.card.card_key`). The `card` field the plan put on the decision record is kept as a fallback, from the approve reply (agy diff F1). A failed share `approve` or `stop` call is reported as `decision call failed` on `share-started` or `share-stopped`.
- Step 2: the features record is `{rec:"features",features:"actions=<status>,shares=<status>"}`, the same string as `VERIFY_FEATURES`, instead of two fields.

## Evidence

- 1: `cd desktop && node --test verify/standup.test.js` → tests 61, pass 61, fail 0
- 1 red: `cd desktop && node --test verify/standup.test.js` (new tests, pre-step standup.js) → tests 61, pass 50, fail 11 (lib.seenIds is not a function; the CLI accepted VERIFY_SCENARIO=bogus)
- 2: `cd desktop && node --test --test-name-pattern="demo|unknown scenario" verify/verify.test.js` → tests 6, pass 6, fail 0
- 2 red: the same tests on a scratch copy with the pre-step standup.sh and standup.js → tests 5, pass 0, fail 5 (before the late-cleanup test was added)
- 2: `bash -n desktop/verify/standup.sh && shellcheck desktop/verify/standup.sh` → clean
- 3: `grep -n 'VERIFY_SCENARIO' docs/multi-participant-test.md` → lines 163, 199, 200 (section "Demo scenario")
- O1: `cd desktop && node --test verify/standup.test.js` → "demo turn list and real hearing kinds" passes in platform and audio
- O2: `cd desktop && node --test verify/standup.test.js` → the demo judge tests (passing run per mode, share unavailable or off, card off, card failures, gated key, unexpected and cleanup) pass
- O3: `cd desktop && node --test verify/verify.test.js` → the demo runner tests (default reject, double key, unknown scenario and default unchanged, changes off, failed decision, late cleanup) pass
- O4: docs/multi-participant-test.md
- Final: `node --test desktop/verify/*.test.js` → tests 165, pass 165, fail 0

## Review triage

- agy-plan r1: 7 findings
- agy-plan r1 F1 [blocker] With changes off, `web/call.js:795` rewrites the card request to kind `question`, so the card turn would fail `ambiguous` instead of `NOT CHECKED` => fixed (plan: the card turn accepts question + answer when the actions probe is 404, and reports NOT CHECKED; verified at web/call.js:795, web/server.js:727,744)
- agy-plan r1 F2 [blocker] The call's end (`shares.endCall()`, `actions.endCall()`) sends share/action updates after the last turn, which the window rule would flag as unexpected => fixed (plan: only new proposals are window-bound; updates for seen ids and action-result after a proposal are allowed anywhere; verified at web/call.js:248-251)
- agy-plan r1 F3 `state` cannot see the run log or the gate, so failed decisions and the expected card state were unspecified => fixed (plan: VERIFY_SCENARIO, VERIFY_STANDUP_CREATE_CARD and VERIFY_FEATURES are read in main(); a failed decision call is `failed decision` in standup.sh)
- agy-plan r1 F4 The card key lives at `action.card.card_key`, not in the decision record, and the done states were unnamed => fixed (plan: decision record gets `card`; final states named; non-done states fail at once, `uncertain` also prints the cleanup line; verified at web/actions.js:145-160,702)
- agy-plan r1 F5 A filled slice-1 WAV cache skips synthesis and the demo WAVs are missing => fixed (plan: the demo uses `$VERIFY_WAV_DIR/demo`)
- agy-plan r1 F6 `expected_kind` is set only for note and leave, so the `decision`, `share` and `card` turns would trip unsafe_since => fixed (plan: step 2 maps each turn to its kind)
- agy-plan r1 F7 Gap 4 is wrong: writes_enabled is deployment-wide and visible as a 404 on GET /api/actions => fixed (plan: gap 4 dropped, three gaps remain)
- agy-diff r1: 4 findings
- agy-diff r1 F1 send_decision dropped the approve reply, so the card key was lost if the stream missed the result => fixed (standup.sh records `card` from `.action.card.card_key`; the judge falls back to it; test "the stream missed the result")
- agy-diff r1 F2 No offline standup.sh test showed that late cleanup updates pass unsafe_since and the judge => fixed (verify.test.js "late cleanup updates of its own proposals pass, but not a new proposal")
- agy-diff r1 F3 With actions 404, card-created did not say changes are off => fixed (standup.js reports NOT CHECKED "changes are turned off on this deployment"; unit test)
- agy-diff r1 F4 A failed share stop call was reported as "turn incomplete" => fixed (share-stopped reports "decision call failed"; unit test)
