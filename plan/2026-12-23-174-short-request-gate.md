---
status: approved
issue: 174
tiers:
  1: "standard — new acceptance logic in bot/run.js's audio path, with real-gate regression tests"
  2: "light — one log line in desktop/runner/lifecycle.js, with the existing boot-failed test extended"
reviewers:
  - codex (plan) # agent-team mode: plan review, because step 1 is standard
  - claude (diff) # agent-team mode: diff review by a fresh agent, not the implementer
files:
  - bot/run.js
  - bot/test/run.test.js
  - bot/test/fixtures/hey-factory-goodbye.wav
  - desktop/runner/lifecycle.js
  - desktop/runner/k8s-lifecycle.test.js
  - deploy/k8s/rfactory-desktops/runner.yaml # post-merge pin, as #136 did (commit 1122235)
  - graphify-out/**
  - plan/2026-12-23-174-short-request-gate.md
dependencies: []
---

# Plan: the bot hears a short request in audio, and a boot failure logs its reason

## Why

- **A short request is dropped in audio listening.**
  - In 2 of 2 live audio runs, "Hey Factory, goodbye!" never reached STT.
  - I replayed the same 16 kHz WAVs offline through the bot's own `SpeechGate` (`@vibeconferencing/calls` 0.1.0-alpha.3). Both goodbye recordings close at about 1.7 s with a speech ratio of 0.35 and give no segment. Longer turns give a ratio of 0.45 or more and pass.
  - The cause: the gate requires `MIN_SPEECH_RATIO` 0.4 over every frame of the segment, including the 300 ms lead-in and the 300 ms trailing padding it adds itself. A short request with a comma pause falls under 0.4, although about 55% of its spoken span is speech.
  - A person saying the same words is dropped the same way.
- **A boot failure loses its reason.** In run r8-platform the runner answered `boot-failed`, and the only log line is `runner: destroy <id> reason=boot-failed` (`desktop/runner/lifecycle.js:38`). The error message is returned to the web (line 358), but the web logs only the code. The cause cannot be found afterwards.

## Proposed outcome

- **O1.** In audio listening, a short spoken request such as "Hey Factory, goodbye" becomes one STT segment.
- **O2.** A short noise (a 200–300 ms click or tone) is still dropped, and the existing segmentation behaviour (joins, echo cut) is unchanged.
- **O3.** A boot failure logs the boot step it failed in (and an HTTP status), never untrusted error text.
- **O4.** A live audio standup's leave turn is heard and ends the call by voice.

## Design

- **A held short request.** The library rule decides what goes out immediately, and that includes partials, which stay unchanged. A rejected segment can still be sent later:
  - `bot/run.js` wraps the library gate in a subclass, `CoreGate`. It overrides only `_close`. Before the library closes a segment that fails its rule, it records `lastCore`: true when the core passes. The core is the frames minus the pre-roll it opened with and minus at most 15 frames (300 ms) of trailing silence. It passes when it is at least 600 ms long with a speech ratio of at least `MIN_SPEECH_RATIO`.
  - `pushAudio` stores that flag on `state.short` when a segment closes without a final. That is the existing short-join record (`bot/run.js:136`).
  - If speech follows within 2 s, the existing join takes the short prefix as today, so "Hey Factory … <pause> … question" stays one segment (`run.test.js:1062`).
  - If no speech follows within 2 s, the short record expires (`bot/run.js:126`). When its core passes, the bot sends the short stretch, taken from the 4 s chunk buffer, as its own segment.
  - The echo cut still clears it (`bot/run.js:175`), so nothing from around the bot's own speech is sent.
  - The send loop moves into one `sendSegment` helper, used by both paths.
  - The library is untouched. `d.SpeechGate` stays injectable.
- **What the earlier draft got wrong.** Codex's plan review (r1, F1) replayed `wake-pause-question.wav`. A plain core rule in `_acceptable` sends the wake word on its own and breaks the join. It also changes partials (F3).
- **The boot error is logged without untrusted text.** The guard's readiness reason can carry an exception message (`desktop/guard/guard.js:257`), so the runner logs no error text at all:
  - `boot` keeps `vm.bootStep`, a fixed word set as each phase starts: `create`, `pod`, `policy`, `guard`, `paused` and `unpause`.
  - `start` passes `{ step, status }` to destroy. `status` is a 3-digit HTTP code only when the message ends in one (`/: (\d{3})$/`).
  - The line reads `runner: destroy <id> reason=boot-failed step=<word>[ status=<nnn>]`.
- **Rejected:**
  - Lowering `MIN_SPEECH_RATIO` globally. It would admit more noise everywhere.
  - Patching `node_modules`. It would be lost on the next npm install.
  - Changing the test to say a longer goodbye. That hides a bug that real people hit.
- **Risk:** slightly more short segments reach STT, such as a short cough with a pause. The 600 ms core minimum and the unchanged ratio bound that. The hearing's wake-word check still rejects anything without "Factory".
- **Deploy.** The bot runs only in the guest disk image (`desktop/guest/agent.nix`), and the runner has its own image. As #136 did, after the merge:
  - `deploy/k3d/import-images.sh image-runner guest-kubevirt-disk-image` from main;
  - pin both digests in `deploy/k8s/rfactory-desktops/runner.yaml` with a commit on main;
  - ArgoCD syncs.

  Post on the agent bus first. The import removes older guest images, so no desktop call may start between the import and the sync.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 a short request becomes one segment | `node --test bot/test/run.test.js` (the goodbye fixture through the real gate) | pre-merge |
| O2 noise still dropped; segmentation unchanged | `node --test bot/test/run.test.js` (200 ms and 300 ms clicks, wake-pause-question still one segment, plus the existing real-gate tests) | pre-merge |
| O3 boot failure logs its step and status, never error text | `node --test desktop/runner/k8s-lifecycle.test.js` (a synthetic secret in the guard reason is absent from the log) | pre-merge |
| O4 live audio standup leave turn heard | `VERIFY_LISTEN=audio xvfb-run -a desktop/verify/standup.sh 6` | post-merge |

## Steps

1. bot/run.js:
   - line 12 (the require) and line 34 (`d.SpeechGate`): add `CoreGate` (it overrides only `_close`) and make it the default;
   - lines 76-96: move the send loop into `sendSegment`;
   - lines 126 and 136: record `core` on `state.short`, and send the held stretch on expiry when `core` is true.

   bot/test/run.test.js near line 1034: the real-gate helper uses the bot's default gate. Add the tests:
   - `hey-factory-goodbye.wav` (copied from the standup's synthetic TTS cache) gives one segment, followed by 3 s of silence;
   - 200 ms and 300 ms clicks give none;
   - `wake-pause-question.wav` is still one segment;
   - an echo cut within 2 s drops the held stretch.

   Verify with `node --test bot/test/run.test.js`.
   Deps: none
   Traps:
   - `_close` resets `_frames`, `_speechFrames` and `_silentRun`, so compute `lastCore` before `super._close()`.
   - Expiry is checked only as frames arrive. Also send a held stretch on `detached`, before the gate is deleted.
   - Do not send it when `closing`.
   Skills: none
2. desktop/runner/lifecycle.js:
   - lines 284-341 (`boot`): set `vm.bootStep` at each phase;
   - lines 32-38 and 355-358: destroy takes optional `{ step, status }` and logs them.

   Extend desktop/runner/k8s-lifecycle.test.js line 117: each stage's step appears in the log, and a guard reason holding a synthetic secret does not. Verify with `node --test desktop/runner/k8s-lifecycle.test.js`.
   Deps: none
   Traps: the timing stage name stays `boot-failed`. Never log `error.message`.
   Skills: none

## Post-merge

1. Post on the agent bus. Then run `deploy/k3d/import-images.sh image-runner guest-kubevirt-disk-image` from main, pin both digests in `deploy/k8s/rfactory-desktops/runner.yaml`, commit on main, and sync. Then confirm the runner pod is Running with the new digest.
2. Run the audio standup and record O4 on #174.

## Tests

- `node --test bot/test/*.test.js desktop/runner/*.test.js`: zero failures.
- The full suite in the verify worktree: 1658 tests, 0 fail.

## Rollback

Revert the commit. Then re-import the images from the previous main and restore the pins in runner.yaml.

## Deviations

1. The held request's audio is copied when it closes, not read from the 4 s chunk buffer when it expires. By expiry the buffer no longer covers a request longer than about 2 s, so its start (the wake word) was lost. The join path uses the copy too. A later short stretch within 2 s, such as a click or the rest of the request, is added to a held request instead of replacing it (diff review r1, F1 and F2).
2. The status regex is `/: ([1-5]\d\d)$/`, stricter than the plan's `/: (\d{3})$/` (diff review r1, F4).
3. A held request grows by merging only while it is at most 25 s long, the same limit as a segment. Beyond that it is released as it is. The join's final path releases a held request it cannot take, instead of dropping it (diff review r2, F1 and F2).
4. The subclass keeps the name `SpeechGate` in `bot/run.js` (it shadows the library import, so `d.SpeechGate` needs no rename). It also overrides `push`, only to record `_lead` (diff review r2, F3).

## Evidence

- 1: `node --test bot/test/run.test.js` → pass 77, fail 0 (goodbye one segment; 200/300 ms clicks dropped; wake-pause-question still one segment; echo cut drops the held request)
- 1 red: `node --test bot/test/run.test.js` against the pre-change bot/run.js → pass 76, fail 1 (the goodbye test)
- 2: `node --test desktop/runner/*.test.js` → pass 138, fail 0 (step words per stage; guard reason holding a synthetic secret absent; `: 422` gives status=422)
- 2 red: `node --test desktop/runner/k8s-lifecycle.test.js` against the pre-change lifecycle.js → the new log test fails
- O3: `node --test desktop/runner/k8s-lifecycle.test.js` → 'a boot failure logs its step and HTTP status, never the error text' passes
- 1: `node --test bot/test/*.test.js` → tests 102, pass 97, fail 0 (main: 99/94/0, same skips)
- 2: `RFACTORY_REQUIRE_BROWSER=1 node --test core/test/*.test.js web/test/*.test.js` (verify worktree) → tests 1658, pass 1657, fail 0, skipped 1
- 1 (deviation 1): `node --test bot/test/run.test.js` → pass 79, fail 0; against the previous run.js → pass 77, fail 2 ('a held request longer than 2 s keeps its start', 'a click within 2 s does not replace a held request')
- 1 (deviation 3): `node --test bot/test/run.test.js` → pass 80, fail 0; against the previous run.js → pass 79, fail 1 ('a held request stops growing at 25 s')
- O1: `node --test bot/test/run.test.js` → 'a short request nothing joins goes out alone after 2 s' passes
- O2: `node --test bot/test/run.test.js` → click, echo-cut and all existing real-gate tests pass; removing the echo-cut clearing makes 2 tests fail

## Review triage

- codex-plan r1: 3 findings
- codex-plan r1 F1 [blocker] a core rule in _acceptable sends the short wake word alone and breaks the wake-pause join (replayed wake-pause-question.wav) => fixed (plan revised: held short stretch sent only on expiry)
- codex-plan r1 F2 [blocker] the guard reason can carry an exception message into the runner log => fixed (plan revised: log a fixed step word and an HTTP code only)
- codex-plan r1 F3 the core rule would also change partials => fixed (plan revised: CoreGate overrides only _close)
- claude-diff r1: 4 findings
- claude-diff r1 F1 [blocker] a held request longer than about 2 s loses its start: it is read from the 4 s buffer at expiry => fixed (deviation 1)
- claude-diff r1 F2 a later rejected stretch within 2 s replaces a held request => fixed (deviation 1)
- claude-diff r1 F3 no test for step=paused => fixed (k8s-lifecycle test pausedAfter case)
- claude-diff r1 F4 status regex differs from the plan => fixed (deviation 2 records it)
- claude-diff r2: 4 findings
- claude-diff r2 F1 [blocker] the held audio has no cap: a request plus clicks every 1.5 s made one 59 s segment => fixed (deviation 3)
- claude-diff r2 F2 a held request the join cannot take (over 25 s) is dropped, not sent => fixed (deviation 3)
- claude-diff r2 F3 the plan says CoreGate overriding only _close; the code keeps the name SpeechGate and also overrides push => fixed (deviation 4 records it)
- claude-diff r2 F4 a held request is released only on the next frame or detach => rejected: the Meet tap streams continuous PCM, and detach releases it; already a plan trap
- claude-diff r3: 3 findings
- claude-diff r3 F1 a rejected stretch held open over about 2 s and merged into a held request loses its uncovered start to zeros => rejected: only that low-ratio stretch is affected, the request itself is kept; noise has no words to lose
- claude-diff r3 F2 on the past-25 s release the next record can overlap the held request's trailing silence by up to 280 ms => rejected: silence only, no speech duplicated
- claude-diff r3 F3 a second 'attached' for a live stream drops a held request => rejected: pre-existing for the short-join record; no provider is known to reuse a live stream hint
