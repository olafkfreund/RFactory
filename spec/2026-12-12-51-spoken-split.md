---
status: approved
issue: 51
intent: intent/2026-12-12-51-spoken-split.md
---

# Spec: Release the speech queue when a lookup cue is cancelled

## Design

Reuse the lookup turn's abort notification in `web/call.js`. For the two lookup waiting cues, wait for either synthesis or cancellation once the cue reaches the front of the speech queue. If cancellation wins, release the queue and discard the late synthesis result or error. Keep the cancellation check immediately before handing audio to the bot. Once handed off, wait for the normal playback acknowledgement.

The two cues already run behind `lookups_enabled`. Keep the sentence splitter, the three-sentence spoken cap, the two-sentence limit per provider in a comparison, and the full single-provider page answer.

## Alternatives rejected

Adding subprocess cancellation to the TTS adapter would involve Piper and eSpeak lifecycle changes. Releasing the queue during synthesis fixes the participant-facing delay. The existing synthesizer timeout still bounds discarded work.

## Risks

Racing the whole speech operation could let a later answer overlap audio already playing. Limit the race to synthesis. Observe late synthesis failures and avoid publishing a voice update from a cue that has been cancelled.

## Verification

- O1: In `web/test/call.test.js`, keep cue synthesis pending when a later question supersedes the lookup. Assert that the new answer reaches playback while the cue is still pending, then settle synthesis and confirm no extra playback. Exercise both late resolution and late rejection.
- O2: Cancel a turn after its cue reaches playback. Assert that the next answer waits for the playback acknowledgement. Run the existing quoted-title, spoken-length and provider comparison assertions.
