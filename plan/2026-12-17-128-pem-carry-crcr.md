---
status: approved
issue: 128
tiers:
  1: "light — regression tests added to the existing redact suite"
  2: "standard — local logic change in one function and its one caller, with regression checks; no new secret path"
  3: "light — run the suites, refresh the graph, record the reviews"
reviewers:
  - codex    # independent diff review of the carry logic (it reported both cases on #28)
  - agy      # second independent diff review, plan mode
files:
  - plan/2026-12-17-128-pem-carry-crcr.md
  - core/src/redact.js
  - core/test/redact.test.js
  - web/shares.js   # stores and passes the second carry
  - graphify-out/**
dependencies: []
---

# Plan: PEM eviction carry agrees with the whole window on doubled carriage returns

## Why

A share log keeps 400 raw lines. When older lines are evicted, `web/shares.js:99` asks `pemSpans` for the PEM state of
the evicted text (the open label and an unfinished marker, the "carry") and passes it to `logSafeWindow` for the
retained lines. In two cases with `\r\r` inside a marker split at the eviction, the evicted view accepts an END marker
that the whole-window view rejects, so a payload line that the whole window masks is shown (#128, follow-up to #28):

1. `core/src/redact.js:122` strips a trailing `\r` from the joined tail. When the last evicted line is blank, that
   `\r` belongs to an earlier line, not to the eviction boundary. The carry becomes `-----EN` and the retained
   `D KEY-----` completes a false closer.
2. `core/src/redact.js:87-88` resumes with `carry + '\n'` and then removes line breaks. A carry that ends in `\r` loses
   it as part of a `\r\n`, so a 65-character END label counts as 64 and fits `PEM_LABEL_MAX`.

## Proposed outcome

- **O1.** For both inputs of #128 the evicted view equals the whole-window view.
- **O2.** The existing CRLF and bounded-carry tests, and both full suites, stay green.

## Design

Lead decision (2026-12-17): the evicted view masks the union of two carries, so "never mask less than main" holds.

- Eager carry: main's logic, unchanged (`openLabel`, `partialMarker`), with its false opener and closer.
- Exact carry: strips the trailing `\r` of the tail only when the evicted text itself ends in `\r`, and is prepended
  after the line breaks of `'\n' + text` are removed, so its last character is never read as a line ending.

`pemSpans` body becomes `pemScan(text, openLabel, partialMarker, exact)`. `pemSpans` runs the eager scan, and, when it
computes a carry or is given an exact state, the exact scan too; it returns the eager state as before, the spans of
both, and the exact state as `exact`. `web/shares.js` stores `exact` in `entry.pemExact` and passes it back to
`pemSpans` and, as `pemExact`, to `logSafeWindow`. The first eviction starts the exact carry from the eager state.
A whole window (no state) runs one scan, as before.

Why this meets both goals: the eager spans are main's, so the union cannot mask less than main. In both #128 inputs
the exact carry keeps the block open where the eager one closed early, so the payload stays masked like the whole
window.

Alternatives rejected: the exact carry alone (the issue's suggested fixes) masks less than main on about 2% of random
`\r\r` split-marker views; an exact carry only while a block is open showed a payload across two evictions (Codex r1).

Risks and known limits:

- The evicted view can mask more than the whole window wherever main already did (false eager opener).
- Not fixed, not PEM: the eviction carries PEM state only, so a wrapped non-PEM credential cut by the eviction is shown
  after it (Codex r2 F1; same on main). The lead files it.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 both #128 inputs: evicted view equals whole-window view | the two new tests in `core/test/redact.test.js` | pre-merge |
| O2 existing CRLF, bounded-carry and full suites stay green | `node --test core/test/*.test.js web/test/*.test.js` | pre-merge |

## Steps

1. `core/test/redact.test.js` (end of file): add the two #128 inputs as tests with the existing `agreesWithWindow`
   helper; they fail on HEAD → verify by `node --test core/test/redact.test.js` (2 fail). Add a two-eviction test and
   a fixed-seed random test (3000 rounds): the evicted view never shows a line that the eager carry alone masks.
   Deps: none
   Traps: synthetic values only
   Skills: none
2. `core/src/redact.js:84-136` (`pemScan`, `pemSpans`), `core/src/redact.js` `logSafeWindow` (`pemExact` option) and
   `web/shares.js:99-105`: the union in Design → verify by `node --test core/test/redact.test.js` (0 fail).
   Deps: 1
   Traps: never mask less than main; `web/shares.js:99-105` and `logSafeWindow` are the only callers; share entries
   live in memory only, and an entry without `pemExact` starts the exact carry from its eager state
   Skills: none
3. Run both full suites, `graphify update .`, and the Codex and agy diff reviews; fix confirmed P1 and P2 findings.
   Deps: 2
   Traps: agy reviews need `mode: "plan"` and inputs in `.review/`; delete `.review/` afterwards
   Skills: second-opinion

## Post-merge

1. None beyond the usual: production changes only on a manual factory-gitops bump.

## Tests

- `node --test core/test/redact.test.js` → all pass, including the two new tests.
- `node --test core/test/*.test.js web/test/*.test.js` → 0 fail.

## Rollback

Revert the commit. No stored data changes: the carries live in the in-memory share entry (`pemExact` is new there).

## Deviations

None. The Design above replaces two earlier forms tried in this session (see Review triage, codex r1 and r2).

## Evidence

- 1: `node --test red/test/redact.test.js` (the new test file against `origin/main`'s `core/src/redact.js`, in a scratch copy) → tests 65, pass 63, fail 2 (the two #128 inputs: `'short payload'` shown where the whole window gives `'[redacted]'`)
- 2: `node --test core/test/redact.test.js` → tests 65, pass 65, fail 0
- 3: `node --test core/test/*.test.js web/test/*.test.js` → tests 1403, pass 1400, fail 0, skipped 3 (after `npm ci` in core and web)
- 3: `graphify update .` → graph refreshed
- O1: `node --test core/test/redact.test.js` → tests 65, pass 65, fail 0
- O2: `node --test core/test/*.test.js web/test/*.test.js` → tests 1403, pass 1400, fail 0, skipped 3
- Not committed: a random comparison against the real `origin/main` source, 400 thousand chained evictions → the evicted view masked less than main in 0.
- Lead rerun 2026-12-17 (scratchpad rg.sh): red 63 passed, 2 failed; green 65 passed, 0 failed; full suites 1400 passed, 0 failed, 3 skipped. Follow-up for the Codex r2 non-PEM gap: https://github.com/olafkfreund/RFactory/issues/139.

## Review triage

- codex r1: 1 finding
- codex r1 F1 [blocker] P1: an exact carry used only while a block is open showed `short payload` after two evictions (`['-----BEG\r\r', '']`, then `['IN A-----', '-----EN\r\r', '']`), which main masks => fixed (core/src/redact.js: union of both carries; core/test/redact.test.js: two-eviction test)
- codex r2: 1 finding
- codex r2 F1 [blocker] P1: with the exact carry alone, evict `['-----BEG\r\r', '']`, then `['IN KEY-----', 'f'.repeat(80)]`; a retained `shortpayload` after 200 lines of `'ab~'.repeat(14)` was shown, which main masks => fixed (core/src/redact.js: the union keeps main's eager mask). The cause behind it stays open and is not PEM: evict `['f'.repeat(80)]` alone and main shows `shortpayload` too, while the whole window masks it. The lead files that separately.
- codex r3: 1 finding
- codex r3 F1 P2: the fixed-seed test accepted a line with any mask left, so a partly unmasked line would pass => fixed (core/test/redact.test.js: every piece still visible must be visible in the eager view; a `token=` line added to the generator)
- agy r1: 0 findings
- agy r1 note: the run ended `"state":"failed"`, `"reason":"modified_workspace"`, because the manager edited the worktree while it ran; its text said READY.
- agy r2: 1 finding
- agy r2 F1 P3: the diff held a form that Design rejected => fixed (plan Design rewritten for the union by lead decision)
- agy r3: 1 finding
- agy r3 F1 P3: same test looseness as codex r3 F1 => fixed (core/test/redact.test.js)
- Review output is advice; no reviewer approved anything. Round 3 verdicts: Codex NOT READY (the P2 test gap only, no masking regression found); agy READY. The test fix after round 3 was not reviewed again.
