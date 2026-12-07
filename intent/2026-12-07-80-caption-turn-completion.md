---
status: approved
issue: 80
author: "olafkfreund"
---

# Intent: Recover complete commands and dismiss the captions dialog in Meet

## Problem

On December 7, Factory heard a move request as `move card fct 16` and refused it. A later attempt reached the action path as `move card fct 161 to ready`. CFactory then applied its intentional investigation-card guard. FCT-161 is unsuitable as the acceptance fixture for an ordinary card move.

In a disposable microVM, a complete caption in the same block was ignored after a shorter version had already been dispatched. A fresh block reached the action path. The Chromium fixture also showed that the dialog watcher dismissed a visible captions title with a close button, but left the dialog open when the same title was exposed only as an accessible name.

## Proposed outcome

- A caption block that first exposes an incomplete card-move command and then a complete one gives the complete command a chance to reach the existing proposal flow. A finalized command creates at most one pending proposal. An incomplete or ambiguous target cannot change a card.
- After admission in Meet captions mode, Factory dismisses a visible Captions and translation dialog when it can identify the dialog and a safe close or dismiss control. If the dialog has no safe control, the test reports that limitation and Factory leaves unrelated controls alone.
- The disposable microVM checks reproduce the original failures and demonstrate the corrected behavior, including a pending proposal for an ordinary disposable card. The later live check observes the proposal without approving it and distinguishes what was exercised from what was unavailable.

## Affected users and systems

Factory callers and approvers using Meet captions. The work concerns RFactory caption turn handling and the post-admission watcher. The CFactory investigation-card guard stays in place.

## Constraints

- Preserve project scope, target validation, approval requirements, and protection against repeated or self-triggered requests.
- Preserve own-transcription behavior and the existing wake-word boundaries.
- Leave admission controls, caption toggles, and unrelated dialogs alone. Use Chromium fixtures in a disposable microVM before seeking any fresh hosted acceptance run.
- Use an ordinary disposable card for the move check. A hosted test does not approve any action or dispatch work.

## Open questions

None for this intent. The spec will define the handling of late caption corrections and the scope of the safe dialog control.
