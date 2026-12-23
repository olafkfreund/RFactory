---
status: approved
issue: 139
intent: intent/2026-12-23-139-sticky-log-masks.md
---

# Spec: sticky non-PEM masks for the share log window

## Design

The share entry remembers, for each raw line it still holds, the non-PEM masks that line ever received
(`entry.sticky`), and feeds them back into every later scan. A mask found while the earlier context was present
therefore survives that context's eviction, and it keeps seeding the wrap chain for lines that arrive later.

### D1. `logSafeWindow` gains two options (`core/src/redact.js:351-553`)

Both apply only to the array-of-strings form. Any other input ignores them.

- `options.sticky`: an array aligned with the input array. `sticky[i]` is a list of `[start, end]` pairs, UTF-16
  offsets relative to the start of item `i`. A missing, short or `undefined` entry means no spans.
- `options.spansOut`: an array the caller passes empty. It is filled with one list per input item, in the same form:
  the merged non-PEM spans of this scan, after the span extension, cut to each item.

Rules:

1. Sticky spans are added to `spans` after the PEM spans and before the span-extension loop
   (`redact.js:518-531`), so they count for `ends` and a chain continues from them.
2. `spansOut` is taken from `spans.slice(pem.length)` only, never from the PEM spans, and before
   `mergeSpans(spans)` at `redact.js:532` (it sorts in place and loses the PEM prefix).
3. Items are the caller's array items, not redactor lines: an item may contain `\n`, so the offsets come from the
   item lengths plus one for each join, not from `value.split('\n')`.
4. A span cut at an item's end stops before that item's trailing `\r`, so on a CRLF log it still ends on a
   `lineEnds` offset and still seeds the extension. Empty spans are dropped.
5. Every input sticky span appears in `spansOut` (the scan is a union), so the carry only grows.
6. The returned strings are unchanged when neither option is given.

### D2. `web/shares.js` `frameFor`, log view (`web/shares.js:95-105`)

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

- Scan 2 is main's scan with spans added, so it cannot mask less than main. Its own spans are saved too, because
  dropping a leading line can create a token edge that only the retained window recognises (Codex).
- `entry.sticky` is set first by the first eviction. Before that, scan 2 runs exactly as on main (O4).
- `entry.sticky` is sliced at the same item boundary as `entry.rawLines`. A batch of more than 400 lines makes
  `sticky` shorter than the held lines in scan 1; rule D1 covers it.
- State is in memory only. An entry without `sticky` behaves as on main.

### D3. What "never less than main" means

Coverage of raw character positions: a position masked by main's scan of the same retained lines with the same PEM
state is masked here. Rendered strings are not compared directly, because a longer mask shortens a line and can bring
later harmless text inside the 400-code-point cut.

### Suggestions taken

- Codex: an output array, not a second public function; collect before `mergeSpans`; save scan 2's spans too; run
  scan 1 only on overflow and with the old PEM state; slice at the provider-entry boundary because an entry may hold
  `\n`; compare source positions in the differential test; tier `heavy`.
- agy: the design is the smallest correct one (every bounded rule completes long before its start is evicted); clamp
  a cut span before `\r`; keep PEM spans out of the carry, with a test; guard a short or missing `sticky`; a second
  scan is required (the first one's output cannot replace it).
- Not taken: agy's sibling `logSafeWindowSpans` that skips the render in scan 1. Scan 2 needs the spans and the
  render together, so one mechanism serves both; scan 1's discarded render is a small cost.

## Alternatives rejected

- Carry one flag, "a chain is open at the boundary": misses split tokens.
- Re-scan with N evicted context lines: a chain has no bound, so no N is exact, and it keeps evicted raw text longer.
- Use scan 1's output for the retained lines and drop scan 2: the retained-only scan and the #128 PEM carries can
  mask more than the larger window, so main's masks would be lost.
- Always collect sticky spans, also before the first eviction: simpler, but it changes output on shares that never
  evict (a token at the end of a short window that a later line glues onto).
- Split provider entries on `\n` when they arrive: changes how main counts the 400 lines.

## Risks

- More masking than a fresh whole window, wherever an earlier context masked a position. Accepted (as #128).
- Cost: once a share holds 400 lines, each refresh with new lines scans twice (about 400 + batch lines, then 400).
  The existing timing tests in `core/test/redact.test.js` stay as the guard; no new budget is set.
- Known limit: a credential longer than the 400-line buffer, first recognisable only after its start was evicted,
  leaves no span to carry. Same on main.
- Offsets: wrong CRLF or indent handling would move a mask. Covered by the CRLF and Bearer boundary tests.
- Hosts: none until the lead bumps factory-gitops; then the production web pod.

## Verification

- O1: the #139 input through a shares-like helper in `core/test/redact.test.js` and through the real `frameFor` in
  `web/test/shares.test.js`; both fail on main.
- O2: a rolling test where the continuation arrives after the seed was evicted; a split hex token and a split Bearer
  token with an indented CRLF suffix and visible trailing prose, cut at the eviction; one provider entry with an
  embedded `\n`.
- O3: a fixed-seed random test comparing masked raw positions with main's scan of the same retained lines, PEM state
  and batch boundaries; `node --test core/test/*.test.js web/test/*.test.js` with 0 fail.
- O4: a test that a share below 401 lines renders exactly as `logSafeWindow` without options; a test that a harmless
  line after a 40-character-plus `-----END …-----` line that survived an eviction stays visible.
