---
status: approved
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

The dedupe history of a slot keeps `{ n, word, cut }` instead of the string.
Both flags need the dispatched text to have no sentence punctuation
(`.!?…`). `word` is set when it is also one word of kind `question` or
`action`; `cut` when its kind is `question`. A longer text that starts with a
remembered one is dispatched, not suppressed, when that entry:

- is such a lone word (`word`), or
- is a cut question (`cut`) and the longer text is now a command (any other
  kind).

Every other case is suppressed as today: an equal text, a shorter text, growth
of a command, a punctuated question followed by more talk (so a later
"standup" or "board" in the same block does not replay it), and a question
growing into a longer question. A lone word also does not set `slot.moved`, so
"move" cannot use up the slot's one caption move.

The first, partial dispatch still happens, so the bot may answer the fragment
and then act on the full request. `web/call.js` needs no change: it queues the
second request, and a newer question already aborts the running lookup
(`web/call.js:833`). A second reply (to the fragment, then to the completed
request) is accepted.

Out of scope:

- A multi-word truncated question ("what is the") keeps the truncated answer.
- A partial "stop" of "stop the build" matching `LEAVE` is a different rule
  that predates this issue; a separate issue will be filed.

A probe of a patched copy (in a scratch directory) showed: share/share the/can
you, then the board: question then share. put, move, create, then the full
line: both dispatched. "share the board" then "... please", "leave" then
"leave please", "standup" then "standup please", and "what is blocked?" or
"show me what's blocked?" followed by standup or board talk: one dispatch.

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
- A complete question that the captions left unpunctuated, followed by talk
  that reads as a command ("show me what's blocked maybe check the board"), is
  still dispatched a second time: it cannot be told from a cut request.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the completed share request is dispatched once after a quiet partial | new test `#192 a quiet partial caption does not block the completed request` in `core/test/hearing.test.js` | pre-merge |
| O2 the completed command is dispatched once after a lone command word | the same test, its `create`, `put` and `move` rows | pre-merge |
| O3 complete requests are not replayed | new test `#192 a completed request is still not replayed`, and the existing hearing tests | pre-merge |

## Steps

1. `core/src/call/hearing.js:126-143` and `core/test/hearing.test.js` (append
   at the end): write the two tests first and see the first one fail, then:
   - before `const canDispatch` (line 129), with a one-line `// #192:` comment
     saying a quiet partial is not the request:
     `const open = !/[.!?…]/.test(addressed);`
     `const word = open && (kind === 'question' || kind === 'action') && !/\s/.test(addressed);`
     `const cut = open && kind === 'question';`
   - line 132, the non-watch, non-stop, non-key branch:
     `!slot.history.some((seen) => seen.n.startsWith(n) || n.startsWith(seen.n) && !(seen.word || seen.cut && kind !== 'question'))`;
   - line 142: `slot.history.push({ n, word, cut })`;
   - line 143: `if (move && !word) slot.moved = true;`
   Tests: build `createHearing` with `captionsMode: true`,
   `recoverCaptionMoves: true` and the file's `fakeClock`, tick 1500 between
   the two texts of one block. First test rows (assert `[kind, text]` of both
   dispatches): `share` → `share the board.`, `share the` → same, `can you` →
   `can you share the board.`, `create` →
   `create a card for the timeout`, `put` → `put the board up`, `move` →
   `move card FCT-1 to ready`. Second test rows (assert one dispatch):
   `share the board` → `share the board please`, `leave` → `leave please`,
   `standup` → `standup please`, `share the board.` → `share`,
   `what is blocked?` → `what is blocked? We can cover it in standup.`,
   `show me what's blocked?` → `show me what's blocked? Maybe check the board.`.
   Then run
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

- 1: `node --test core/test/hearing.test.js` → red first: 56 tests, 55 pass, 1 fail (`#192 a quiet partial caption does not block the completed request`); after the change: 56 pass, 0 fail (baseline 54 pass)
- 1: `grep -rn "\.history\b" core/src web/*.js` → no reader of `slot.history` outside the dispatch check and push in `core/src/call/hearing.js`
- 1: `cd core && node --test` → 737 tests, 732 pass, 4 fail; baseline 735 tests, 730 pass, 4 fail, same four (`linear`, `rfactory-meetings`, `rfactory-notes`, `rfactory`)
- 1: `cd web && node --test` → 777 tests, 769 pass, 8 fail, the same counts as the baseline; a later rerun could not load modules because the shared `web/node_modules` had been emptied from outside this task
- 1: `graphify update .` → code graph updated
- O1: `node --test core/test/hearing.test.js` → pass, the `share`, `share the` and `can you` rows
- O2: `node --test core/test/hearing.test.js` → pass, the `create`, `put` and `move` rows
- O3: `node --test core/test/hearing.test.js` → pass, `#192 a completed request is still not replayed` and the existing hearing tests

## Review triage

- agy-plan r1: 3 findings
- agy-plan r1 F1 blocker a punctuated question followed by standup/board talk replays as a command => fixed (plan revised)
- agy-plan r1 F2 hearing.js line numbers off by one => rejected: `grep -n` gives `const canDispatch` 129, `slot.history.some` 132, `slot.history.push` 142, `slot.moved = true` 143, as the plan says
- agy-plan r1 F3 `can you` row missing from the first test => fixed (plan revised)
- agy-diff r1: 1 findings
- agy-diff r1 F1 quietThen passes slot instead of id, so both captions share one block only by accident => fixed (the test passes id: 'a')
