---
status: approved
issue: 132
tiers:
  1: "standard — local new check on the redaction path, add-only, with a red and green regression test"
  2: "standard — one refusal branch in the call's request path, with a regression test"
reviewers: [codex, agy]
# codex (diff): checks that no path masks less than main and that the refusal cannot be bypassed.
# agy (diff): checks false positives on ordinary speech and the test coverage of the acceptance list.
files:
  - core/src/redact.js
  - core/test/redact.test.js
  - web/call.js
  - web/test/call.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - plan/2026-12-17-132-wrapped-spoken-secrets.md
dependencies: []
---

# Plan: Refuse a spoken request that carries a wrapped credential

## Why

Follow-up to #28. Card descriptions and log shares refuse or mask a credential that is wrapped across lines
(`containsPreviewCredential` in `core/src/redact.js`: `containsNormalisedSecret` plus the named rules on four views of
the text). The spoken request in a call only passes through `redactor.toModel` (`web/call.js`, `addressed`), which
matches a registered secret as one exact string and a named token on one line. A secret read aloud in pieces, or
pasted with line breaks, reaches the model, the page event and the action, note and investigation paths unmasked.

## Proposed outcome

- **O1.** A request that contains a registered secret split by line breaks or spaces is refused: the model is not called and no event carries the secret.
- **O2.** A request that contains a named credential (token prefix, key and value, bearer) split by line breaks or spaces is refused the same way.
- **O3.** Ordinary speech, on one line or several, reaches the model unchanged, also when it names a token prefix. A request in which `toModel` masks something is refused too (changed after review round 1, see Deviations).

## Design

**Decision: refuse, not mask.** Reasons:

- A token split by spaces has no reliable end: the words after it may be token or speech, so a mask would either leak
  the tail or eat the sentence.
- `containsNormalisedSecret` answers yes or no on a normalised copy; it has no offsets in the original text to mask.
- It is what the #28 check already does for card descriptions (`previewableText` refuses).
- A refusal never masks less than main: the text main would have sent is not sent at all.

**The check**, one new exported function `containsSpokenCredential(text, redactor)` in `core/src/redact.js`, true when
any of these holds:

1. `containsPreviewCredential(text, redactor)`: the #28 check, unchanged. It runs `containsNormalisedSecret` (a
   registered secret in any spacing) and the named rules on the four views. It is also true for anything `toModel`
   masks on one line, so such a request is now refused where main masked and answered it. That is deliberate: the
   words after a masked piece may belong to the credential (`password: first second`, a token whose first group
   already matches), and main sends them on.
2. A named token split by spaces, which the #28 views do not join. Each token prefix (`sk-` and `bearer` only at a
   word start, because "task-1 is done and task-2 ..." is speech) (`gh?_`, `glpat-`, `github_pat_`, `sk-`, `xox?-`, `AKIA`, `ASIA`, `acw_`, `cfk_`, `rfk_`,
   `lin_api_`, `eyJ` for a JWT (found by its first 40 characters, since its dots may lie further on), `bearer`) is joined with the words after it, one word at a time, until a token rule
   first matches, so a token may end at a word end. Joining stops at 64 characters, which is more than any rule's
   minimum and keeps a 64 KiB line linear; words are not counted, so a token read out one character at a time is found.
   That first match must contain a digit, because ordinary words can fill a token body ("the sk- prefix in the
   documentation today"); AWS ids are capitals only and need none. `bearer` is also an English word, so the word
   after it must contain a digit ("the bearer token in PR 42" is speech). The scan also runs on the text with its line
   breaks joined, for a wrapped prefix with a body split by spaces.
3. The key-and-value label `api key` in two words, followed by `:` or `=` and a value, as captions spell `apikey`;
   on the text and on its joined view. The same for an invite passcode with spaces around its `pwd` or `=`.

**The call**, `addressed` in `web/call.js`: every spoken request passes here before any model, action, note,
investigation, share or watch path, and the check runs first. When it is true the question's text becomes
`[redacted]`, its copied `providerRequest` is dropped, the `question` event carries `[redacted]`, the bot says a fixed
sentence and nothing is queued or looked up. The card keys that hearing rebuilds from the words (a watch's `key`, a
share's `target.card_key`) are checked as well. One caption block gets one spoken refusal, however many refused
requests it holds, and no new one is queued while a refusal is still being spoken. A `leave` request is still
obeyed (its text is not used), so a credential cannot keep the bot in the call. The speaker label and the caption id
get the same check: one that holds a credential (a number is checked as its digits), is longer than 256 characters or is not a string or number becomes
`[redacted]` whole, where main masked the matching part.

**Alternatives rejected**

- Mask the spans: needs offset mapping from the normalised views and a guess at where a split token ends.
- Refuse only wrapped credentials and keep main's mask-and-answer on one line (the first design): both reviewers
  showed that the continuation of a partly masked credential still reached the model.
- Join all whitespace and test the token rules (the first design): ordinary words complete a token body, and a rule
  with an end boundary (`ASIA`) is missed when speech follows.

**Risks**

- False refusal: a request that names a prefix and has a digit in the next few words ("ghp_ tokens from 2024 ..."),
  or one with a 40-character unbroken run. The cost is a repeated question.
- Not covered: a split token with no digit in its first matching words (about 3% of 20-character bodies, far fewer
  for real key lengths); a split bearer value whose first word has no digit; a prefix itself split by spaces
  (`g h p _`), or a label wrapped inside its word with its value on the next line and split by spaces
  (`bea`, `rer`, then the pieces); an `sk-` token glued to the word before it and then split; other labels in two words (`pass word:`); a dotted token that does not start with `eyJ`; a registered secret that contains whitespace and is
  shorter than 8 characters without it (the #28 helper's floor).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A request that contains a registered secret split by line breaks or spaces is refused: the model is not called and no event carries the secret. | `core/test/redact.test.js` and `web/test/call.test.js` tests named `#132` | pre-merge |
| O2 A request that contains a named credential split by line breaks or spaces is refused the same way. | the same tests | pre-merge |
| O3 Ordinary speech reaches the model unchanged, also when it names a token prefix; a request in which `toModel` masks something is refused too. | the same tests, plus the existing "caption credentials are redacted for brain" test and the full suites | pre-merge |

## Steps

1. `core/src/redact.js` (after `containsPreviewCredential`, and the export line): add `containsSpokenCredential` as designed; `core/test/redact.test.js`: add the `#132` test with synthetic values → verify by `node --test core/test/redact.test.js`
   Deps: none
   Traps: never mask less than main; do not change `toModel`, `containsPreviewCredential` or any existing rule; synthetic values only; a heard line can be 64 KiB, so the scan must stay linear.
   Skills: none
2. `web/call.js` `addressed` (about line 745): refuse as designed; `web/test/call.test.js`: add the `#132` test and change "caption credentials are redacted for brain" to expect the refusal → verify by `node --test web/test/call.test.js`
   Deps: 1
   Traps: `leave` must still work; the `question` event must not carry the heard text of a refused request; run `graphify update .` after the code change.
   Skills: none

## Post-merge

1. None needed for the outcomes. Production changes only on a manual factory-gitops bump.

## Tests

- Red: the `#132` tests and the changed caption test with HEAD's `core/src/redact.js` and `web/call.js` → fail.
- Green: `node --test core/test/redact.test.js web/test/call.test.js` → pass.
- Full: `node --test core/test/*.test.js web/test/*.test.js` → no failure.

## Rollback

Revert the commit. No data or configuration changes.

## Deviations

- Design, after review round 1: the first design refused only wrapped credentials and kept main's mask-and-answer for
  a one-line credential. Both reviewers showed that the rest of a partly masked credential still reached the model, so
  every request in which the #28 check finds a credential is refused. O3 and its Done-when row were reworded, and the
  existing test "caption credentials are redacted for brain" now expects the refusal.
- Design, rounds 1 to 3: the space scan was rebuilt (token prefixes, a match at a word end, a digit, a 64-character
  reach) and gained `lin_api_`, `eyJ`, `bearer` and the two-word `api key` label.
- Step 2, rounds 2 and 3: the check runs before the watch branch and covers the rebuilt card keys, the speaker label
  and the caption id; one spoken refusal at a time.
- These edits changed approved sections (Proposed outcome, Design, Done when, Steps), so the plan needs the owner's
  approval again before the lead records it.

## Evidence

Run on the final tree, 2026-12-17. The pattern selects the three `#132` tests and the changed caption test.

- 1: `node --test --test-name-pattern='#132' core/test/redact.test.js` → 1 test, 1 pass, 0 fail
- 1 red: `node --test --test-name-pattern='#132|caption credentials are redacted' core/test/redact.test.js web/test/call.test.js` with HEAD's `core/src/redact.js` and `web/call.js` → 4 tests, 0 pass, 4 fail (`containsSpokenCredential is not a function`; the split request reaches the brain)
- 2: `node --test --test-name-pattern='#132|caption credentials are redacted' core/test/redact.test.js web/test/call.test.js` → 4 tests, 4 pass, 0 fail
- 2: `node --test core/test/*.test.js web/test/*.test.js` → 1402 tests, 1399 pass, 0 fail, 3 skipped
- 2: `graphify update .` → Code graph updated
- O1: `node --test --test-name-pattern='#132' core/test/redact.test.js web/test/call.test.js` → 3 tests, 3 pass, 0 fail
- O2: `node --test --test-name-pattern='#132' core/test/redact.test.js web/test/call.test.js` → 3 tests, 3 pass, 0 fail
- O3: `node --test core/test/*.test.js web/test/*.test.js` → 1402 tests, 1399 pass, 0 fail, 3 skipped

Notes: this adds 3 tests. In two of the full runs during the work, while the host load was above 20,
`core/test/github-web.test.js` "version probe timeout leaves no child; next snapshot succeeds" failed; it passed alone
three times and in every later full run (more than ten), and its file is untouched. Worst measured time of the check on a 64 KiB
line: about 110 ms for a line made only of token prefixes, 12 ms for ordinary words.
- Lead rerun 2026-12-17 (scratchpad rg.sh): red 215 passed, 4 failed; green 219 passed, 0 failed; full suites 1399 passed, 0 failed, 3 skipped. Lead accepts the post-approval design change (refuse instead of mask, including one-line credentials main masked) under the owner's 2026-12-17 blanket approval; it meets the issue's 'masked or refused'.

## Review triage

Diff reviews through agent-mcp, read-only. Codex ran rounds 1 to 9, agy rounds 1 to 4, 6 and 7. Final verdicts:
Codex READY (round 9), agy READY (round 7; after it only the invite passcode rule changed).

- codex r1: 7 findings
- codex r1 F1 [blocker] a bearer or key-and-value value split by spaces is not found => fixed (core/src/redact.js)
- codex r1 F2 [blocker] a split token after punctuation is not found => fixed (core/src/redact.js)
- codex r1 F3 [blocker] `ASIA` with speech after it misses its end boundary => fixed (core/src/redact.js)
- codex r1 F4 [blocker] the rest of a token whose first piece is masked reaches the model => fixed (core/src/redact.js)
- codex r1 F5 [blocker] a 512-character window misses a token split by a long gap => fixed (core/src/redact.js)
- codex r1 F6 talk about a prefix ("the sk- prefix in the documentation today") is refused => fixed (core/src/redact.js)
- codex r1 F7 each word rebuilds a window: 256 ms on a 64 KiB line => fixed (core/src/redact.js)
- codex r2: 6 findings
- codex r2 F1 [blocker] a watch is dispatched before the check => fixed (web/call.js)
- codex r2 F2 [blocker] a token read out one character at a time passes the 32-word limit => fixed (core/src/redact.js)
- codex r2 F3 [blocker] a JWT split by a space is not found => fixed (core/src/redact.js)
- codex r2 F4 [blocker] a split credential in the speaker label or id reaches the question event => fixed (web/call.js)
- codex r2 F5 [blocker] a registered secret with whitespace, under 8 characters without it, split again => rejected: the floor of the #28 helper `containsNormalisedSecret`, left unchanged; registered secrets are keys without whitespace
- codex r2 F6 a line without spaces makes word extraction quadratic => fixed (core/src/redact.js)
- codex r3: 4 findings
- codex r3 F1 [blocker] a JWT whose second dot lies past the reach => fixed (core/src/redact.js)
- codex r3 F2 [blocker] a watch key rebuilt with its hyphen is not checked => fixed (web/call.js)
- codex r3 F3 the label `api key` in two words is not found => fixed (core/src/redact.js)
- codex r3 F4 every refused request in a caption block queues its own spoken refusal => fixed (web/call.js)
- codex r4: 2 findings
- codex r4 F1 [blocker] a split token glued to the word before it => fixed (core/src/redact.js), except `sk-`: rejected there, because "task-1 is done and task-2 ..." is speech; listed in Risks
- codex r4 F2 spoken refusals pile up across caption blocks => fixed (web/call.js)
- codex r5: 3 findings
- codex r5 F1 [blocker] a prefix wrapped by a line break with its body split by spaces => fixed (core/src/redact.js)
- codex r5 F2 a speaker label that is not a string skips the check => fixed (web/call.js)
- codex r5 F3 labels are scanned again for every request of a caption => fixed (web/call.js)
- codex r6: 3 findings
- codex r6 F1 [blocker] the `api key` label wrapped by a line break => fixed (core/src/redact.js)
- codex r6 F2 [blocker] `bearer` wrapped inside the word, its value on the next line and split by spaces => rejected: not a plausible caption or paste; listed in Risks
- codex r6 F3 [blocker] a numeric caption id equal to a registered secret => fixed (web/call.js)
- codex r7: 1 findings
- codex r7 F1 an invite passcode separated from `?pwd=` by a space => fixed (core/src/redact.js)
- codex r8: 1 findings
- codex r8 F1 spaces before `pwd` or around its `=` => fixed (core/src/redact.js)
- codex r9: 1 findings
- codex r9 F1 a boolean speaker label is passed on as it is (P3) => rejected: not a credential, and main passes it the same way
- agy r1: 5 findings
- agy r1 F1 [blocker] talk about a token prefix is refused => fixed (core/src/redact.js)
- agy r1 F2 [blocker] split tokens after punctuation, split bearer, `ASIA` before a word and `lin_api_` are not found => fixed (core/src/redact.js)
- agy r1 F3 per-word string work on long lines => fixed (core/src/redact.js)
- agy r1 F4 tests miss those cases => fixed (core/test/redact.test.js)
- agy r1 F5 a 40-character run is refused on several lines but not on one (P3) => fixed (core/src/redact.js)
- agy r2: 3 findings
- agy r2 F1 quadratic on a 64 KiB line without whitespace => fixed (core/src/redact.js)
- agy r2 F2 "the bearer of the message about FCT-12" is refused (P3) => fixed (core/src/redact.js)
- agy r2 F3 the call test refuses only questions (P3) => rejected: one branch refuses every kind before queueing; a watch and a leave are tested
- agy r3: 2 findings
- agy r3 F1 a JWT whose second dot lies past the reach => fixed (core/src/redact.js)
- agy r3 F2 Deviations still said "None yet" (P3) => fixed (plan/2026-12-17-132-wrapped-spoken-secrets.md)
- agy r4: 2 findings
- agy r4 F1 the review copy of the diff was behind the working tree (P3) => fixed (plan/2026-12-17-132-wrapped-spoken-secrets.md)
- agy r4 F2 no test for a share's rebuilt card key or a string id (P3) => rejected: both go through the tested `label` and key check
- agy r5: not obtained (not requested: round 5 went to Codex only)
- agy r6: 1 findings
- agy r6 F1 the `api key` rule does not run on the joined view (P3) => fixed (core/src/redact.js)
- agy r7: 0 findings

agy r6 ended as `failed`, reason `modified_workspace`: the manager edited the worktree while it ran (the round 6
fixes). Its text was "Verdict: READY" with the one P3 above. Round 7 ran on an untouched tree and succeeded.
