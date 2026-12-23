---
status: approved
issue: 166
coders:
  1: codex # small tricky logic (promise-chain tail, stop and leave paths); independent: passes web/test/call.test.js alone
  2: codex # independent of step 1 (works on recorded events); the same coder keeps agy free as the diff reviewer
tiers:
  1: "standard — local new logic in web/call.js's speech queue, with regression tests in web/test/call.test.js"
  2: "standard — new settle rule in the standup harness, with regression tests in desktop/verify"
reviewers:
  - codex (plan) # agent-team mode: plan review, because both steps are standard
  - agy (diff) # agent-team mode: diff review by the provider that did not implement
files:
  - web/call.js
  - web/test/call.test.js
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - desktop/verify/callevents.js
  - desktop/verify/verify.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-23-166-speech-end-event.md
dependencies: []
---

# Plan: the call event stream says when the bot stops speaking

## Why

- The call event stream (`GET /api/call/events`) reports an `answer`, but not when the bot has finished speaking it.
- Scripted guests guess. `desktop/verify/standup.js` `speechPause` (lines 64-68) waits 3 s + 1 s per 12 characters, or 8 s + 1 s per 8 characters in audio mode (#173). A wrong guess either talks over the bot, and audio mode then drops the guest's words in the echo cut, or wastes up to 90 s per turn.
- Live evidence (lead, audio standup r10 on prod, 2026-12-23 19:09): 36 PASS, 1 FAIL `standup-followup-heard: no question`.
  - The follow-up was spoken 42 s after a 237-character answer event. That answer takes 28.2 s to speak (piper en_US-ljspeech-medium, measured), and playback starts some seconds after the answer event, so the 38 s pause from #173 is not reliably enough.
  - STT got a 2.56 s turn but no question followed. The same WAV gives "Hay factory, in which of those is the oldest." locally; most likely the echo cut (`bot/run.js:503`, playback end + 800 ms) clipped the wake word.
- The web already knows the end: the bot sends `{type:'spoke',seq,result}` per sentence (`bot/run.js:505`) and `web/call.js:957-959` resolves on it. It just never reaches the stream.

## Proposed outcome

- **O1.** The call event stream carries `{type:'speech',state:'speaking'}` when the bot's speech queue becomes busy and `{type:'speech',state:'idle'}` when it drains. The event has no text. `idle` carries `result` (`done`, `cancelled` or `failed`) for the last utterance.
- **O2.** A stream opened during a call gets the latest `speech` state in the replay. Nothing is emitted or replayed after the call stops.
- **O3.** For a matched answer or note, the standup harness ends the turn 2 s after the `idle` that follows it. It keeps the length-based pause only when the turn shows no bot speech before that pause runs out.
- **O4.** The standup report scores `standup-audible` from the `idle` results instead of `NOT CHECKED`, when the stream has `speech` events.
- **O5.** A live standup run shows `speech` events, and its turns settle on them.

## Design

- **One call-wide state, not one event per answer.** All speech goes through `queueSpeech` (`web/call.js:303-307`), a serial chain on `c.speech`. A guest needs to know when that queue is empty, so the event reports the queue:
  - `queueSpeech` emits `speaking` when it queues speech while `c.speaking` is false, and sets the flag.
  - When the chain's current tail settles, it emits `idle` and clears the flag. "Current tail" means `c.speech` is still the promise this call to `queueSpeech` stored.
  - Both emits happen only while `call === c && !c.closed`.
  - `idle` carries `result`, so a harness can tell played speech from cancelled speech (the lead asked for `standup-audible` to be scored). `say` (`web/call.js:286-301`) returns it: the last sentence's `spoke` result, `failed` on a synthesis error, `cancelled` when it returns before playing anything. The tail passes the value on.
  - `speaking` therefore covers synthesis and the gaps between sentences. `idle` also follows a cancelled or failed utterance, and an utterance with no speakable text gives a `speaking`/`idle` pair with no audio. The docs say so.
- **Why the tail and not a counter** (Codex). A spoken leave replaces the chain (`web/call.js:808`, `c.speech = Promise.resolve()`), while an old utterance may still wait on a slow synthesis. A counter would stay above zero until that old utterance settles. The tail check ignores the old chain: the farewell is the new tail, and its end gives `idle`.
- **Ordering the harness relies on.** Every `answer` is emitted in the same tick, just before its `queueSpeech` call (`web/call.js:505-507`, `535-536`, `575-576`, `589-590`, `792-793`). A `notes` event comes from `notes.note` at line 632, and line 640 queues the confirmation with no `await` between. So an `idle` that comes after the reply in the stream means the reply's speech has ended.
  - A "One moment." cue (line 560) may still play when the answer arrives. Then no second `speaking` follows the answer, only the `idle`.
- **Replay.** `speech` joins the replayed types at `web/call.js:78`. `current.clear()` at stop (line 268) and the `c.closed` guard keep a late completion from putting it back.
- **No switch.** The event is additive. `web/public/app.js` ignores unknown types (lines 1487-1525). `web/server.js` filters only some notes and action events (lines 607-615), so a `speech` event reaches the stream and the file is untouched. The bot (`bot/run.js`) is untouched too.
- **Harness rule** (`settle` in `desktop/verify/standup.js:98-102`), the same for the live `state` command and the recorded `judge`. It uses stream positions and `received_at` only, and an event that arrives after a decision time cannot change the decision (plan review F2):
  - Terms: the reply is the matched `answer` or `notes` event. `P` is the reply's time plus `speechPause` (today's pause). `C` is the reply's time plus the cap (90 s audio, 60 s platform).
  1. **No sign of speech before `P`: today's behaviour.** A sign of speech is a `speech` event received before `P` that is either an `idle` after the reply, or a `speaking` anywhere in the turn's window with no `idle` between it and the reply. Without one, the turn is done at `P` with today's pause. That covers an older server and a reply that is not spoken.
  2. **Otherwise, wait for `idle`.** Take each `idle` after the reply that was received before `C`, in order. Skip it when a `speaking` event follows it less than 2 s later. Otherwise the turn is done 2 s after that `idle`, with pause 2.
  3. **Otherwise, fail at `C`** with `bot still speaking`. An `idle` received at or after `C` does not count.
  - The 2 s tail covers the bot's 800 ms echo-cut tail (`bot/run.js:503`) plus delivery, and matches the people test's "finished speaking, plus 2 s" (`docs/multi-participant-test.md:58`).
  - Known limit: speech that began before the turn's window and gives no event before `P` (a card watch speaking across turns) falls under rule 1, as today.
  - **`standup-audible`** (`desktop/verify/standup.js:257`, today `NOT CHECKED: stream has no end-of-speech event`): PASS when every answered ask turn settled on an `idle` with `result: 'done'`; FAIL naming the first turn whose `idle` has another result or that failed with `bot still speaking`; `NOT CHECKED` as today when no scored turn has a `speech` event. It proves playback into the call ran to the end, not that Meet delivered it; the doc says so.
  - `ambiguous_pause` in `desktop/verify/standup.sh` keeps the length estimate (see Rejected).
- **Suggestions, and what I took.**
  - Codex: keep the call-wide state; tie `idle` to the current chain tail; suppress after `c.closed`; accept only an `idle` after the reply by stream position; restart the tail when speech starts again inside it; fail at the cap instead of starting the next speaker; share the rule with `ambiguous_pause` in `standup.sh`. **Taken:** all but the last.
  - agy: same event shape (it noted the bot-to-web `speech` message at `web/call.js:945` is another channel, so no clash); look at the whole turn window for a `speaking` that started before the answer; use the first qualifying `idle` so a late `speaking` in a recorded window does not undo a finished turn; update the `standup-audible` reason; resolve `done` at the cap; skip the `speaking` event for empty text. **Taken:** the first four. Rule 2 satisfies both "first idle" and Codex's restart.
- **Rejected:**
  - A per-utterance id on `answer` and a matching end event. It changes the `answer` event that #165 also works near, and a guest still has to wait for the cue and any watch speech.
  - Emitting from `bot/run.js`. The web already has the acknowledgement; a second path adds a guest image rebuild.
  - Changing `ambiguous_pause` (`desktop/verify/standup.sh:268-287`) (Codex). It is an error-path pause, it keeps working on the length estimate, and #165 edits `standup.sh` in this wave.
  - `done` at the cap (agy). Starting the next speaker over a bot that still speaks is the failure this issue is about, so the turn says so.
  - A guard against the empty-text pair (agy). It would tokenise each text twice; the pair is harmless and documented.
- **Risks:**
  - If an `idle` never comes although speech ended, a turn fails with `bot still speaking` where it passed before. Step 1's tests cover the cancel, failure, stop and leave paths to bound that.
  - `spoke` reports the end of playback into the call, not that people heard it. `standup-audible` and the doc say "played to the end", not "heard".
  - O4 was added after plan review r1 on the lead's request and has not been reviewed; the diff review covers it.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The stream carries `speech` `speaking` when the queue becomes busy and `idle` when it drains, with no text | `cd web && node --test test/call.test.js` (step 1 tests) | pre-merge |
| O2 A stream opened during a call gets the latest `speech` state, and nothing is emitted or replayed after stop | `cd web && node --test test/call.test.js` (replay and stop tests) | pre-merge |
| O3 For a matched answer or note the harness ends the turn 2 s after the `idle` that follows it, and keeps the length-based pause only when the turn shows no bot speech before that pause runs out | `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` | pre-merge |
| O4 The standup report scores `standup-audible` from the `idle` results when the stream has `speech` events | `node --test desktop/verify/standup.test.js` (audible tests) | pre-merge |
| O5 A live standup run shows `speech` events and its turns settle on them | the lead's live audio run after the web deploy: the kept events hold `speech` lines, and for at least one turn the run log's `ended_at` is 2 s or more after the `idle` that follows the reply and earlier than the reply time plus `speechPause`; a run with no such turn is inconclusive | post-merge |

## Steps

1. `web/call.js:78`, `:303-307`, `:1006`; `web/test/call.test.js`: emit the `speech` state from the speech queue → verify by `cd web && node --test test/call.test.js`
   - Line 78: add `'speech'` to the replayed types.
   - Line 1006: add `speaking: false` to the call object.
   - Lines 303-307, `queueSpeech`: when `call === c && !c.closed && !c.speaking`, set `c.speaking = true` and `emit({ type: 'speech', state: 'speaking' })` before chaining. After storing the new `c.speech` as `tail`, add `tail.then(() => { ... })` that emits `{ type: 'speech', state: 'idle' }` and clears the flag only when `c.speech === tail && c.speaking && call === c && !c.closed`. Keep the returned promise (`playing`) as it is.
   - Lines 286-301, `say`: return the result described in `## Design` (`done`, `cancelled` or `failed`); the tail puts it on the `idle` event as `result`. No caller uses `say`'s return value today. Change nothing else in the file.
   - Tests, written first and seen to fail (no `speech` event today):
     - one answer: `speaking` before the `speak` message is acknowledged, `idle` after the last `spoke`; `speaking` has only `type` and `state`, `idle` adds `result: 'done'`;
     - a held cue plus a multi-sentence answer: exactly one `speaking` and one `idle`, the `idle` after the final acknowledgement;
     - `manager.current()` holds `speaking` while busy, `idle` after the drain, and no `speech` after stop;
     - a synthesis error ends in `idle` with `result: 'failed'`, a cancelled watch playback in `idle` with `result: 'cancelled'`;
     - a stop during speech emits no `speech` event after `state: stopped`, and a new call starts without one;
     - a spoken leave with the old utterance's synthesis still pending: no `idle` before the farewell ends, one after it or none once the call closed, and the old synthesis resolving later emits nothing.
   Deps: none
   Traps: run `graphify query "<question>"` before grepping or reading source. Run `npm ci` in `core/` and `web/` first; do not set `NODE_PATH`. `web/call.js` line 945 handles a bot message also named `speech`; that is the child channel, leave it. #165 edits `web/server.js` and `web/call.js` in parallel: touch only the three places named. Browser tests need `RF_TEST_CHROME=$(readlink -f $(command -v chromium))`.
   Skills: none
2. `desktop/verify/standup.js:98-102` and `:257`; `desktop/verify/callevents.js:19-42`; `desktop/verify/standup.test.js`; `desktop/verify/verify.test.js`; `docs/multi-participant-test.md:151-152`: the harness waits for `idle` → verify by `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js`
   - `settle(event)` in `evaluate` applies the three-part harness rule from `## Design` (terms `P` and `C` included), using the turn's `events`, each event's `received_at` and `now`. The tail is one constant, 2 s. The `readerAlive` check stays for every pending result. `speechPause` and its export stay unchanged for rule 1 and for `standup.sh`.
   - `standup-audible` (line 257): score it as `## Design` says. `evaluate` returns the settling `idle` in its result so `reportRun` can read it.
   - `callevents.js` `filter`: in timings mode a `speech` event keeps `state` when it is `speaking` or `idle`, `result` when it is `done`, `cancelled` or `failed`, and nothing else.
   - Docs line 151: take "whether the answers were audible" out of the `NOT CHECKED` list and say what `standup-audible` proves (played to the end, not heard).
   - Docs, after line 152: one bullet saying the stream's `speech` events mark when the bot's speech queue is busy (`speaking`, which includes synthesis) and empty (`idle`, also after a cancelled or failed utterance), and that the harness starts the next speaker 2 s after the `idle` following a reply.
   - Tests, written first and seen to fail:
     - both modes: a long answer, `speaking` before the answer and `idle` 4 s after it: pending at idle + 1999 ms, `done 2` at idle + 2000 ms, in `turnState` and in `judge`;
     - a note turn settles the same way;
     - an `idle` before the reply does not count;
     - a `speaking` 1 s after the `idle` restarts the wait; a `speaking` 3 s after it does not undo a finished turn in `judge`;
     - `speaking` with no `idle`: pending past `speechPause`, `failed bot still speaking` at the cap (60 s platform, 90 s audio);
     - an `idle` 1 ms after the cap, present only in the longer recorded window: `judge` still reports `bot still speaking`, as the live `state` did; an `idle` 1 s before the cap gives `done 2` at 1 s after the cap;
     - no `speech` events: the existing `speechPause` timings, unchanged; a first `speaking` received after `P`, present in the recorded window, does not undo that result in `judge`;
     - only an `idle` before the reply (a greeting or a drained cue): the `speechPause` timing;
     - reader exit while waiting for `idle` or inside the tail: `failed event reader exited`;
     - `standup-audible`: PASS when every answered turn's `idle` has `result: 'done'`; FAIL naming the turn for `result: 'cancelled'` and for `bot still speaking`; `NOT CHECKED` for a run without `speech` events;
     - `filter({ type: 'speech', state: 'idle', result: 'done', text: 'x' })` in timings mode gives `received_at`, `type`, `state` and `result` only; an unknown state or result is dropped.
   - After both steps the manager runs `graphify update .` once (`graphify-out/**`).
   Deps: none (it runs on recorded events; O5 needs step 1 deployed)
   Traps: run `graphify query "<question>"` before grepping or reading source. Do not edit `desktop/verify/standup.sh` (#165 does). Existing `speechPause` tests (`standup.test.js:360-367`) must pass unchanged.
   Skills: none

## Post-merge

1. Lead: bump the web image in factory-gitops (merges only push images) and confirm the pod runs the new sha.
2. Lead: run one live standup (`desktop/verify/standup.sh`, audio mode). Check O5 as its `Done when` row says: `speech` lines in the kept events, and a turn whose `ended_at` in the run log is 2 s or more after the `idle` following its reply and before the reply time plus `speechPause`. The report should also show `standup-audible` scored, and the r10 failure (`standup-followup-heard: no question`) should not recur. Delete the kept events afterwards, as the test doc says.

## Tests

- `cd core && npm ci && cd ../web && npm ci` once in the worktree.
- `cd web && node --test test/call.test.js` → all pass, including the new `speech` tests.
- `cd web && node --test` → no new failure (the timeout tests in `core/test/github-web.test.js` are known flaky and are not part of this run).
- `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` → all pass.
- Red runs: each step's new tests fail against a scratch copy of the pre-step sources.

## Rollback

Revert the PR. The event is additive: an older harness ignores it, and the new harness falls back to `speechPause` on a server without it.

## Open questions

- **Should the event sit behind a switch?** Recommended: no. It is additive, carries no text, and the page ignores it.
- **Should the call page show "speaking"?** Recommended: not in this slice. The issue asks for the event; a page indicator can follow if someone wants it.
- **Should a turn fail when the bot still speaks at the cap?** Recommended: yes (`bot still speaking`). The alternative starts the next speaker over the bot.
- **Is step 1 `heavy` (concurrency)?** The plan review (F4) says yes, because the order of promise completions decides the queue state. Recommended: no, keep `standard`. It is ordering inside one single-threaded event loop, with no shared state across processes, and deterministic tests with a fake bot check every path; #174's timer logic in `bot/run.js` was graded the same way. Step 1 still gets a red run. If the owner reads the rubric the other way, the task needs an intent and a spec before coding.

## Deviations

- The stream event is named `bot-speech`, not `speech` (lead's request after approval): the bot already sends an inbound child message named `speech` (`web/call.js:945`), and two meanings of one name are confusable in logs and code. State and result values are as planned.
- `standup-audible` is `NOT CHECKED: no answered turn` when the run has `bot-speech` events but no scored ask was answered (agy diff review F1). The plan named `NOT CHECKED` only for a run without the events.
- The manager made three small edits on top of the coder's work: `say` returns `cancelled` when an answer is cut between sentences (the coder returned the last sentence's result); the doc keeps "only a person can judge it"; and the two agy fixes.

## Evidence

- 1: `cd web && node --test test/call.test.js` → tests 176, pass 176, fail 0
- 1: `cd web && node --test` → tests 933, pass 933, fail 0
- 1: pre-step `web/call.js` with the new tests, `cd web && node --test test/call.test.js` → tests 176, pass 169, fail 7 (the six `bot speech`/replay tests and the watch-cancel test)
- 2: `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` → tests 128, pass 128, fail 0
- 2: pre-step `standup.js` and `callevents.js` with the new tests, same command → tests 128, pass 119, fail 9
- O1: `cd web && node --test test/call.test.js` → pass 176, fail 0
- O2: `cd web && node --test test/call.test.js` → pass 176, fail 0 (replay and stop tests)
- O3: `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` → pass 128, fail 0
- O4: `node --test desktop/verify/standup.test.js` → pass, including `standup-audible scores playback for answered asks`

## Review triage

- codex-plan r1: 5 findings
- codex-plan r1 F1 [blocker] O4 asks for `done 2`, which the run log and `judge` do not save (`standup.sh:310`, `:323`) => fixed (plan/2026-12-23-166-speech-end-event.md)
- codex-plan r1 F2 [blocker] a late `idle` in the longer recorded window can reverse the live cap failure in `judge`; the same for the length pause before a first `speaking` => fixed (plan/2026-12-23-166-speech-end-event.md)
- codex-plan r1 F3 O3 gives two different conditions for the fallback => fixed (plan/2026-12-23-166-speech-end-event.md)
- codex-plan r1 F4 step 1 is a concurrency change, so the tier should be heavy => rejected: single-threaded promise ordering with deterministic tests, graded like #174; raised as an open question for the owner
- codex-plan r1 F5 no step owns the graph refresh => fixed (plan/2026-12-23-166-speech-end-event.md)
- agy-diff r1: 2 findings
- agy-diff r1 F1 `standup-audible` can PASS when no scored ask was answered (`desktop/verify/standup.js`) => fixed (desktop/verify/standup.js)
- agy-diff r1 F2 the "speaking 3 s after idle" test ended before the late event was visible, so it did not test the recorded window => fixed (desktop/verify/standup.test.js)
