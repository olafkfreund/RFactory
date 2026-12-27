---
status: approved
issue: 222
tiers:
  1: "light — one test file, under 40 lines, existing tests are the check"
reviewers:
  - agy (diff) # did not write it
files:
  - plan/2026-12-27-222-flaky-readiness.md
  - desktop/verify/verify.test.js
dependencies: []
---

# Plan: Readiness tests that pass on a busy machine

## Why

The readiness tests run the real `readiness.sh` against fakes with limits of 2 to 3 seconds. On a busy machine starting the
fakes alone takes that long, so tests fail with nothing wrong. One test also expects exact remaining seconds.

## Proposed outcome

- **O1.** The readiness tests pass under heavy load.
- **O2.** They still fail when the script drops its stop limit or accepts a late answer.

## Design

The limits are upper bounds: a step that succeeds ends at once. So the helper's defaults become 30 seconds. Tests that wait for a
limit to run out set their own. The stop test checks the rule (the status request gets less time than the stop request, and a
late reply is refused) with a wider margin. Rejected: a fake clock, because `readiness.sh` uses bash's own `SECONDS`.
Risk: a real hang takes up to 60 seconds to show.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 pass under heavy load | the readiness tests in a CPU-limited container-like cgroup | pre-merge |
| O2 still catch a broken stop limit | the tests against a changed `readiness.sh` | pre-merge |

## Steps

1. `desktop/verify/verify.test.js`, `readiness()` and its callers: the limits above → verify by `node --test --test-name-pattern=readiness desktop/verify/verify.test.js`
   Deps: none
   Traps: do not change `readiness.sh`
   Skills: none

## Tests

`node --test desktop/verify/verify.test.js`, normally and with 10% of one CPU.

## Rollback

Revert the commit.

## Deviations

None yet.

## Evidence

- 1: `node --test --test-name-pattern=readiness desktop/verify/verify.test.js` → 15 pass, 0 fail
- 1: `node --test desktop/verify/*.test.js` → 185 pass, 0 fail (before the stop limit went from 1 to 4 seconds; the 15 readiness tests after)
- 1 red: `the three slowest tests before the change, at 8% of one CPU` → 0 pass, 3 fail
- O1: `the same three tests after the change, at 8% of one CPU` → 3 pass, 0 fail
- O2: `the stop test with a readiness.sh that ignores used time, and one that accepts a late status` → both fail

## Review triage

- agy-diff r1: 2 findings
- agy-diff r1 F1 a one-second stop limit can still fail on a slow machine => fixed (d8de64f)
- agy-diff r1 F2 the six-second limit can fail when overhead passes 4.9 seconds => rejected: it passes at 8% of one CPU, and more margin slows every run
