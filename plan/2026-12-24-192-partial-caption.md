---
status: draft
issue: 192
tiers:
  1: "standard — a local change to the per-slot dedupe in the hearing, with regression tests"
files:
  - plan/2026-12-24-192-partial-caption.md
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - graphify-out/**        # rebuilt after the code change
dependencies: []
reviewers:
  - agy-plan   # plan reviewer; Codex is out of quota until 2026-12-27
  - agy-diff   # diff reviewer; a provider other than the implementer
---

# Plan: a quiet partial caption no longer blocks the completed request

## Why

In captions mode, a partial line "Hey Factory, share" that stays unchanged for
longer than the quiet window (1.5 s) is dispatched as the question "share".
When Meet completes it to "Hey Factory, share the board.", the per-slot dedupe
(`n.startsWith(seen)`, `core/src/call/hearing.js:132`) drops it. The request
is lost: the bot answers "share" and never proposes the share.

## Proposed outcome

- **O1.** After a quiet partial ("share", "share the", "can you"), the completed share request is dispatched once.
- **O2.** After a lone command word ("create", "move", "put"), the completed command is dispatched once, a completed move included.
- **O3.** Edits and growth of a complete request still do not replay it, and complete one-word commands (leave, standup) fire once.

## Design

The dedupe history of a slot keeps `{ n, kind, word }` instead of the string.
`word` is true when the dispatched text is one word with no end punctuation
and its kind is `question` or `action`. A longer text that starts with a
remembered one is dispatched, not suppressed, when that entry:

- is such a lone word, or
- is a `question` and the longer text is now a command (any other kind).

Every other case is suppressed as today: an equal text, a shorter text, growth
of a command, and a question growing into a longer question after its second
word. A lone word also does not set `slot.moved`, so "move" cannot use up the
slot's one caption move.

The first, partial dispatch still happens, so the bot may answer the fragment
and then act on the full request. `web/call.js` needs no change: it queues the
second request, and a newer question already aborts the running lookup
(`web/call.js:833`).

A read-only probe of a patched copy showed: share/share the/can you, then the
board: question then share. put, move, create, what, then the full line: both
dispatched. "share the board" then "... please", and "leave" then "leave
please": one dispatch.

Alternatives rejected:

- Do not dispatch a one-word remainder on the quiet timer: caption blocks are
  never `settled`, so "Factory, status?" would never be answered. It also
  misses "share the".
- A longer quiet window for short text: only moves the race, and delays
  every short request.
- Replace the first answer only while it has not started (issue option 1):
  needs state from `web/call.js` back into the hearing and a cancel path, for
  the sake of one spare answer.
- Re-dispatch every longer text: replays answered requests on each caption
  growth.

Risks:

- The bot can now speak twice (the fragment answer, then the real one). A
  fragment `action` ("create") followed by the full one gives two proposals;
  each still needs the usual confirmation.
- Still lost: a
  multi-word question cut mid-sentence ("what is the") keeps the truncated
  answer.
- Not covered: a partial "stop" of "stop the build" matches `LEAVE` at once
  and the bot leaves. It is a different rule and predates this issue.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the completed share request is dispatched once after a quiet partial | new test `#192 a quiet partial caption does not block the completed request` in `core/test/hearing.test.js` | pre-merge |
| O2 the completed command is dispatched once after a lone command word | the same test, its `create`, `put` and `move` rows | pre-merge |
| O3 complete requests are not replayed | new test `#192 a completed request is still not replayed`, and the existing hearing tests | pre-merge |

## Steps

1. `core/src/call/hearing.js:126-143` and `core/test/hearing.test.js` (append
   at the end): write the two tests first and see the first one fail, then:
   - before `const canDispatch` (line 129):
     `const word = (kind === 'question' || kind === 'action') && /^[^\s.!?…]+$/.test(addressed);`
     with a one-line `// #192:` comment saying a quiet partial is not the request;
   - line 132, the non-watch, non-stop, non-key branch:
     `!slot.history.some((seen) => seen.n.startsWith(n) || n.startsWith(seen.n) && !(seen.word || seen.kind === 'question' && kind !== 'question'))`;
   - line 142: `slot.history.push({ n, kind, word })`;
   - line 143: `if (move && !word) slot.moved = true;`
   Tests: build `createHearing` with `captionsMode: true`,
   `recoverCaptionMoves: true` and the file's `fakeClock`, tick 1500 between
   the two texts of one block. First test rows (assert `[kind, text]` of both
   dispatches): `share` → `share the board.`, `share the` → same, `create` →
   `create a card for the timeout`, `put` → `put the board up`, `move` →
   `move card FCT-1 to ready`. Second test rows (assert one dispatch):
   `share the board` → `share the board please`, `leave` → `leave please`,
   `standup` → `standup please`, `share the board.` → `share`. Then run
   `graphify update .` → verify by `node --test core/test/hearing.test.js`
   (all pass).
   Deps: none
   Traps: `slot.history` has no other reader, but check with grep before
   changing its shape; `watch`, `stop` and card-`key` dispatches keep their
   own flags and must not change; do not edit `web/call.js`.
   Skills: none

## Post-merge

1. Nothing beyond the normal rollout: the change reaches the cluster with the
   next factory-gitops image bump.

## Tests

- `node --test core/test/hearing.test.js`: all pass.
- `cd core && node --test` and `cd web && node --test`: no failure that the
  same tree does not have without the change.

## Rollback

Revert the commit. No data or configuration changes.

## Deviations

None yet.

## Evidence

## Review triage
