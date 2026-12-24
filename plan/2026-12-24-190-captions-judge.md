---
status: draft
issue: 190
tiers:
  1: "standard — a new branch in the standup judge (desktop/verify/standup.js:229) that makes captions command turns less strict; pinned by positive and negative regression tests in desktop/verify/standup.test.js"
reviewers:
  - agy (plan) # agent-team mode: step 1 is standard, so the plan gets a review; Codex is out of quota until 2026-12-27
  - agy (diff) # agent-team mode: diff review by a provider that did not implement (the manager, Claude, implements)
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - graphify-out/**
  - plan/2026-12-24-190-captions-judge.md
dependencies: []
---

# Plan: captions command turns pass on kind plus a shared content word (#190)

## Why

The #190 wake fix (PR #194, prod sha-fe19935) works live. In the 2026-12-24 recheck (r17 captions standup, demo4) the bot heard and dispatched every command turn as the right kind. The share turn passed. Each run still failed two checks, because Meet's captions changed one word and the captions judge needs the exact text:

- r17: script "please note an action item for Dev: update the runbook by Friday." was heard as "please note that an action item for Dev update the runbook by Friday." (kind `note`).
- demo4: script "please note the decision: we ship the login fix on Friday." was heard as "please note the decision we ship to login fix on Friday." (kind `note`).

These are Meet speech-recognition word errors, not product faults. The owner chose (2026-12-24) to make captions command turns pass when the kind matches and the text shares a content word, like the audio judge does since #170.

## Proposed outcome

- **O1.** In captions (platform) mode, a non-question command turn (any turn whose kind is checked: note, share, decision and the like) passes when the heard kind equals the turn's kind and the heard text, after a leading "please" and the command word, shares at least one content word with the script text after the same words. "please note that an action item for Dev update the runbook by Friday." and "please note the decision we ship to login fix on Friday." pass.
- **O2.** What stays `ambiguous` in captions mode: a command turn heard with the wrong kind; a command turn whose text shares no content word beyond "please" and the verb (for example "please note the weather is nice"); a misheard question (questions stay exact, apart from the lost "please" that #190 already accepts); a second question; an update turn heard as a question. Audio mode is unchanged.
- **O3.** A live captions standup and a captions demo pass the note turns.

## Design

In `judge` (desktop/verify/standup.js:224-231) the captions branch becomes: a turn of kind `ask` keeps the exact check (with or without a leading "please"); any other turn needs `sharedWords(body(heard), body(script)) > 0`, where `body` strips the wake, a leading "please" and the first word after it (the command verb). The kind check before it (`turn.kind !== 'ask' && question.kind !== turn.kind`) stays. Stripping "please" and the verb stops every "please note …" from matching any other "please note …" through those two words alone. `sharedWords` already ignores short words and the `COMMON` list, and counts split or cut words, so its behaviour is the same as in audio mode.

Alternatives rejected: keep strict and close #190 (captions runs keep failing on Meet's word errors); a word-error-rate threshold (new tuning for no extra signal).

Risk: a captions command turn could pass with a word misheard in the note. That is intended: the test checks that the bot heard and dispatched the command, not Meet's accuracy. The bot stores the text Meet gave it.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 captions command turns pass on kind plus a shared content word | `node --test desktop/verify/standup.test.js` (new #190 judge test with both live strings) | pre-merge |
| O2 wrong kind, no shared word, misheard question, second question stay ambiguous | same file: the new negative cases plus the existing #170/#190 and "is ambiguous and still allows leave" tests | pre-merge |
| O3 live captions standup and demo pass the note turns | lead's live run on the released image | post-merge |

## Steps

1. desktop/verify/standup.js:221-231: add `body()` next to `normalize` (~line 90) and the new captions branch from the Design. Test first: in desktop/verify/standup.test.js (~line 136) rework the #190 test. Both live strings pass for the `note` turn. "PLEASE NOTE THE WEATHER IS NICE" stays ambiguous. The lost-"please" case still passes. Replace the old "other text" case ("AN ACTION ITEM …", which now shares words) with the weather string. Run it red, then implement. → verify by `node --test desktop/verify/standup.test.js`
   Deps: none
   Traps: keep questions exact in captions (the #170 test "stays ambiguous in captions" must still pass); `expected` already strips the wake; the host may be loaded, so run the single file.
   Skills: none

## Post-merge

1. Lead: no prod deploy is needed (harness only). Rerun one captions standup and one captions demo from main with `VERIFY_WAV_DIR` set. Expect `standup-note`, `standup-note-heard`, `standup-decision` and `standup-decision-heard` to PASS (O3). Then close #190 and tick O5 on #57.

## Tests

- `node --test desktop/verify/standup.test.js`: all pass.
- Final: `node --test desktop/verify/*.test.js`: all pass.

## Rollback

Revert the PR. The captions judge goes back to exact text.

## Deviations

None yet.

## Evidence

## Review triage
