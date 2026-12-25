---
status: approved
issue: 57
tiers:
  1: "standard — one branch of the heard check in `evaluate()` accepts more captions text; pinned by positive and negative tests in desktop/verify/standup.test.js"
reviewers:
  - agy (plan) # step 1 is standard; Codex is out of quota until 2026-12-27
  - agy (diff) # a provider that did not implement (the manager, Claude, implements)
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - graphify-out/**
  - plan/2026-12-25-57-captions-questions.md
dependencies: []
---

# Plan: a captions question passes on a shared key word, as in audio (#57)

## Why

In the live standup of 2026-12-25 (captions, production `sha-81d6a1e`) Chloe's script line "which cards are in the backlog?" was captioned by Meet as "which cards are in the back clock?". The bot understood it as the backlog and answered correctly. The harness failed the turn as `ambiguous`, because in captions mode a question must match the script word for word, and it then skipped the remaining 20 or so checks.

This is a Meet word error, not a product fault. The harness already allows for word errors in audio questions (#170), captions notes (#190) and captions card and leave turns (#202). The exact rule for captions questions is what is left of the assumption that captions are exact.

## Proposed outcome

- **O1.** In captions mode an `ask` turn passes the heard check when the heard kind is one the check already accepts and the text shares a content word with its script line (`sharesContent`), the rule audio uses.
- **O2.** A captions question that shares no content word with its script line, such as another guest's late question, still fails as `ambiguous`.
- **O3.** Nothing else changes: share turns still need the exact text; note, action (also with card actions off) and leave turns keep their captions rules; audio is unchanged.

## Design

In the captions side of the heard check in `evaluate()` (`desktop/verify/standup.js`), a new first case handles `ask` turns with `!sharesContent(question.text, turn.text)`. The audio side does not change. `sharesContent` already accepts "back clock" for "backlog", because the word "backlog" starts with the heard word "back".

With card actions off, `evaluate()` rewrites an `action` turn to `ask`. Those lines share words like "please" with others, so the rewrite also sets `exact: true` and the new case skips such turns: they keep the exact text.

**Rejected:** changing the script line to an easier word (the next misheard word fails again); an edit-distance score (new code for what an existing helper covers).

**Risk:** two script lines that share a content word could be swapped without notice. The speaker check still names who asked, the turn's time window still applies, and audio has had this limit since #170. No two scripted questions share a content word today (checked by script). A guest's late status update could share one ("today", "board"), but only if the caption merges it into a line with the wake phrase.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 a misheard captions question passes | new cases in `standup.test.js`, "back clock" included, failing first | pre-merge |
| O2 a stray captions question fails | the audio test's three stray texts, run in both modes | pre-merge |
| O3 the rest is unchanged | the existing tests for the other turns, not edited, and the new actions-off case | pre-merge |

## Steps

1. `desktop/verify/standup.test.js`: in "a misheard question passes in audio and stays ambiguous in captions", expect captions to pass "HOW MANY CARS ARE IN PROGRESS", run the stray and split-word cases in both modes, add "which cards are in the back clock" for `p3-ask`, rename the test, and add a demo case with actions off where a card turn heard with one changed word stays `ambiguous`. Then change the heard check in `desktop/verify/standup.js` as designed → verify by `node --test desktop/verify/standup.test.js` (new cases fail first, then all pass)
   Deps: none
   Traps: live calls run from the main checkout, so do not pull there while a call runs; never run npm ci in a worktree
   Skills: none

## Post-merge

1. Repeat the captions standup on production and read its answers.

## Tests

`node --test desktop/verify/standup.test.js`: all pass.

## Rollback

Revert the commit. Only the test harness is affected.

## Deviations

None yet.

## Evidence

- 1 red: `node --test desktop/verify/standup.test.js` → 74 pass, 1 fail (the misheard-question test), before the change
- 1: `node --test desktop/verify/standup.test.js` → 75 pass, 0 fail
- O1: `node --test desktop/verify/standup.test.js` → "back clock" passes for `p3-ask` in both modes
- O2: `node --test desktop/verify/standup.test.js` → three stray texts stay `ambiguous` in both modes
- O3: `node --test desktop/verify/standup.test.js` → without `exact: true` the actions-off test fails; with it all pass

## Review triage

- agy-plan r1: 2 findings
- agy-plan r1 F1 with actions off an action turn becomes an ask and would get the looser rule => fixed (plan/2026-12-25-57-captions-questions.md)
- agy-plan r1 F2 a late status update shares content words with some questions => rejected: updates carry no wake phrase, and audio has had this limit since #170; recorded under Risk
- agy-diff r1: 0 findings
