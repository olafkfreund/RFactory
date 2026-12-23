---
status: approved
issue: 139
author: olafkfreund
---

# Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer

## Problem

A shared log keeps the last 400 raw lines and shows the last 200, masked. When older lines leave the buffer, only the
state of private-key (PEM) blocks is carried over (`web/shares.js:95-105`). Every other mask is worked out again from
the lines that remain. A credential that is recognised only together with an evicted line is therefore shown once
that line is gone, although the same lines were masked a refresh earlier.

Synthetic repro from #139, confirmed on main (`388ecb1`): evict `['f'.repeat(80)]` and retain
`[...Array(200).fill('ab~'.repeat(14)), 'shortpayload', ...Array(199).fill('')]`. The whole window masks every line
through `shortpayload`; the evicted view shows them all.

The same gap applies to a token split over lines (hex, Base64, Bearer, key=value, JWT, AWS, GitLab, Linear, a
configured secret) whose first part is evicted.

## Proposed outcome

- **O1.** For the #139 input, the view after the eviction masks at least what the whole window masks: every line
  through `shortpayload` is `[redacted]`.
- **O2.** A wrapped credential stays masked when its continuation arrives after its start was evicted, and a split
  token cut by the eviction stays masked, with LF and with CRLF line endings.
- **O3.** The view never masks less than main: every raw character that main's view masks is still masked, and the
  existing suites stay green.
- **O4.** Until a share's first eviction the output is identical to main's, and private-key masks never extend the
  new carry (a harmless line after a long `-----END …-----` line stays visible, as on main).

## Affected users and systems

- People watching a shared log in a call (Meet or Teams desktop share): they see more `[redacted]`, never less.
- `core/src/redact.js` (`logSafeWindow`) and `web/shares.js` (`frameFor`, log view); their tests.
- The production web image, once the lead bumps factory-gitops. No stored data: the carry lives in the in-memory
  share entry.

## Constraints

- Must never mask less than main, measured on raw character positions.
- Must not keep evicted raw text any longer than today.
- Must not change any other caller of `logSafeWindow` or the string it returns.
- Synthetic credentials only in tests. No new dependency.
- No switch: the change only adds masks to an in-memory view, like #128.

## Open questions

1. Tier: `heavy` or, as #128 was graded, `standard`? Recommended and applied: `heavy`. Codex and agy both read the
   "security, secrets" rule as covering the redaction boundary; the cost is these three files.
2. May the evicted view mask more than a fresh whole window would? Recommended: yes, as #128 already accepts for PEM.
3. A credential longer than the 400-line buffer that is first recognisable only after its start was evicted leaves
   nothing to carry. Recommended: record it as a known limit, do not fix it here.
