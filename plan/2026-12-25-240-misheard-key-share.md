---
status: approved
issue: 240
tiers:
  1: "light — three patterns in one file, with existing hearing tests"
reviewers:
  - agy (diff) # a provider that did not implement (the manager, Claude, implements); all steps light, so no plan review
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - docs/hearing.md
  - graphify-out/**
  - plan/2026-12-25-240-misheard-key-share.md
dependencies: []
---

# Plan: a misheard card key also works for sharing, bare requests and moves (#240)

## Why

#239 taught comments, stops and test watches that "SCT 172" and "car.ct 172" are card FCT-172. Three other places still expect "fct": showing a card targets SCT-172, "Factory build SCT 172" does not wake RFactory, and "move car.ct 172" is sent before the sentence is finished.

## Proposed outcome

- **O1.** Showing a card, a request without a greeting and an unfinished move treat "SCT n" and "car.ct n" exactly as they treat "FCT n".
- **O2.** Other card keys (such as ABC2-3) and other words behave as before.

## Design

In `core/src/call/hearing.js`: `cardTarget` first rewrites a misheard key at the start of the target to "fct", so every later rule there stays as it is; `BARE_ACTION` accepts the same two spellings; `MOVE_FRAGMENT` accepts "car ct", which is how "car.ct" looks after punctuation is removed ("sct" already matches).

**Rejected:** letting "show FCT 172" with a space open the card. Today it asks which card, and changing that is a separate choice.

**Risk:** none new. Sharing still needs approval, and the approver sees the card.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 same as FCT | hearing tests that compare each misheard form with the FCT form | pre-merge |
| O2 others unchanged | hearing tests with ABC2-3 and "act 12", and the existing suite | pre-merge |

## Steps

1. `core/test/hearing.test.js`: add the cases; then change the three patterns in `core/src/call/hearing.js`; one clause in `docs/hearing.md` → verify by `node --test core/test/hearing.test.js` (new case fails first), then the core and web suites
   Deps: none
   Traps: web tests in a worktree load core from the main checkout; never run npm ci in a worktree
   Skills: none

## Post-merge

1. Goes out with the next RFactory release; no separate live check.

## Tests

`node --test` in `core` and in `web`: all pass.

## Rollback

Revert the commit.

## Deviations

None yet.

## Evidence

- 1 red: `node --test core/test/hearing.test.js` → 67 pass, 1 fail, before the change
- 1: `node --test core/test/hearing.test.js` → 68 pass, 0 fail
- 1: `node --test` in core and in web → 848 pass and 1074 pass, 0 fail
- O1: `node --test core/test/hearing.test.js` → each misheard form gives the same result as its FCT form
- O2: `node --test core/test/hearing.test.js` → ABC2-3 and SCT2-3 keep their own key, "act 12" does not wake

## Review triage

- agy-diff r1: 0 findings
