---
status: draft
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
- **O3.** A boot failure logs its error message in the runner's destroy line.
- **O4.** A live audio standup's leave turn is heard and ends the call by voice.

## Design

- **Speech ratio without padding.** `bot/run.js` wraps the library gate in a subclass, `CoreGate`:
  - `push` records how many pre-roll frames the segment opened with (`_frames.length - 1` right after it opens).
  - `_acceptable()` returns true when the library rule passes. Otherwise it judges the core: the frames minus the lead-in and minus at most 300 ms (15 frames) of trailing silence. The core passes when it is at least 600 ms and its speech ratio is at least `MIN_SPEECH_RATIO`.
  - The library is untouched. `d.SpeechGate` stays injectable, so the tests can still pass a fake.
  - Prototype result:
    - `leave` and `p2-leave` now give segments of 1700 ms and 1760 ms;
    - `followup` and `note` are unchanged;
    - a 200 ms click is still dropped.
- **The boot error is logged.** `start` passes `error.message` to `destroy(id, 'boot-failed', message)`, and destroy appends ` error=<message>` to its one line. The messages are Kubernetes status texts and step names, with no secrets: the k8s client builds them from the HTTP status and the path.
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
| O2 noise still dropped; segmentation unchanged | `node --test bot/test/run.test.js` (click case plus the existing real-gate tests) | pre-merge |
| O3 boot failure logs its reason | `node --test desktop/runner/k8s-lifecycle.test.js` | pre-merge |
| O4 live audio standup leave turn heard | `VERIFY_LISTEN=audio xvfb-run -a desktop/verify/standup.sh 6` | post-merge |

## Steps

1. bot/run.js around line 12 (the `SpeechGate` require) and line 34 (`d.SpeechGate`): add `CoreGate` and use it as the default. Then bot/test/run.test.js near line 1034 (`realGate`): the real-gate helper uses the bot's default gate. Add the tests:
   - `hey-factory-goodbye.wav` (copied from the standup's synthetic TTS cache) gives one segment;
   - a 200 ms click gives none;
   - every existing real-gate test still passes.

   Verify with `node --test bot/test/run.test.js`.
   Deps: none
   Traps: `_close` calls `_acceptable()` before it resets `_silentRun`, so the trailing silence is still counted there. Keep the `short`-join logic as it is (`bot/run.js:76-90`). Export `CoreGate` from run.js only if the test needs it.
   Skills: none
2. desktop/runner/lifecycle.js lines 32-38 and 355-358: destroy takes an optional message and logs ` error=<message>` (at most 200 characters, newlines replaced). Extend desktop/runner/k8s-lifecycle.test.js line 117 to check the log line. Verify with `node --test desktop/runner/k8s-lifecycle.test.js`.
   Deps: none
   Traps: the timing stage name stays `boot-failed`.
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

None yet.

## Evidence

## Review triage
