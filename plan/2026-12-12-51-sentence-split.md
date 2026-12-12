---
status: approved
issue: 51
spec: spec/2026-12-12-51-sentence-split.md
coders:
  1: codex # Independent fix and regression assertions in the existing call test.
tiers:
  1: "light — one regex and a few assertions across two files"
reviewers:
  - codex # Check the reported quote case and the shared limits.
  - agy # Check punctuation preservation and regression coverage.
files:
  - web/call.js
  - web/test/call.test.js
  - plan/2026-12-12-51-sentence-split.md
dependencies: []
---

# Plan: Count quoted sentences in spoken answers

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Quoted and bracketed endings count toward the spoken cap, retain their punctuation, and leave the single-provider page answer complete. | Exact speech and page assertions in the lookup answer test | pre-merge |

## Steps

1. In `web/test/call.test.js:1524–1538`, extend the existing lookup test. For example, `The title is "Why jobs fail." Two? Three! Four.` must end in `Three!` when spoken. Check exact output for bracketed and nested endings such as `?”)`, plus a mid-sentence `(queued) today.` that must stay together. In `web/call.js:33`, extend the lookbehind after `[.!?]` with zero or more straight or right curly single/double quotes or closing round, square or curly brackets. Consume only the following whitespace. Verify with `node --test web/test/call.test.js`.
   Deps: none.
   Traps: Preserve the limits of three spoken sentences and two per compared provider. Retain the existing full single-provider page-text and markdown assertions.

## Post-merge

No live check is required for this text-only regression.

## Tests

With web dependencies available, `node --test web/test/call.test.js` passes, including the quoted-title regression.

## Rollback

Revert the splitter change and its regression assertions together.

## Deviations

- Step 1: Codex (light tier, gpt-6-luna) wrote the tests correctly but left `web/call.js:33` unparseable (the regex lost its slashes). The lead fixed that one line instead of a standard-tier retry: a one-line correction costs less than a fresh run.

## Evidence

- 1 red: `node --test web/test/call.test.js` with the old `web/call.js` and the new assertions → 107 passed, 1 failed (the quoted-title case).
- 1: `node --test web/test/call.test.js` → 108 passed, 0 failed.

## Review triage

- agy (gemini-4-neon-medium), read-only diff review: no findings. A first agy run was refused by its guard (`denied_actions`, it tried to read the reviewer contract outside the worktree); the retry gave the files inline.
