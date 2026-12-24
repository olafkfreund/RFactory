---
status: approved
issue: 202
tiers:
  1: "light — one judge branch in desktop/verify/standup.js plus test edits, existing node --test check"
  2: "light — one alternation in the anchored LEAVE pattern plus test rows, existing node --test check"
reviewers:
  - agy-diff   # diff reviewer (Codex out of quota until 2026-12-27); no plan review: every step is light with a check
files:
  - plan/2026-12-24-202-captions-demo-turns.md
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - graphify-out/**
dependencies: []
---

# Plan: captions demo card and leave turns (#202)

## Why

Live demo run `demo7` (prod `sha-e79787b`, captions) proposed the card (#196 works). But Meet captioned the card line as "please create a card for the login time on any factory demo." The harness needs exact text for a captions card turn, so it judged the turn ambiguous, never decided the proposal, and the proposal expired. "goodbye." was captioned "by goodbye?", which `LEAVE` (`core/src/call/hearing.js:14`) doesn't match, so the bot stayed in the call.

## Proposed outcome

- **O1.** In captions mode the demo card turn passes when it is heard as `action` and contains "card" followed by "login". "Logging" or a turn without "card" stays ambiguous.
- **O2.** In captions mode a leave turn passes when it is heard as `leave`, because the product's anchored `LEAVE` pattern is the proof.
- **O3.** "bye", "bye goodbye" and the caption slip "by goodbye" after the wake are heard as leave. "stand by" and other text are not.
- **O4.** A live captions demo run passes the card and leave turns.

## Design

- Step 1 extends the #195 rule (note turns pass on their own pattern) to the two other command kinds Meet mangles. The card proof is `/\bcard\b.*\blogin\b/i`. The demo has only one action turn, and requiring "login" keeps a late caption of another turn from passing. A leave turn needs only its kind: `kind === 'leave'` comes only from the anchored `LEAVE` match, and the run has one leave turn. Share turns stay exact, because two share turns exist (board, issue list).
- Step 2 adds `bye` and an optional `by`/`bye` lead-in before `good[\s-]?bye` to `LEAVE`. The pattern stays anchored to the whole remainder, so "stand by" and "bye the way, ..." do not match.
- Rejected: fuzzy matching every turn, which would let a late caption pass the wrong turn; and an LLM leave check, which is too slow and costly for a call-ending command.
- Risk: someone who says only "Factory, bye" now ends the call. That is the intent.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 captions card turn passes on action plus card...login | `node --test desktop/verify/standup.test.js` | pre-merge |
| O2 captions leave turn passes on its kind | `node --test desktop/verify/standup.test.js` | pre-merge |
| O3 bye forms leave, others do not | `cd core && node --test test/hearing.test.js` | pre-merge |
| O4 live captions demo passes card and leave | demo run with VERIFY_STANDUP_CARD_REPO set | post-merge |

## Steps

1. `desktop/verify/standup.js` around line 239 (captions branch of the heard check): after the `turn.kind === 'note'` case add `turn.kind === 'action' ? !/\bcard\b.*\blogin\b/i.test(question.text)` and `turn.kind === 'leave' ? false`, and update the comment. In `desktop/verify/standup.test.js:136-144`, move `leave: heardAs('good bye')` from the "stays ambiguous" set to a passing case. Add the demo7 string to the card turn ("please create a card for the login time on any factory demo." passes; "please create a card for the logging timeout." and "please create the login page." stay ambiguous). → verify by `node --test desktop/verify/*.test.js`
   Deps: none
   Traps: keep share turns exact; the kind equality check at standup.js:130 already runs first.
   Skills: none
2. `core/src/call/hearing.js:14`: in `LEAVE` replace `good[\s-]?bye` with `(?:by(?:e)?[\s,]+)?good[\s-]?bye|bye`. In `core/test/hearing.test.js:417`, add 'bye', 'bye goodbye' and 'by goodbye?' to the leave list. Add a case where "Factory, stand by." and "Factory, bye the way, what is blocked?" are not leave. Run `graphify update .` → verify by `cd core && node --test test/hearing.test.js`
   Deps: none
   Traps: never run npm ci/install in a worktree (node_modules are symlinks to the main checkout).
   Skills: none

## Post-merge

1. Bump factory-gitops to the merge image and rerun the captions demo with `VERIFY_STANDUP_CARD_REPO="aifactory demo"`. Expect PASS on the card and leave turns.

## Tests

`node --test desktop/verify/*.test.js` and `cd core && node --test test/hearing.test.js`: all pass.

## Rollback

Revert the merge commit and bump gitops back.

## Deviations

None yet.

## Evidence

- 1: `node --test desktop/verify/standup.test.js` → 65 pass, 0 fail
- 1 red: `node --test desktop/verify/standup.test.js` with the old standup.js → 64 pass, 1 fail
- 2: `cd core && node --test test/hearing.test.js` → 58 pass, 0 fail
- 2 red: `cd core && node --test test/hearing.test.js` with the old hearing.js → 56 pass, 2 fail
- O1: `node --test desktop/verify/standup.test.js` → 65 pass, 0 fail (demo7 card string passes; logging and no-card strings stay ambiguous)
- O2: `node --test desktop/verify/standup.test.js` → 65 pass, 0 fail (by goodbye? and good bye pass as leave)
- O3: `cd core && node --test test/hearing.test.js` → 58 pass, 0 fail
- Tests: `cd core && node --test` → 769 pass, 0 fail; `node --test desktop/verify/*.test.js` → 173 pass, 0 fail

## Review triage
- agy-diff r1: 0 findings
