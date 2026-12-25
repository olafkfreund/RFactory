---
status: draft
issue: 237
tiers:
  1: "standard — one new input field through three model adapters and a prompt sentence, pinned by tests in each adapter and the call"
reviewers:
  - agy (plan) # step 1 is standard; Codex is out of quota until 2026-12-27
  - agy (diff) # a provider that did not implement (the manager, Claude, implements)
files:
  - core/src/brains/claude-cli.js
  - core/src/brains/openai-responses.js
  - core/src/brains/gemini.js
  - core/src/brains/claude-lookup-system-prompt.txt
  - core/test/claude-cli.test.js
  - core/test/openai-responses.test.js
  - core/test/gemini.test.js
  - web/call.js
  - web/test/call.test.js
  - graphify-out/**
  - plan/2026-12-25-237-honest-fallback.md
dependencies: []
---

# Plan: an answer never says RFactory can't do what it can (#237)

## Why

A spoken change or note that isn't recognised is answered as an ordinary question. The answering model has only read-only tools and is told nothing about what the call can do, so it says "I can't update descriptions. My tools here are read-only" (live, 2026-12-25), half a minute after RFactory updated that card.

## Proposed outcome

- **O1.** In a call with card changes, notes or screen sharing on, a spoken request for one of these that ends up as a question gets "I didn't catch that request, please say it again in one sentence", not "I can't".
- **O2.** The answer never says such a request was done.
- **O3.** In a call without the ability, the model is not told it exists, and may say it isn't available.
- **O4.** Ordinary questions, typed questions and calls without lookups get the same input as today.

## Design

The server knows the call's abilities, so it tells the model. `lookupAnswer` in `web/call.js` adds `callCan` to the brain options of a spoken question: "change cards" when `actions` exists and the project is writable (the test `notes.startCall` already uses), "take notes" when `notes` exists under the same condition, "share the board" when `shares` exists. An empty list is not sent. The three adapters add it to their input as a trusted field `call_can`, next to `earlier_turns`; it holds only these fixed words, never user text.

One sentence in the shared lookup prompt: when the question is really a request for something listed in `call_can`, say only that you didn't catch the request and ask to hear it again in one sentence that starts with "Hey Factory"; never say that RFactory can't do it, and never say it was done. For a request that is not listed, say it isn't available in this call.

**Rejected:** a fixed spoken reply on every fallback (many are real questions, such as "plan B for the release?"); a prompt sentence without `call_can` (false where changes are off).

**Risk:** the wording is up to the model, so tests prove the input and the prompt, and a live call proves the answer. The prompt text is not part of the destination approval hash, so no approval changes.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 asks to repeat | adapter and call tests for `call_can`, prompt test; then a live call with a cut request | post-merge |
| O2 never claims it was done | prompt test; the same live call | post-merge |
| O3 only real abilities are listed | call tests with actions, notes and shares each off, and a read-only project | pre-merge |
| O4 others are unchanged | tests that the field is absent for typed questions and an empty list | pre-merge |

## Steps

1. Tests first in the four test files: the field reaches each adapter's input and is absent when not given; the prompt names `call_can`; the call sends the right list per feature, and none for a typed question. Then change `web/call.js`, the three adapters and the prompt as designed → verify by `node --test` on the four files (new cases fail first, then pass), then the full core and web suites
   Deps: none
   Traps: a worktree's web tests load core from the main checkout, so run web tests with core from this worktree or repeat them after the merge; never run npm ci in a worktree
   Skills: none

## Post-merge

1. After the next RFactory deploy, in a test call say "Hey Factory, update the description of FCT <n>, write it on two separate lines" and stop there. The answer asks to repeat the request.

## Tests

`node --test` in `core` and in `web`: all pass.

## Rollback

Revert the commit.

## Deviations

None yet.

## Evidence

## Review triage
