---
status: approved
issue: 190
author: olafkfreund
---

# Intent: show the raw caption text the hearing receives, for test projects only

## Problem

In Meet captions (platform) mode, the first word after the wake was lost twice in a row on 2026-12-23:

- "Hey Factory, action item for Dev: update the runbook by Friday." became the question "item for Dev. Update the runbook by Friday." (r13, sha-6194b21). Without "action", the note rule failed and the bot answered a question.
- "Hey Factory, share the board." became the question "the board." (demo run, sha-a60ab46). The share never started.

Nobody can see the caption text the hearing received. Captions mode logs only counts (`captions heard ms=… lines=…`). #185's `hearing_capture` covers audio mode only. So we cannot tell whether Meet dropped the word, or whether the hearing lost it when it took the text after the wake.

An offline check of `core/src/call/hearing.js` against the caption sequences in the issue found no code path that drops the first word: the dispatched text always starts right after the wake match. That points at the caption text itself, but only the live text can show it.

## Proposed outcome

- **O1.** With `hearing_capture: true` on the call's project, a captions-mode call emits one `heard` event each time a caption block that holds the wake settles (the hearing's quiet-window scan), never per partial update. The event has the block id, the block's full text (redacted, then cut to 300 characters), whether the scan dispatched a request, and the remainder after each wake (redacted, then cut).
- **O2.** With the switch absent or false, or with no project, a captions call emits no `heard` event. Audio-mode `heard` events are unchanged.
- **O3.** The hearing reports one scan per settle of a woken block, with the full text and the remainders. It reports none for partial updates within the quiet window, for the bot's own captions, or for blocks with no wake.
- **O4.** `callevents.js` timings mode never keeps a `heard` event's text or remainders. `--full` keeps them.
- **O5.** On the next live captions run on the synthetic test project, the lead reads the woken block's raw caption text and its remainder. That settles whether Meet or the hearing drops the word.

## Affected users and systems

- `core/src/call/hearing.js` (a new optional scan callback; no rule change)
- `web/call.js` (the capture flag and the emit)
- `desktop/verify/callevents.js` (tests only), `docs/hearing.md`
- Test projects with `hearing_capture: true`. Production projects without the switch see no change.

## Constraints

- Same privacy gate as #185: default off, per project, boolean only. Redact first, then cut. No replay to later streams, no log line, no audio kept.
- No change to wake, dispatch or dedupe behaviour.
- Narrow edits in `web/call.js`: #165 and #166 touch nearby event code in this wave.
- No live calls by the team. The lead runs O5.

## Open questions

- Should the event fire for caption blocks with no wake? Recommended: no. Such blocks never start a hearing timer, and both failures came from a woken block. A split row ("Hey Factory, share" | "the board.") still shows in the woken half.
- The offline check found an adjacent hearing defect. When a caption partial ("Hey Factory, share") stays quiet past the 1.5 s window, it is dispatched as a question, and the completed request ("… share the board.") is then suppressed by the per-slot dedupe. It loses the whole request, not the first word, so it does not explain #190. Recommended: a separate issue (the lead files it). Changing the dedupe risks double answers and needs its own design.
