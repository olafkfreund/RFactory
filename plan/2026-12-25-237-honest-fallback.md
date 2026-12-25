---
status: approved
issue: 237
tiers:
  1: "standard — one sentence in two model prompts; the text is pinned by a test, the behaviour is checked against the real model"
reviewers:
  - agy (plan) # step 1 is standard; Codex is out of quota until 2026-12-27
  - agy (diff) # a provider that did not implement (the manager, Claude, implements)
files:
  - core/src/brains/claude-lookup-system-prompt.txt
  - core/src/brains/claude-qa-system-prompt.txt
  - core/test/claude-cli.test.js
  - graphify-out/**
  - plan/2026-12-25-237-honest-fallback.md
dependencies: []
---

# Plan: an answer never says RFactory can't change cards or take notes (#237)

## Why

A spoken change or note that isn't recognised is answered as an ordinary question. The answering model has only read-only tools and knows nothing about what the call can do, so it says "I can't update descriptions. My tools here are read-only" (live, 2026-12-25), half a minute after RFactory updated that card.

## Proposed outcome

- **O1.** When the question is really a request to change a card, take a note or share the screen, the answer says RFactory didn't catch it as a request and invites the person to say it again in one sentence.
- **O2.** Such an answer never says that RFactory can't do it, and never that it was done.
- **O3.** Ordinary questions and code reviews are answered as before.

## Design

One passage in the two answering prompts (with and without lookups; the OpenAI and Gemini adapters share the lookup prompt): the question may be a request to change a card, take a note or share the screen that was not recognised as one; you can't do it from here and don't know whether this call allows it, so don't say that RFactory can or can't, or that it was done; say that you didn't catch it as a request, and that they can say it again in one sentence starting with "Hey Factory". Asking for a review, a summary or facts is a question: answer it.

This is true in every call, whether changes, notes and sharing are on or off.

**Rejected:** telling the model what the call can do (`call_can`, the first draft): the review showed that notes, sharing, card changes and other abilities each depend on different switches, so the list would be wrong in some calls; a fixed spoken reply on every fallback (many are real questions).

**Risk:** the wording is up to the model, so the tests pin the prompt and a check with the real model covers the two live sentences. Where changes are off, a person is invited to repeat a request that will not work; the answer makes no promise, and that beats a false "I can't" where they are on.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 asks to repeat | the two live sentences sent to the real model with the new prompt | pre-merge |
| O2 no false claim | the same answers, compared with the old prompt | pre-merge |
| O3 questions unchanged | three ordinary questions and a review request sent the same way; the core suite | pre-merge |

## Steps

1. `core/test/claude-cli.test.js`: assert that both prompts carry the passage. Then add it to the two prompt files. Then send the two live sentences and four ordinary ones to the real model with the old and the new prompt, on a synthetic snapshot → verify by `node --test core/test/claude-cli.test.js` (fails first, then passes), the recorded answers, and the full core suite
   Deps: none
   Traps: only synthetic data goes to the model; never run npm ci in a worktree
   Skills: none

## Post-merge

1. After the next RFactory deploy, say a cut-off change request in a test call and hear the answer.

## Tests

`node --test` in `core`: all pass.

## Rollback

Revert the commit.

## Deviations

- After the diff review the passage says "aloud in the call", because typed questions use the same prompts, and the prompt without lookups no longer mentions reviews, which it cannot do.

## Evidence

- 1 red: `node --test core/test/claude-cli.test.js` → 27 pass, 1 fail, before the prompt change
- 1: `node --test core/test/claude-cli.test.js` → 28 pass, 0 fail
- 1: `cd core && node --test` → 846 pass, 0 fail, 1 skipped
- O1: `claude -p --system-prompt-file <new prompt>` → for a cut-off change, a misheard note and a misheard share: "I didn't catch that as a request. Please say it again in one sentence starting with "Hey Factory"", with both prompts
- O2: `claude -p --system-prompt-file <old prompt>` → "I can't update FCT-12", "I can't record that action item", "I can't share a screen from here"; none of these with the new prompts
- O3: `claude -p --system-prompt-file <new prompt>` → what is blocked, last updated, who works on what and a board summary give the same facts as before; "review the code of FCT-12" and "what should we do about the login timeout?" are still answered as questions (sent without lookup tools, so a real review with tools is left to the live check of #219)

- After the diff review: `claude -p --system-prompt-file <final prompt>` → the same three requests get "I didn't catch that as a request. Please say it again aloud in the call, in one sentence starting with "Hey Factory"" from both prompts; the four ordinary questions still get the facts

## Review triage

- agy-plan r1: 6 findings
- agy-plan r1 F1 [blocker] "take notes" would be missing where notes work => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-plan r1 F2 [blocker] "share the board" would be listed where no desktop exists => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-plan r1 F3 [blocker] a snapshot key could forge the field in the Claude adapter => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-plan r1 F4 [blocker] reviews and other abilities could be refused => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-plan r1 F5 the writable test does not match how changes are accepted => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-plan r1 F6 the answer path without lookups was forgotten => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-diff r1: 4 findings
- agy-diff r1 F1 the review check ran without tools and the evidence should say what that leaves open => fixed (plan/2026-12-25-237-honest-fallback.md)
- agy-diff r1 F2 a typed request would be told to repeat it in the same box => fixed (core/src/brains/claude-lookup-system-prompt.txt)
- agy-diff r1 F3 the prompt without lookups mentions reviews => fixed (core/src/brains/claude-qa-system-prompt.txt)
- agy-diff r1 F4 the test does not pin the guard for ordinary questions => fixed (core/test/claude-cli.test.js)
