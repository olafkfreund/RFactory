---
status: approved
issue: 190
tiers:
  1: "standard — a narrow new wake case in core/src/call/hearing.js dispatch; false wakes are pinned by positive and negative regression tests in core/test/hearing.test.js"
  2: "standard — harness phrasing in desktop/verify/standup.js plus a WAV cache key in standup.sh, with standup.test.js and verify.test.js regression tests"
  3: "light — documentation only (docs/hearing.md, docs/user-guide.md, docs/multi-participant-test.md), checked by the docs tests"
reviewers:
  - agy (plan) # agent-team mode: steps 1 and 2 are standard, so the plan gets a review; Codex is out of quota until 2026-12-27 (lead's instruction)
  - agy (diff) # agent-team mode: diff review by the provider that did not implement (the manager, Claude, implements)
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - desktop/verify/standup.js
  - desktop/verify/standup.sh
  - desktop/verify/standup.test.js
  - desktop/verify/verify.test.js
  - docs/hearing.md
  - docs/user-guide.md
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-23-190-captions-wake.md
dependencies: []
---

# Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing)

## Why

The #190 live capture (r16 standup and demo3, prod sha-9e6ca09) showed that Meet's caption speech recognition drops a word at the start of a caption block that opens after silence:

- "Hey Factory, action item for Dev: update the runbook by Friday." arrived as "Factory action item for Dev. Update the runbook by Friday.". There is no greeting and no separator, so nothing woke.
- "Hey Factory, share the board." arrived as "Hey Factory, the board.". This woke, but as a question.

The WAVs are clean and the hearing does what the caption text allows. Audio mode passed 39/0 with the same script. The owner chose three fixes, shipped as one slice: a narrow captions-only wake rule, docs that recommend audio mode for spoken commands, and harness phrasing that keeps the verb safe when an early word is lost.

## Proposed outcome

- **O1.** In captions (platform) mode, a caption block whose text opens with a bare "Factory" (only whitespace or an opening quote or `(` before it) followed directly by a note, share or change request wakes. "Factory action item for Dev. Update the runbook by Friday." dispatches a `note` with the text "action item for Dev. Update the runbook by Friday.". Audio-source text and non-captions mode are unchanged.
- **O2.** The deliberate non-wakes stay silent in captions mode: "factory in which…", "A factory, …", "The factory, …", "Factory's …", "factory-floor…", "factory output was low", "factory reset…", a mid-block "…the factory action plan…", a bare "Factory" after a sentence end in the block, noun uses of change verbs ("Factory build is red.", "Factory test results are in."), and every existing plain-mention test string.
- **O3.** "Hey Factory, the board." stays a `question` with the text "the board.".
- **O4.** The harness command turns (the default note and the demo share, decision, card and note turns) say "Hey Factory, please …". The hearing classifies each one correctly as said, with "please" lost, and with the greeting lost. The judge tests and the docs table match the new text.
- **O5.** A `VERIFY_WAV_DIR` cache is keyed by the manifest content (text, voice, speed), so a changed script makes new WAVs and never plays stale ones.
- **O6.** docs/hearing.md documents the new captions rule and recommends audio mode for spoken commands, citing #190. The user guide's listening-mode section says the same in one line.
- **O7.** A live captions run (standup and demo) passes the note and share turns.

## Design

**D1 Bare captions wake (core/src/call/hearing.js).** Inside `dispatch`, for each wake match:

- `bare = pattern === CAPTION_WAKE && match.index === 0 && BARE.test(match[0])`, where `BARE = /^[\s"'“‘(]*factory$/i`. `pattern === CAPTION_WAKE` is the same condition as `captionsMode && source !== 'audio'`. `match.index === 0` means the `^` branch, so a "Factory" after a sentence end in the block, or after any word, is never bare. `BARE` rejects any greeting, `ok`, or `Factories`.
- Compute `kind` before `accepted` (it already depends only on `addressed`, `watch`, `stop` and `key`). Then: `accepted = !COMPOUND.test(rest) && (match.groups.greet || SEP.test(rest) || bare && (kind === 'note' || kind === 'share' && (key || BARE_SHARE.test(addressed)) || kind === 'action' && BARE_ACTION.test(addressed)))`.
- `BARE_ACTION = new RegExp(ACTION.source + String.raw\`\s+(?:the|a|an|my|our|card|fct)\b\`, 'i')`: a change verb counts only when its object follows. The product is called Factory, so "Factory build is red." or "Factory test results are in." is a likely opening sentence in a standup. `ACTION` alone would wake on those. `this` and `that` are left out: "Factory build this morning failed." must not wake (agy r1 F2).
- `BARE_SHARE = /^[^.!?…]*\b(?:board|screen)\b/i`: `SHARE`'s look-ahead scans the whole block, so a bare share needs "board" or "screen" in its first sentence. Otherwise "Factory display is broken." would wake once the block grows to "… I can't see it on my screen." (agy r1 F2). A card share (`key`) needs no board word.
- `ACTION` (line 16) takes `please[,\s]+` like `SHARE` and `ASK`, so a captioned "please, create a card…" is still a change request (agy r1 F3). This widens `ACTION` in every mode, but only for that comma.
- `COMPOUND` still rejects "Factory's" and "factory-floor". The `remainders.push` and `invalidate` lines move below the new `accepted`, unchanged.
- `note` needs `notes: true`, as today. With notes off, "Factory action item…" stays silent: no wake beats a wrong answer.
- `watch`, `stop`, `investigate`, `leave`, `standup` and `question` never wake bare.

**D2 "Hey Factory, the board." stays a question.** Without a display verb, "the board." is not a share request. Treating a bare noun as a share would start screen sharing on any "…, the board?" question. The bot answers, and the speaker can repeat the request. A test pins this.

**D3 Harness lead-in is "please", not "could you".** If Meet drops the first word of "could you share the board?", the remainder "you share the board?" is a question, because `ASK` needs the whole "could you". If it drops "please" from "please share the board.", what is left still classifies. The new turns:

- default and demo note: "please note an action item for Dev: update the runbook by Friday."
- share: "please share the board."
- decision: "please note the decision: we ship the login fix on Friday."
- card: "please create a card for the login timeout."

`NOTE` and `ACTION` already allow "please". The note's kind and owner come from the brain (`brain.note`, web/call.js:644), not the regex, so "note the decision:" still records a decision and "note an action item for Dev:" an action item. The decision turn's judge words ('ship login friday') are unchanged. The judge's captions ambiguity check (standup.js:229) compares the heard text with `turn.text` minus the wake. It must also accept that text with a leading "please " lost, or the lost word the lead-in exists for would fail the turn as `ambiguous` (agy r1 F1). New check: `![expected, expected.replace(/^please /, '')].includes(normalize(question.text))`.

**D4 WAV cache key (desktop/verify/standup.sh:136-142).** Today a non-empty `VERIFY_WAV_DIR` is reused whatever the script says. WAVs are named by turn id, so a changed line silently replays the old audio. After the demo subdirectory line, add `wav_dir=$wav_dir/$(sha256sum -- "$work/manifest" | cut -c1-16)`. The manifest lists the wave name, voice, speed and text, so any change gets a fresh subdirectory. Old subdirectories stay; the operator may delete them. `sha256sum` and `cut` are coreutils and are checked with `need_cmds sha256sum cut` only when `VERIFY_WAV_DIR` is set (agy r1 F5).

**D5 Docs.**

- docs/hearing.md "Waking the bot": one bullet for the bare captions rule.
- A short "Captions or audio for spoken commands" paragraph: captions mode depends on Meet's caption recognition, which can lose a word at the start of a fresh request. For notes, shares and card changes, audio mode is more reliable (#190).
- docs/user-guide.md: one line under the listening-modes table.
- docs/multi-participant-test.md: the turn table (lines 123, 171-175) and the cache rows (135, 196).
- docs/operator-guide.md has only troubleshooting rows (it does not describe choosing the mode), so it is not changed.

**Rejected.**

- Accepting any bare "Factory" at block start: it wakes on "Factory build is red.".
- Inferring "share" from "the board.": see D2.
- Changing the audio `WAKE`: out of scope, and audio passed 39/0.

**Risks.**

- A real false wake in captions mode when someone opens a block with "Factory note…", "Factory decision is…", "Factory blocker is…", "Factory share of the board is…" or "Factory update the …" as a statement. The worst case is a wrongly recorded note or a change proposal that still needs approval; neither changes the board on its own. This is accepted by the owner's choice, narrowed by D1, and pinned by tests.
- The harness phrasing hides the loss for synthetic voices only (issue comment, option 3). The docs (D5) cover real users.

Suggestions: Codex is out of quota until 2026-12-27, so the agy plan review is the only outside input. It is recorded in `## Review triage`.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 bare "Factory" + command at block start wakes in captions mode only | `cd core && node --test test/hearing.test.js` (new #190 test, positive cases and audio/non-captions controls) | pre-merge |
| O2 deliberate non-wakes stay silent in captions mode | same file: #190 negative list plus the plain-mention list run in captions mode | pre-merge |
| O3 "Hey Factory, the board." stays a question | same file | pre-merge |
| O4 harness turns use "please" and classify as said, with "please" lost and with the greeting lost | same file (harness strings) and `node --test desktop/verify/standup.test.js` | pre-merge |
| O5 WAV cache keyed by manifest | `node --test desktop/verify/verify.test.js` (cache test) | pre-merge |
| O6 docs updated | `cd core && node --test` (docs tests) and the diff | pre-merge |
| O7 live captions standup and demo pass the note and share turns | lead's live run with `VERIFY_LISTEN=platform` | post-merge |

## Steps

1. core/src/call/hearing.js:9-50 (`ACTION`'s `please[,\s]+`; constants `BARE`, `BARE_SHARE`, `BARE_ACTION` after `ACTION`) and :101-117 (reorder `key`/`kind` before `accepted`, the new `accepted`): the D1 rule. Test first: in core/test/hearing.test.js, add a `#190` test with `createHearing({ captionsMode: true, notes: true, … })` and `settled: true`. It covers the O1 positives ("Factory please, create a card for the login timeout."; "Factory action item for Dev. Update the runbook by Friday." → note with that remainder; "Factory share the board."; "Factory decision: we ship Friday."; "Factory create a card for the login timeout."; "“Factory please note that the runbook is stale."), the O2 negatives listed above plus "Factory build this morning failed.", "Factory change that broke staging is reverted.", the growing block "Factory display is broken." then "Factory display is broken. I can't see it on my screen.", "Factories action item for Dev.", "Okay factory action item for Dev." and "Status. Factory action item for Dev.", the existing plain-mention list in captions mode, the audio controls (`source: 'audio'`, and `captionsMode: false`) and O3. Run it red, then implement. → verify by `cd core && node --test test/hearing.test.js`
   Deps: none
   Traps: keep `remainders` and `invalidate` using the final `accepted`; do not touch `WAKE`; the host is loaded, so run the single file.
   Skills: none
2. desktop/verify/standup.js:29-34,72 (the D3 texts) and :229 (accept a lost leading "please" in captions mode); desktop/verify/standup.sh:136-142 (the D4 key); desktop/verify/standup.test.js:691 (the card manifest line); desktop/verify/verify.test.js:415,483 (read the cache recursively and assert one hash subdirectory with `p1-ask.wav` and `leave.wav`). Give the test helper `standup()` a way to pre-seed the cache. Add a test that a cache filled before D4 (flat `audio-cache/stale.wav`) or under another key (`audio-cache/other/stale.wav`) is not reused: the run synthesizes new WAVs into a fresh subdirectory. A second run with the same manifest reuses them without calling docker. In desktop/verify/standup.test.js, add a judge test: a platform turn heard without its leading "please" passes, and a turn heard with some other text is still `ambiguous`. In core/test/hearing.test.js, add the harness strings: each new turn as said, with "please" removed, and as "Factory please …" (greeting lost), all giving their kind in captions mode. Also add "Hey Factory, you share the board?" → question (D3's reason). Red: the new hearing/verify assertions fail before the change. → verify by `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` and `cd core && node --test test/hearing.test.js`
   Deps: 1
   Traps: verify.test.js stubs docker and writes WAVs from the manifest (line 339); keep the demo `/demo` subdirectory before the hash.
   Skills: none
3. docs/hearing.md:97-105 plus a new paragraph; docs/user-guide.md:137-146; docs/multi-participant-test.md:123,135,171-175,196: D5. → verify by `cd core && node --test` and `cd web && node --test`
   Deps: 1, 2
   Traps: plain, short sentences; cite #190.
   Skills: none

## Post-merge

1. Lead: deploy as usual (gitops bump), then run one captions standup and one captions demo with `VERIFY_WAV_DIR` set (new cache key, so WAVs regenerate). Expect `standup-note`, `standup-note-heard` and the demo share and note turns to PASS (O7). If a turn still fails, turn on `hearing_capture` on the test project to read the caption text.

## Tests

- `cd core && node --test test/hearing.test.js`: all pass, including the new #190 tests.
- `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js`: all pass.
- Final: `cd core && node --test`, `cd web && node --test`, `node --test desktop/verify/*.test.js`: all pass, apart from the known flaky timeout tests in core/test/github-web.test.js.

## Rollback

Revert the PR. Hearing goes back to needing a greeting or a separator, and the harness goes back to the old lines. Old WAV caches in `VERIFY_WAV_DIR` subdirectories are harmless.

## Deviations

None. The verify.test.js `standup()` helper gained `seedWavs`, `runs` and a docker-run counter, as step 2 asked ("a way to pre-seed the cache"). `graphify update .` rewrote graphify-out/ (covered by `files:`).

## Evidence

- 1 red: `cd core && node --test test/hearing.test.js` → tests 53, pass 52, fail 1 (before the hearing change): "#190 captions: a bare Factory opening the block wakes…" got [] for "Factory action item for Dev. Update the runbook by Friday."
- 1: `cd core && node --test test/hearing.test.js` → tests 53, pass 53, fail 0
- 2 red: `cd core && node --test test/hearing.test.js` → pass 53, fail 1 (the harness-turn test: the old turn texts); `node --test desktop/verify/standup.test.js` → pass 60, fail 2 (lost-"please" judge test, demo manifest card line); `node --test --test-name-pattern "WAV cache" desktop/verify/verify.test.js` → pass 0, fail 2 (no hash subdirectory; stale flat cache reused)
- 2: `cd core && node --test test/hearing.test.js` → pass 54, fail 0; `node --test desktop/verify/standup.test.js` → pass 62, fail 0; `node --test desktop/verify/verify.test.js` → pass 98, fail 0
- 3: `cd core && node --test` → tests 766, pass 765, fail 0, skipped 1; `cd web && node --test` → tests 971, pass 971, fail 0
- O1: `cd core && node --test test/hearing.test.js` → "#190 captions: a bare Factory opening the block wakes…" and "#190 the bare wake is captions-only…" pass
- O2: `cd core && node --test test/hearing.test.js` → "#190 captions: plain mentions, noun uses and mid-block names stay silent" passes
- O3: `cd core && node --test test/hearing.test.js` → "Hey Factory, the board." → question "the board." (same test as O1)
- O4: `node --test desktop/verify/standup.test.js` → pass 62, fail 0, including the lost-"please" judge test; core harness-turn test passes
- O5: `node --test desktop/verify/verify.test.js` → "standup keys its WAV cache by the script…" passes (1 docker run over 2 runs, one 16-hex subdirectory, flat and foreign-key stale WAVs ignored)
- O6: `node --test desktop/verify/*.test.js` → tests 168, pass 168, fail 0; docs diff in docs/hearing.md, docs/user-guide.md, docs/multi-participant-test.md

## Review triage

- agy-plan r1: 5 findings
- agy-plan r1 F1 [blocker] the captions judge (standup.js:229) fails a turn heard without its "please" as ambiguous => fixed (plan D3 and step 2: the judge accepts a lost leading "please", with a test)
- agy-plan r1 F2 bare-wake false wakes: `this|that` after noun-like verbs, SHARE's look-ahead across sentences in a growing block, and "blocker is/on" => fixed (plan D1: `this|that` dropped, BARE_SHARE added, new negative tests; "blocker" kept as the owner listed it, and named in Risks)
- agy-plan r1 F3 ACTION takes "please " but not "please, " => fixed (plan D1: `please[,\s]+`, with a test)
- agy-plan r1 F4 the stale-cache test needs a pre-seed hook, the flat pre-D4 cache case and a cache-hit run => fixed (plan step 2)
- agy-plan r1 F5 `need_cmds` must cover `cut` too => fixed (plan D4)
- agy-diff r1: 0 findings (verdict READY; it confirmed D1 verbatim, captions-only scope, the kind/accepted reorder, the judge's strictness, the cache-key order, test meaning and docs accuracy; it could not run tests: read-only, no shell)
