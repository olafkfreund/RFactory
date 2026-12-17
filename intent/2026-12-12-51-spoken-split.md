---
status: approved
issue: 51
author: olafkfreund
---

# Intent: Release the speech queue when a lookup cue is cancelled

## Problem

When a lookup is superseded while “One moment.” or “Still looking.” is being synthesized, the next answer waits for synthesis that can no longer produce playable audio. The original #51 plan recorded this delay in its deferred review findings. PR #105 already fixed the quoted and bracketed sentence split on upstream main.

## Proposed outcome

- **O1.** After a lookup cue is cancelled during synthesis, the next answer can start playing before that synthesis finishes, and the cancelled cue never plays.
- **O2.** A cue already playing finishes before the next answer starts, and spoken lookup answers keep their existing length limit.

## Affected users and systems

Meeting participants who ask spoken questions in calls with lookups enabled, and the web call manager that queues their audio.

## Constraints

Use the existing lookups switch and turn cancellation. Keep speech playback serial, keep the current sentence limits, and leave the full single-provider answer on the page.

## Open questions

None.
