---
status: approved
issue: 139
spec: spec/2026-12-23-139-sticky-log-masks.md
coders:
  1: codex   # another provider named (wave 5 brief: Codex and agy code); small tricky offset logic goes to Codex
  2: codex   # same coder as step 1, which it depends on; one coder keeps agy free as the diff reviewer
tiers:
  1: "heavy — changes the credential masking of a shared log (security, secrets); red test named"
  2: "heavy — wires the new carry into the live share path (security, secrets); red test named"
  3: "light — run the suites, refresh the graph, record the reviews"
reviewers:
  - codex (plan)   # plan review before approval; it found #139 and knows the carry logic
  - agy (diff)     # diff review by the provider that did not implement; plan mode, inputs in .review/
files:
  - intent/2026-12-23-139-sticky-log-masks.md
  - spec/2026-12-23-139-sticky-log-masks.md
  - plan/2026-12-23-139-sticky-log-masks.md
  - core/src/redact.js
  - core/test/redact.test.js
  - web/shares.js              # keeps and passes the sticky spans
  - web/test/shares.test.js
  - graphify-out/**            # rebuilt by `graphify update .`
dependencies: []
---

# Plan: sticky non-PEM masks for the share log window

A share log holds 400 raw lines and carries only PEM state across an eviction, so a credential recognised only with
an evicted line is shown afterwards (#139). The share entry will keep, per held line, the non-PEM masks that line
ever received, and feed them back into every scan. Masks are only added.

## Design

The spec's decisions, copied so this file stands alone (the owner pre-approved the wave's artifacts on 2026-12-23;
the lead records each approval).

**D1. `logSafeWindow` options (`core/src/redact.js:351-553`), array-of-strings form only; other input ignores them.**

- `options.sticky`: array aligned with the input array. `sticky[i]` is a list of `[start, end]` pairs, UTF-16 offsets
  relative to the start of item `i`. Missing, short or `undefined` means no spans.
- `options.spansOut`: an empty array from the caller, filled with one list per input item in the same form: the
  merged non-PEM spans of this scan after the span extension, cut to each item.
- Sticky spans go into `spans` after the PEM spans and before the span-extension loop (`redact.js:518-531`).
- `spansOut` comes from `spans.slice(pem.length)` only, taken before `mergeSpans(spans)` at `redact.js:532`, which
  sorts in place.
- Items are the caller's array items. An item may contain `\n`, so offsets come from item lengths plus one per join.
- A span cut at an item's end stops before that item's trailing `\r`. Empty spans are dropped.
- Every input sticky span appears in `spansOut`. Without the two options the returned strings are unchanged.

**D2. `web/shares.js` `frameFor`, log view (`web/shares.js:95-105`).**

```text
push the new lines
if more than 400 lines are held:
  scan 1: logSafeWindow(all held lines, { the PEM state from before this eviction, sticky: entry.sticky, spansOut })
          its rendered output is discarded
  update the PEM carry from the dropped lines, exactly as today
  entry.sticky = spansOut for the last 400 items
keep the last 400 lines
scan 2 (the render, as today), plus, only when entry.sticky exists: { sticky: entry.sticky, spansOut }
          then entry.sticky = that spansOut
apply the 200-line, 400-code-point and 48 KiB limits to the masked output, as today
```

`entry.sticky` is first set by the first eviction; before it the render is main's. It lives in memory only.

**D3. "Never less than main"** means raw character positions: a position masked by main's scan of the same retained
lines with the same PEM state is masked here. Rendered strings are not compared, because a longer mask can pull later
text inside the 400-code-point cut.

**Suggestions (2026-12-23, one agent-mcp batch, both read-only).**

- Codex: keep the sticky design; return spans through an output array; collect before `mergeSpans`; save the render
  scan's spans too; first scan only on overflow, with the old PEM state; slice at the provider-entry boundary because
  an entry may hold `\n`; compare source positions; tier `heavy`. All taken.
- agy: the design is the smallest correct one; clamp a cut span before `\r`; keep PEM spans out of the carry and test
  it; guard a short or missing `sticky`; the second scan cannot be dropped. All taken. Not taken: a sibling
  `logSafeWindowSpans` that skips the first scan's render, because the render scan needs spans and strings together
  and one mechanism is less code.

**Known limits.** The view can mask more than a fresh whole window (accepted, as #128). A credential longer than the
400-line buffer, first recognisable after its start was evicted, leaves nothing to carry (same on main). Once 400
lines are held, a refresh with new lines scans twice.

**Open questions, answered.** Tier: `heavy` (both advisers; the redaction boundary is "security, secrets").
Over-masking against a fresh window: accepted. The longer-than-buffer credential: recorded, not fixed here.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the #139 input is masked through `shortpayload` after the eviction | the `#139` repro tests in `core/test/redact.test.js` and `web/test/shares.test.js` | pre-merge |
| O2 a late continuation and a split token cut by the eviction stay masked, LF and CRLF | the `#139` rolling, split-token and embedded-newline tests | pre-merge |
| O3 never masks less than main; existing suites green | the `#139` fixed-seed position test; `node --test core/test/*.test.js web/test/*.test.js` | pre-merge |
| O4 identical to main before the first eviction; PEM masks never extend the carry | the `#139` no-eviction and long-END-line tests | pre-merge |

## Steps

Every command below runs from the worktree root with
`NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules`
(the worktree has no `node_modules`). Every new test name contains `#139`.

1. `core/test/redact.test.js` (end of file, after line 845) then `core/src/redact.js:351-553`: write the tests first.
   Add a helper that mirrors D2 (`push`, scan 1 on overflow, PEM carry as in `evictedInBatches` at line 794, scan 2
   with `sticky` and `spansOut`) and returns the retained render and the retained `spansOut`. Tests:
   (a) the #139 input in one batch: lines 0 to 200 of the retained view are `[redacted]`;
   (b) rolling, `keep` 400, three batches, LF and CRLF: the seed `'f'.repeat(80)` plus 399 chain lines; one more
   chain line (this evicts the seed); then `shortpayload`. After the third batch the last line is `[redacted]`
   (`[redacted]\r` with CRLF). One line per refresh of the #139 input would not do: `shortpayload` would arrive 199
   refreshes before the seed leaves;
   (c) an 80-character hex token split 41/39 (a 40/40 split is already masked on main) with ` trailing prose` after
   the 39, and a Bearer token (`Bearer` on one line; an indented 20-character token and ` trailing prose` on the
   next), each cut by the eviction, LF and CRLF: assert the exact retained line, indent and `\r` included, e.g.
   `'  [redacted] trailing prose\r'`;
   (d) alignment by item, not by physical line: a retained item that contains `\n`, with a masked part and a visible
   part on each physical line, followed by a chain; assert that item's exact item-relative ranges in `spansOut`
   with literal expected offsets, then evict once more and assert the neighbouring item's render and ranges;
   (e) a 40-character-plus `-----END …-----` line that survives an eviction, followed by `harmless`: `harmless` is
   visible;
   (f) fixed seed, 3000 rounds, the line pool of the test at line 807 plus `'f'.repeat(80)`, `'ab~'.repeat(14)` and
   CRLF variants, random batches including one larger than `keep`: for each retained item, every non-PEM range of
   main's scan (same retained items and PEM state, `spansOut` and no `sticky`) lies inside the new view's ranges
   (interval containment). A substring comparison of rendered pieces is not enough: for raw `abc abc`,
   `[redacted] abc` against `abc [redacted]` passes it while the first `abc` leaks. PEM coverage needs no check
   here: both runs pass the same text and PEM state.
   Then implement D1.
   → red test: `node --test --test-name-pattern='#139' core/test/redact.test.js` fails on (a), (b), (c), (d) before
   the change to `redact.js`. Verify by the same command (0 fail) and `node --test core/test/redact.test.js` (0 fail).
   Deps: none
   Traps: synthetic values only; never mask less than main; do not touch `pemScan`/`pemSpans` (#128); do not change
   the string returned without the options; `mergeSpans` sorts in place; strip exactly one trailing `\r`; the render
   loop at 535-552 keeps the indent, so do not shift spans by it; `namedOnly` callers pass neither option.
   Skills: none
2. `web/test/shares.test.js` (after the PEM buffer test at line 274, same `setup`/`poll` pattern) then
   `web/shares.js:95-105`: write the tests first. (a) `openFor` a log whose first poll returns the 401 lines of #139:
   the first transmitted line, which is `shortpayload` after the 200-line cut, is `[redacted]`; (b) three polls as
   in step 1 (b), LF and CRLF: the last transmitted line of the third frame is `[redacted]`; (c) a first poll of 450
   lines (the seed and 449 chain lines, so the seed is evicted at once), a second poll of one chain line,
   `shortpayload`, `''` and `visible text`: no throw, and the second frame ends
   `['[redacted]', '[redacted]', '', 'visible text']`; (d) two polls that stay below 400 lines in total (use a wrapped token so masks exist): each transmitted
   frame equals `redactor.logSafeWindow(all lines so far).slice(-200)`, so nothing is fed back before the first
   eviction. Then implement D2.
   → red test: `node --test --test-name-pattern='#139' web/test/shares.test.js` fails on (a), (b) and (c) before the
   change to `shares.js`. Verify by the same command (0 fail) and `node --test web/test/shares.test.js` (0 fail).
   Deps: 1
   Traps: scan 1 uses the PEM state from before this eviction, so it runs before lines 99-102 update it; slice
   `sticky` with the same count as `rawLines`; the entry is created at `web/shares.js:362` and needs no new field
   (`sticky` starts `undefined`); the 200-line, 400-code-point and 48 KiB limits stay after masking; a masked line
   can be shorter than its source, so assert on `[redacted]`, not on clipped text.
   Skills: none
3. Manager: re-run both steps' checks and the red tests against `origin/main` sources, run
   `node --test core/test/*.test.js web/test/*.test.js` (0 fail), `graphify update .`, and the agy diff review; fix
   confirmed findings; fill Evidence and Review triage.
   Deps: 2
   Traps: agy needs `mode: "plan"` and its inputs in `.review/` (`.scout/prep-review.sh`); delete `.review/`
   afterwards; no edits while a review runs.
   Skills: second-opinion

## Post-merge

1. Lead: production gets the change only on a manual factory-gitops bump of the web image. No live call is needed for
   this fix; the next shared log exercises it.
2. Lead: close #139 with the merged PR (all outcomes are pre-merge).

## Tests

- `node --test --test-name-pattern='#139' core/test/redact.test.js` → 0 fail (fails before step 1's code).
- `node --test --test-name-pattern='#139' web/test/shares.test.js` → 0 fail (fails before step 2's code).
- `node --test core/test/*.test.js web/test/*.test.js` → 0 fail. Baseline on `388ecb1`: `core/test/redact.test.js`
  and `web/test/shares.test.js` together, 126 pass, 0 fail.

## Rollback

Revert the commit. No stored data changes: `entry.sticky` lives in the in-memory share entry.

## Deviations

None. Codex changed one test import in `web/test/shares.test.js` to a relative path so the suite used this
worktree's redactor; the manager restored the `@rfactory/core` import and ran the checks with the alias pointed at
the worktree instead (see Evidence).

## Evidence

Run by the manager on 2026-12-23. `@rfactory/core` was pointed at this worktree's `core/` through a scratch
`node_modules` entry placed first in `NODE_PATH`; the plan's `NODE_PATH` alone resolves it to the main checkout.

- 1: `node --test --test-name-pattern='#139' core/test/redact.test.js` → tests 6, pass 6, fail 0
- 1: `node --test core/test/redact.test.js` → tests 72, pass 72, fail 0 (three runs; an earlier run under load had 1 fail that did not recur)
- 1 red: `node --test --test-name-pattern='#139' core/test/redact.test.js` with `core/src/redact.js` from aa41b24 → tests 6, pass 2, fail 4: (a), (b), (c), (d)
- 2: `node --test --test-name-pattern='#139' web/test/shares.test.js` → tests 4, pass 4, fail 0
- 2: `node --test web/test/shares.test.js` → tests 64, pass 64, fail 0
- 2 red: `node --test --test-name-pattern='#139' web/test/shares.test.js` with `web/shares.js` from aa41b24 and step 1's `redact.js` → tests 4, pass 1, fail 3: (a), (b), (c)
- 3: `node --test core/test/*.test.js web/test/*.test.js` → tests 1413, pass 1387, fail 25; a copy of aa41b24 run the same way fails the same 25 tests by name (child-process, MCP-binary and browser tests; none in `redact.test.js` or `shares.test.js`)
- 3: `graphify update .` → graph.json, graph.html and GRAPH_REPORT.md updated
- 3: `node bench139.js` (scratch script, 400 held lines plus 1 new, median of 60) → main's render 2.6 ms; new scan 1 2.6 ms plus scan 2 2.4 ms, so about 2.6 ms more per refresh at the cap
- O1: `node --test --test-name-pattern='#139 \(a\)' core/test/redact.test.js web/test/shares.test.js` → both (a) tests pass
- O2: `node --test --test-name-pattern='#139 \((b|c|d)\)' core/test/redact.test.js` → pass (rolling LF and CRLF, split hex and Bearer, embedded newline)
- O3: `node --test --test-name-pattern='#139 \(f\)' core/test/redact.test.js` → pass (3000 rounds, interval containment); full suites: no failure that aa41b24 does not have
- O4: `node --test --test-name-pattern='#139 \((d|e)\)' web/test/shares.test.js core/test/redact.test.js` → web (d) no-eviction frames and core (e) long END line pass

## Review triage

- codex-plan r1: 5 findings
- codex-plan r1 F1 [blocker] the rolling fixture fed one line per refresh brings `shortpayload` in before the seed is evicted, so it never tests a late continuation => fixed (plan/2026-12-23-139-sticky-log-masks.md)
- codex-plan r1 F2 [blocker] the allowed substring comparison passes when a masked position is exposed (`abc abc`) => fixed (plan/2026-12-23-139-sticky-log-masks.md)
- codex-plan r1 F3 a 40/40 hex split is already masked on main, so the fixture would not go red; use 41/39 and assert the exact suffix => fixed (plan/2026-12-23-139-sticky-log-masks.md)
- codex-plan r1 F4 the embedded-newline and 450-line checks did not pin item alignment to an observable result => fixed (plan/2026-12-23-139-sticky-log-masks.md)
- codex-plan r1 F5 the no-eviction check compared the test helper with itself; exercise two below-cap polls through `openFor` => fixed (plan/2026-12-23-139-sticky-log-masks.md)
- agy-diff r1: 0 findings
