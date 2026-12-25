---
status: approved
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

`NOTE` in `core/src/call/hearing.js` is anchored at the start of the request and doesn't allow "please know of an" or "police know that" there, so both became questions and nothing was noted.

## Proposed outcome

- **O1.** With notes on, both heard lines above are note requests, in both listening modes.
- **O2.** Ordinary questions with "know" stay questions, such as "do you know of an action item for Dev?", "please, do you know the decision?" and "please let me know the decision", and "please no decision yet" is not a note.
- **O3.** With notes off, nothing changes.

## Design

A second expression, `NOTE_MISHEARD`, next to `NOTE`, matching only at the start of the request:

- "please know", "police know" or "police note",
- optionally "of", "that" or "about", optionally "a", "an", "the" or "this",
- then something to record, as strict as in `NOTE`: "action [item] for" and a word; "decision" or "blocker" followed by ":", "," or "." and a word, or by "is" or "was".

A caption that opens with a bare "Factory" (no "Hey") already wakes for note requests, and does so for these too.

A request is a note when `NOTE` or `NOTE_MISHEARD` matches. The text is passed on as heard; the note step already works from free text, and a request it can't use falls back to a question as today.

**Rejected:** correcting the text before use (the record should show what was heard); accepting "know" without "please" (that is how real questions start); accepting any words after "please know" (too broad); accepting "no" for "know" ("please no decision yet" is a real sentence).

**Risk:** a real "please know the decision is …" becomes a note. That is a fair reading, and notes stay pending until an approver accepts them. A caption that is dispatched while it still reads "police know that" is answered as a question first; that limit exists for every kind of request and is not changed here.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 both heard lines are notes | new cases in `core/test/hearing.test.js`, failing first | pre-merge |
| O2 questions stay questions | new negative cases in the same test | pre-merge |
| O3 notes off is unchanged | the same lines in the existing notes-off test | pre-merge |

## Steps

1. `core/test/hearing.test.js`: add the heard lines and close variants to `noteRequests`, and the questions to `unchanged`; add one test that sends both heard lines through captions mode (with "Hey Factory" and with a bare "Factory") and through settled audio, and checks that a bare "Factory" question stays silent. Then add `NOTE_MISHEARD` in `core/src/call/hearing.js` and use it where `NOTE` decides the kind. Add one sentence to "Captions or audio for spoken commands" in `docs/hearing.md` → verify by `node --test core/test/hearing.test.js` (new cases fail first, then all pass), then the full core and web suites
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

- 1 red: `node --test core/test/hearing.test.js` → 64 pass, 2 fail (the notes list and the #235 test), before the change
- 1: `node --test core/test/hearing.test.js` → 66 pass, 0 fail
- 1: `cd core && node --test` → 845 pass, 0 fail, 1 skipped
- 1: `cd web && node --test` → 1074 pass, 0 fail, 2 skipped (a first run had 5 failures: the borrowed core module was older than #217)
- O1: `node --test core/test/hearing.test.js` → both heard lines are notes in captions and in settled audio
- O2: `node --test core/test/hearing.test.js` → eight questions and negations keep their kind
- O3: `node --test core/test/hearing.test.js` → the notes-off test runs the same lines and passes

## Review triage

- agy-plan r1: 6 findings
- agy-plan r1 F1 neither listening mode is tested => fixed (plan/2026-12-25-235-misheard-note.md)
- agy-plan r1 F2 "please no decision yet" and standup phrases would become notes => fixed (plan/2026-12-25-235-misheard-note.md)
- agy-plan r1 F3 bare "Factory" opens to the new match without saying so => fixed (plan/2026-12-25-235-misheard-note.md)
- agy-plan r1 F4 "action for ?" would match => fixed (plan/2026-12-25-235-misheard-note.md)
- agy-plan r1 F5 the reason given for the miss is wrong => fixed (plan/2026-12-25-235-misheard-note.md)
- agy-plan r1 F6 captions that grow or are corrected later are not covered => rejected: true for every kind of request today, recorded under Risk
- agy-diff r1: 2 findings
- agy-diff r1 F1 [blocker] the captions line is not sent through settled audio => fixed (core/test/hearing.test.js)
- agy-diff r1 F2 the full suites are missing from the evidence => fixed (plan/2026-12-25-235-misheard-note.md)
