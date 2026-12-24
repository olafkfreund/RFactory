---
status: approved
issue: 190
tiers:
  1: "standard — a new branch in the heard check of `evaluate()` (desktop/verify/standup.js:225-231) that makes captions note turns less strict; pinned by positive and negative regression tests in desktop/verify/standup.test.js"
reviewers:
  - agy (plan) # agent-team mode: step 1 is standard, so the plan gets a review; Codex is out of quota until 2026-12-27
  - agy (diff) # agent-team mode: diff review by a provider that did not implement (the manager, Claude, implements)
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - graphify-out/**
  - plan/2026-12-24-190-captions-judge.md
dependencies: []
---

# Plan: captions note turns pass on kind plus their own proof words (#190)

## Why

The #190 wake fix (PR #194, prod sha-fe19935) works live. In the 2026-12-24 recheck (r17 captions standup, demo4) the bot heard and dispatched every command turn as the right kind. The share turn passed. Each run still failed two checks, because Meet's captions changed one word and the captions judge needs the exact text:

- r17: script "please note an action item for Dev: update the runbook by Friday." was heard as "please note that an action item for Dev update the runbook by Friday." (kind `note`).
- demo4: script "please note the decision: we ship the login fix on Friday." was heard as "please note the decision we ship to login fix on Friday." (kind `note`).

These are Meet speech-recognition word errors, not product faults. The owner chose (2026-12-24) to loosen the captions check for these turns: the right kind plus words that prove which turn was heard, in the spirit of the audio judge since #170. The agy plan review (r1) showed that a plain shared content word is not enough: `leave` ("goodbye.") has no words left after the verb, and the demo's two note turns share "friday". So the proof is each note turn's own pattern, which the note check already uses.

## Proposed outcome

- **O1.** In captions (platform) mode, a `note` turn passes the heard check when the heard kind is `note` and the heard text matches the turn's own note pattern (`turn.note.pattern`, or `/runbook/i` for the standup action item, the same spec the note check at standup.js:245 uses). "please note that an action item for Dev update the runbook by Friday." passes the `note` turn and "please note the decision we ship to login fix on Friday." passes the demo `decision` turn.
- **O2.** What stays `ambiguous` in captions mode: a note turn heard with the wrong kind; a note turn whose text lacks its own pattern (a late caption of the decision on the action-item turn, "please note the decision we ship the login fix on Friday.", or "please note the weather is nice"); share, card and leave turns that are not exact (they keep the exact check with a lost leading "please"); a misheard question; a second question; an update turn heard as a question. Audio mode is unchanged.
- **O3.** A live captions standup and a captions demo pass the note turns.

## Design

In `evaluate()` (desktop/verify/standup.js:225-231) the captions branch becomes: for a `note` turn, fail as ambiguous unless `noteSpec(turn).pattern.test(question.text)`; every other turn keeps the exact check (`expected`, or `expected` without a leading "please"). The kind check before it (`turn.kind !== 'ask' && question.kind !== turn.kind`) stays. Lift the spec at line 245 into a small `noteSpec(turn)` helper so the heard check and the note check use one definition. No other turn kind changes.

Alternatives rejected: any shared content word after the verb (agy r1: breaks `leave`, and lets a late decision caption pass the action-item turn through "friday"); keep strict and close #190 (captions runs keep failing on Meet's word errors); a word-error-rate threshold (new tuning for no extra signal).

Risk: a captions note turn could pass with a word misheard in the note. That is intended: the test checks that the bot heard and dispatched the command, not Meet's accuracy. The bot stores the text Meet gave it.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 captions note turns pass on kind plus their own pattern | `node --test desktop/verify/standup.test.js` (new #190 judge test: the r17 string on the standup `note` turn, the demo4 string on the demo `decision` turn via `demo()`) | pre-merge |
| O2 wrong kind, missing own pattern (incl. a late decision caption on the note turn), inexact share/leave, misheard question, second question stay ambiguous | same file: the new negative cases plus the existing #170/#190 and "is ambiguous and still allows leave" tests | pre-merge |
| O3 live captions standup and demo pass the note turns | lead's live run on the released image | post-merge |

## Steps

1. desktop/verify/standup.js:225-231 and :245: add `noteSpec(turn)` (returns `turn.note ?? { kind: 'action', pattern: /runbook/i, words: turn.text }`), use it at line 245, and make the captions branch the Design's rule. Test first, in desktop/verify/standup.test.js: rework the #190 test (~line 136). The r17 string passes the standup `note` turn. "PLEASE NOTE THE WEATHER IS NICE" and the late decision caption "please note the decision we ship the login fix on Friday." stay ambiguous on it. The lost-"please" case still passes. Replace the old "other text" case ("AN ACTION ITEM …": it contains "runbook", so it now passes; keep it as a positive). Add a demo case with `demo()` (~line 380): the demo4 string passes the `decision` turn, and an inexact share text ("please share the bored.") stays ambiguous. Run it red, then implement. → verify by `node --test desktop/verify/standup.test.js`
   Deps: none
   Traps: keep questions, share, card and leave exact in captions (the #170 test "stays ambiguous in captions" and the leave tests must still pass); `expected` already strips the wake and `question.text` carries none; the host may be loaded, so run the single file.
   Skills: none

## Post-merge

1. Lead: no prod deploy is needed (harness only). Rerun one captions standup and one captions demo from main with `VERIFY_WAV_DIR` set. Expect `standup-note`, `standup-note-heard` (r17-style run) and `standup-decision`, `standup-decision-heard` (demo) to PASS (O3). Then close #190 and tick O5 on #57.

## Tests

- `node --test desktop/verify/standup.test.js`: all pass.
- Final: `node --test desktop/verify/*.test.js`: all pass.

## Rollback

Revert the PR. The captions heard check goes back to exact text.

## Deviations

After the agy diff review, the lost-"please" test moved from the standup `note` turn (which now passes on its pattern alone) to the demo `share` and `card` turns, with inexact `share`, `card` and `leave` negatives. `graphify update .` rewrote graphify-out/ (covered by `files:`).

## Evidence

- 1 red: `node --test desktop/verify/standup.test.js` → tests 63, pass 61, fail 2 (the reworked #190 lost-"please" test and the new note-pattern test)
- 1: `node --test desktop/verify/standup.test.js` → tests 63, pass 63, fail 0; `node --test desktop/verify/*.test.js` → tests 169, pass 169, fail 0
- O1: `node --test desktop/verify/standup.test.js` → "a captions note turn heard with a word changed passes on its own pattern; others stay exact" passes (r17 string on `note`, demo4 string on `decision`)
- O2: `node --test desktop/verify/standup.test.js` → weather and late-decision captions stay ambiguous on `note`; inexact share, card and leave stay ambiguous; with the lost-"please" branch removed the lost-"please" test fails (mutation check)

## Review triage

- agy-plan r1: 4 findings
- agy-plan r1 F1 [blocker] a shared-content rule on every non-ask turn fails `leave` ("goodbye." has no words after the verb) => fixed (plan: only note turns change; leave, share and card stay exact)
- agy-plan r1 F2 a late decision caption can pass the action-item note turn through the shared word "friday" => fixed (plan: the proof is the turn's own note pattern, runbook vs login, with a negative test)
- agy-plan r1 F3 test the demo4 string on the demo `decision` turn via `demo()`, not on the standup note turn => fixed (plan step 1)
- agy-plan r1 F4 wrong function name and line refs (`judge` vs `evaluate()`); `body()` need not strip the wake => fixed (plan Design and step 1; `body()` dropped)
- agy-diff r1: 2 findings
- agy-diff r1 F1 the lost-"please" test no longer reaches the "please" branch (the note turn passes on its pattern) and its title is stale => fixed (lost-"please" cases on demo share and card; mutation check fails without the branch)
- agy-diff r1 F2 O2's inexact leave and card are not tested => fixed ("good bye" and "logging timeout" negatives)
