---
status: draft
issue: 235
tiers:
  1: "standard — one more regular expression decides that speech is a note request; pinned by positive and negative tests in core/test/hearing.test.js"
reviewers:
  - agy (plan) # step 1 is standard; Codex is out of quota until 2026-12-27
  - agy (diff) # a provider that did not implement (the manager, Claude, implements)
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - docs/hearing.md
  - graphify-out/**
  - plan/2026-12-25-235-misheard-note.md
dependencies: []
---

# Plan: "please note" heard as "please know" is still a note request (#235)

## Why

In two live standups on 2026-12-25 the line "Hey Factory, please note an action item for Dev: update the runbook by Friday." was heard as

- "police know that action item for Dev update the runbook by Friday" (Meet captions)
- "please know of an action item for dev, update the runbook by Friday." (own transcription)

`NOTE` in `core/src/call/hearing.js` needs the word "note", so both became questions and nothing was noted.

## Proposed outcome

- **O1.** With notes on, both heard lines above are note requests, in both listening modes.
- **O2.** Ordinary questions with "know" stay questions, such as "do you know of an action item for Dev?", "please, do you know the decision?" and "please let me know the decision".
- **O3.** With notes off, nothing changes.

## Design

A second expression, `NOTE_MISHEARD`, next to `NOTE`, matching only at the start of the request:

- "please" or "police", then "know" or "no" (police also with "note"),
- optionally "of", "that" or "about", optionally "a", "an", "the" or "this",
- then "action item", "action for", "decision" or "blocker" as a whole word.

A request is a note when `NOTE` or `NOTE_MISHEARD` matches. The text is passed on as heard; the note step already works from free text, and a request it can't use falls back to a question as today.

**Rejected:** correcting the text before use (the record should show what was heard); accepting "know" without "please" (that is how real questions start); accepting any words after "please know" (too broad).

**Risk:** a real "please know the decision is …" becomes a note. That is a fair reading, and notes stay pending until an approver accepts them.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 both heard lines are notes | new cases in `core/test/hearing.test.js`, failing first | pre-merge |
| O2 questions stay questions | new negative cases in the same test | pre-merge |
| O3 notes off is unchanged | the same lines in the existing notes-off test | pre-merge |

## Steps

1. `core/test/hearing.test.js`: add the heard lines and close variants to `noteRequests`, and the questions to `unchanged`. Then add `NOTE_MISHEARD` in `core/src/call/hearing.js` and use it where `NOTE` decides the kind. Add one sentence to "Captions or audio for spoken commands" in `docs/hearing.md` → verify by `node --test core/test/hearing.test.js` (new cases fail first, then all pass), then the full core and web suites
   Deps: none
   Traps: live calls run from the main checkout, so do not pull there while a call runs; never run npm ci in a worktree
   Skills: none

## Post-merge

1. After the next RFactory deploy, a live captions or audio standup notes the action item.

## Tests

`node --test core/test/hearing.test.js`, then `node --test` in `core` and in `web`: all pass.

## Rollback

Revert the commit.

## Deviations

None yet.

## Evidence

## Review triage
