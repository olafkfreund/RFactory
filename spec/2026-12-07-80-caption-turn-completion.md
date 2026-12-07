---
status: approved
issue: 80
intent: intent/2026-12-07-80-caption-turn-completion.md
---

# Spec: Recover complete commands and dismiss the captions dialog in Meet

## Design

### Recover a move request when Meet finishes transcribing it

In `core/src/call/hearing.js`, add a narrow exception to the replay logic for Meet captions. A direct card move that ends at the card reference, such as `move card fct 16`, or at a dangling `to`, is incomplete. Keep the addressed slot eligible for a caption update after the normal quiet window. Skip dispatching the fragment or adding it to the dispatched-text history. A block that never supplies a destination produces no proposal.

When the same addressed slot becomes complete, pass it to the existing action path in `web/call.js` and `web/actions.js`. The first dispatched complete move consumes the slot's opportunity to propose a move. Repeat deliveries, punctuation changes, and later move revisions in that slot produce no second move. A separate valid wake or an addressed fresh block follows the existing new-request rules. Preserve handling for other requests, wake boundaries, the bot's own speech, and own transcription.

The existing caption-aware action parser and validation own the target and destination. The hearing layer makes no target substitutions and infers no missing destination. Preserve the project binding, proposal hash, approval, approval-time validation, and CFactory's investigation-card guard.

### Dismiss a uniquely identified captions dialog after admission

In the existing watcher in `bot/run.js`, identify a visible Captions and translation dialog by its accessible name or its visible title, with case and whitespace normalization. Both routes may identify the same element. Click only if they identify one dialog and that dialog contains one visible, enabled button with a recognised close or dismiss name. A missing or ambiguous target results in no click.

Preserve the post-admission, Meet captions-only boundary and the 2.5-second grace period. Apply that period to the same dialog and control. If either disappears or changes, restart the observation. Recheck call state and the unique dialog and control before clicking. Keep the existing poll and stop behavior. Leave captions toggles, admission controls, and unrelated dialogs alone.

## Alternatives rejected

- Reprocessing every caption extension could queue duplicate proposals. Delaying all utterances increases latency and can still miss a late correction.
- Guessing the card key or destination from a fragment can select the wrong project card.
- Pressing Escape, clicking outside the dialog, or using a page-level close button can interfere with unrelated controls.

## Risks

- An overly broad incomplete-move rule can swallow supported move forms. Verify normal complete commands and existing caption-tolerant inputs alongside the recovery case.
- A popup that keeps replacing its controls may outlast the watcher grace period. Report missing or ambiguous controls as such in the test evidence. The Chromium fixture does not establish which dialog variant appears on hosted Meet.

## Verification

- In a disposable microVM, replay one caption block with `move card fct 16` and then `move card fct 161 to ready` across the quiet window. Give the complete key to an ordinary synthetic card. Confirm zero proposals for the fragment, one pending proposal for the completion, no duplicate after replay or revision, and no write before approval. Cover a dangling `to`, a new wake, unresolved and out-of-scope targets, and own transcription.
- Drive the watcher against Chromium fixtures for a visible title, an accessible name without visible title text, and a dialog without a safe control. Cover ambiguity, disabled and hidden controls, short-lived and replaced dialogs, pre-admission behavior, stopping the call, and non-Meet or audio modes. Assert that the caption toggle and unrelated dialogs are untouched.
- Run the affected hearing, call, action and bot suites. For a separately authorised live acceptance run, check the spoken repository alias, the ordinary-card pending move, and the board-share request. If the dialog never appears, record it as unobserved. Leave proposals unapproved.
