---
status: approved
issue: 51
spec: spec/2026-12-12-51-spoken-split.md
coders:
  1: codex # Independent change with a regression check in the existing call suite.
tiers:
  1: "heavy — changes cancellation while speech synthesis and playback are in flight"
reviewers:
  - codex # Check queue ordering across lookup cancellation and playback acknowledgement.
  - agy # Check the deferred synthesis tests and handling of late completion and rejection.
files:
  - web/call.js
  - web/test/call.test.js
  - plan/2026-12-12-51-spoken-split.md
dependencies: []
---

# Plan: Release the speech queue when a lookup cue is cancelled

PR #105 is already on upstream main. Take the cancelled-cue follow-up recorded in [the original #51 plan](2026-11-26-51-in-call-agents.md#deviations). Keep this worktree's assigned slug for the drafts.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 After a lookup cue is cancelled during synthesis, the next answer can start playing before that synthesis finishes, and the cancelled cue never plays. | Deferred synthesis checks in the call suite | pre-merge |
| O2 A cue already playing finishes before the next answer starts, and spoken lookup answers keep their existing length limit. | Playback acknowledgement, spoken-cap and comparison checks in the call suite | pre-merge |

## Steps

1. In `web/test/call.test.js:1818–1832`, extend the deferred “One moment.” fixture into a test named `a cancelled lookup cue releases the speech queue during synthesis`. Confirm synthesis has started, supersede the lookup with a later caption, and assert that the later answer is handed to the bot before settling the deferred synthesis. Check late resolution and rejection for extra playback or a speech failure. Before the fix, run `node --test --test-name-pattern='a cancelled lookup cue releases the speech queue during synthesis' web/test/call.test.js` and record the assertion failure. Cover a cue already handed to the bot by withholding its playback acknowledgement until the later answer has been queued. In `web/call.js:278–300,389–408`, pass the existing lookup abort notification only for the two waiting cues and race only the synthesis wait against it. Release the queue when cancellation wins, observe any late synthesis rejection, and apply voice updates only for the current, uncancelled cue. Preserve the pre-playback cancellation check and wait for the bot acknowledgement once playback starts. Verify with `node --test web/test/call.test.js`.
   Add two more red-first cases from the Codex plan review. (a) `stop and spoken leave discard a cue still synthesizing`: with cue synthesis deferred, Stop releases waiters and the deferred audio, settled afterwards, reaches no bot; spoken leave plays "Leaving now." without settling the old cue, and settling the old cue after a replacement project call starts gives neither call its audio. (b) `a discarded cue cannot publish a voice change`: a mutable fake voice changes only when the discarded cue resolves, after the replacement answer reaches the bot; assert neither emitted events nor the replayed voice change. Move the voice publication in `web/call.js:282–290` behind the cancellation check.
   Deps: none.
   Traps: Keep lookup timers, endpoint revocation, result accounting and the existing `lookups_enabled` path. Keep normal speech and watch playback serialized. Preserve the sentence splitter and current answer limits. Keep the TTS timeout for discarded synthesis.

## Post-merge

The regression is covered by the local call suite. No dedicated live check is required.

## Tests

- Before changing production code, run the focused command above. The later answer should be absent while the cancelled cue's synthesis is pending.
- Run `node --test web/test/call.test.js`. The queue, playback, provider comparison and spoken-length checks should all pass.

## Rollback

Revert the cue cancellation change and its regression assertions together.

## Deviations

The Codex diff review found that a cancelled cue could switch the shared TTS adapter to eSpeak while a replacement answer was still rendering in Piper. Step 1 now also changes `web/tts.js` to return the producing voice with each WAV. The call manager publishes that voice after checking cancellation. Updated the TTS and call tests and the boundary, meeting-browser and server fixtures for the new result shape.

## Evidence

- 1 red: `node --test --test-name-pattern='a cancelled lookup cue releases the speech queue during synthesis' web/test/call.test.js` → 1 failed. The bot received no speech while the replacement answer was expected.
- 1 red: `node --test --test-name-pattern='a cancelled lookup cue|stop and spoken leave discard|a discarded cue cannot' web/test/call.test.js` → 3 failed, 1 passed. The replacement answer was delayed and the discarded voice was published during Stop and after supersession. Playback acknowledgement passed.
- 1: `node --test web/test/call.test.js` → 154 passed, 0 failed.
- O1: `node --test web/test/call.test.js` → Deferred cue resolution and rejection both allowed the replacement answer through without late playback.
- O2: `node --test web/test/call.test.js` → Playback acknowledgement, spoken-length and provider comparison tests passed.

- 1 red: `node --test --test-name-pattern='a replacement answer keeps its Piper voice' web/test/call.test.js` → 1 failed on f0a74a1. The replacement answer reported espeak-ng instead of piper:test.
- 1: `node --test web/test/call.test.js` → 155 passed, including the overlapping fallback regression.
- 1: `RF_TEST_CHROME=/run/current-system/sw/bin/chromium node --test web/test/{tts,boundary,meeting-browser,server}.test.js` → 97 passed, 0 skipped.

## Review triage

- Codex plan review: two P2 verification gaps (Stop/leave with synthesis in flight; voice publication from a discarded cue). Both added to step 1 by the lead before approval.

Pending review.
