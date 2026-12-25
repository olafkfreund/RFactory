---
status: approved
issue: 239
tiers:
  1: "light — one pattern in one file, with existing hearing tests"
reviewers:
  - agy (diff) # a provider that did not implement (the manager, Claude, implements); all steps light, so no plan review
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - docs/hearing.md
  - graphify-out/**
  - plan/2026-12-25-239-misheard-card-key.md
dependencies: []
---

# Plan: "SCT 172" is card FCT-172 for comments, stops and test watches (#239)

## Why

Meet's captions often write "SCT 172" or "car.ct 172" for "card FCT 172". Builds and updates cope, because the model reads them. Comments, stage stops and test watches match "fct" exactly, so a spoken comment failed three times in a row on 2026-12-25.

## Proposed outcome

- **O1.** A comment, a stage stop and a test watch work when the key is heard as "SCT n" or "car.ct n", and name card FCT-n.
- **O2.** Other words before a number are still not a card key.

## Design

`FCT_KEY` in `core/src/call/hearing.js` is the one pattern these commands share. It accepts `fct`, `sct` and `car.ct`; the target is still built as `FCT-<n>`. Every CFactory card key starts with FCT, so "SCT" cannot mean another card.

**Rejected:** accepting any three letters (a Jira key such as "ABC 12" would become a Factory card).

**Risk:** a wrong number is still possible, as before. Comments and stops need approval, and the approver sees the card.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 misheard keys work | hearing tests for all three commands; then one spoken comment in a live call | post-merge |
| O2 other words do not | hearing tests with a Jira-like key and "act 12" | pre-merge |

## Steps

1. `core/test/hearing.test.js`: add the cases; then `core/src/call/hearing.js:23`: widen `FCT_KEY`; one sentence in `docs/hearing.md` → verify by `node --test core/test/hearing.test.js` (new cases fail first), then the core and web suites
   Deps: none
   Traps: web tests in a worktree load core from the main checkout; never run npm ci in a worktree
   Skills: none

## Post-merge

1. Deploy RFactory, then say one comment on a test card in a call. It appears once on the issue.

## Tests

`node --test` in `core` and in `web`: all pass.

## Rollback

Revert the commit.

## Deviations

None yet.

## Evidence

- 1 red: `node --test core/test/hearing.test.js` → 66 pass, 1 fail, before the pattern change
- 1: `node --test core/test/hearing.test.js` → 67 pass, 0 fail
- 1: `node --test` in core and in web → 847 pass and 1074 pass, 0 fail
- O2: `node --test core/test/hearing.test.js` → "ABC 12", "act 12", "caract 12" and "car, ct 12" are not card keys

## Review triage

- agy-diff r1: 3 findings
- agy-diff r1 F1 test watches and a bare stop with a misheard key are not tested => fixed (core/test/hearing.test.js)
- agy-diff r1 F2 card sharing, bare requests and moves still expect "fct" => deferred: #240
- agy-diff r1 F3 the docs omit "car.ct 172" => fixed (docs/hearing.md)
