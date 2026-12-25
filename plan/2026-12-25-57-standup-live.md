---
status: approved
issue: 57
tiers:
  1: "standard — new local logic (two-speaker turns and their judge rules) in a pure module with its own unit test"
  2: "standard — test runner only: a second guest's ask, checked offline against fakes; no stop, discard or product path changes"
  3: "light — documentation only"
reviewers:
  - codex (plan) # Plan reviewer by team policy.
  - agy (diff) # Did not implement; checks the pair rules and that the standup and demo scenarios are unchanged.
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - desktop/verify/standup.sh
  - desktop/verify/verify.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-25-57-standup-live.md
dependencies: []
---

# Plan: #57 overlap and interruption turns, and close-out of the standup test

## Why

The synthetic standup (captions 49/0, audio 39/0) and the demo (46/0) pass with 6 guests. Two things the
issue asks for were never run: two people talking at once, and an interruption. The report prints
`overlap` as `NOT CHECKED ... unscripted`. Everything else on the issue is either proven, or is a review of
the kept events that needs no code.

## Proposed outcome

- **O1.** `VERIFY_SCENARIO=overlap` runs two people at once, an interruption while the bot speaks, and one
  normal question afterwards; the report says how many were heard and answered.
- **O2.** That scenario is run live in captions mode and in audio mode, and each product gap has its own issue.
- **O3.** On-topic answers and the follow-up are scored from the kept events of one live standup run, and
  posted on the issue.

## Design

A third scenario on the existing runner. The `standup` and `demo` scenarios do not change, so the passing
runs cannot regress and a lost overlap turn cannot SKIP scored turns. No product code.

Turns (5 or more joined guests; fewer is blocked as today), with the existing per-guest ask WAVs:

| Turn | Kind | Guests (of those present) | Second guest starts |
|---|---|---|---|
| `warmup` | ask (captions only) | 1st | |
| `overlap` | `pair` | 1st and 2nd, `<id>-ask` lines | at once |
| `interrupt` | `pair` | 3rd and 4th, `<id>-ask` lines | 1 s after the first `answer` event |
| `after` | ask | 5th | |
| `leave` | leave | 1st | |

What the product does today (`web/call.js`, the queue): no barge-in. A question asked while the bot speaks is
queued; a newer question in another batch aborts a lookup still running. Audio mode drops speech that
overlaps the bot's own playback (#173, by design). So:

- captions: `overlap` passes with at least 1 heard, 1 answered and the speech finished; `interrupt` passes
  with 2 heard, 2 answered and the speech finished. `interrupt` is `NOT CHECKED` when the bot was not speaking
  as the second question started.
- audio: both pair turns report counts only; the following ask and the leave are the checks.

The closing ask is `after`: a fixed id and a fixed line ("is anything marked urgent?"), so `state` and `judge`
know it whichever guest is 5th.

Not done here: conversation memory. The brain is stateless (`core/src/brains/claude-cli.js`
`--no-session-persistence`, and `lookupAnswer` sends only the question text), so "and which of those is the
oldest?" has no earlier turn to refer to. The issue says such gaps become their own issues (Post-merge 3).
Accepted limits: two TTS voices at different speeds; 6 guests proven (the issue asks for 5-10); the two modes
run as two calls.

Risk: observers poll for their ask file once a second, so "at once" means within 1 s. The lines are longer
than that.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the overlap scenario builds, judges and runs offline | `cd desktop && node --test verify/` | pre-merge |
| O2 live overlap runs in both modes, gaps filed | lead's runs, report on issue #57 | post-merge |
| O3 on-topic and follow-up scored | lead's review of kept events, posted on issue #57 | post-merge |

## Steps

1. `desktop/verify/standup.js`, test `standup.test.js`:
   - `scenarios` gains `overlap`. `turns()` returns the table above (nothing below 5 present guests); a `pair`
     turn has `guest`, `wav`, `text` and `second: { guest, wav, text }` plus `after: 'now' | 'answer'`. Wav ids
     are `<guestId>-ask`, as `add()` already names them; `after` is named by `add()` like the other shared turns.
     `manifest()` returns every participant's `-ask` line, plus `warmup`, `after` and `leave` for every
     possible guest.
   - `evaluate()`: a `pair` branch after the `firstUnexpected` and terminal checks, before the one-question
     rules. Two or more `answer` events: the existing `settle()` on the last one. Otherwise: no `question`
     event at `askedAt + waits.heard` is `failed('no question')`; at `askedAt + waits.turn` it is
     `failed('bot still speaking')` if the last `bot-speech` is `speaking`, else `done`; else pending.
   - `reportRun()`: for a `pair`, `value` lines `standup-<id>-heard k/2` (captions: how many of the two guests
     have a question under their name; audio: question events, at most 2) and `-answered k`; in captions one
     check `standup-<id>` by the pass rule above (the last `bot-speech` is `idle` with result `done`). For
     `interrupt`: FAIL when the second question was never asked; `NOT CHECKED` when the last `bot-speech`
     before the turn record's `second_at` is not `speaking`. In audio one `NOT CHECKED standup-<id>`. A pair
     counts as a scored turn. `checksFor` gives `[id]`.
   - `turns` command: print `id, guest, wav`, then `second guest, second wav, after` for a pair.
   Verify: `cd desktop && node --test verify/standup.test.js` (includes: bot still speaking at the turn limit,
   a missing guest with `state` and `judge` on `after`, an interruption that did not happen).
   Deps: none. Traps: the `standup` and `demo` turn lists and report lines stay byte-identical. Skills: none.
2. `desktop/verify/standup.sh`, test `verify.test.js`: accept `scenario=overlap`; read
   `turn id wav id2 wav2 after`; for a pair, copy the second WAV into the second guest's directory and touch
   its `ask-<turn>` either right after the first (`now`) or 1 s after the first `answer` event past the cursor
   (`answer`, bounded by `VERIFY_TURN_WAIT`, with the same `unsafe_since`/`reader_early` guards). No answer in
   time: skip the second ask and let `evaluate()` judge the turn, so `after` and `leave` still run. Wait for
   each touched guest's `asked <turn>`; record `second_at` when the second log shows `asking <turn>`; set
   `asked_at` after the second. Header comment names the scenario.
   Verify: `cd desktop && node --test verify/verify.test.js && shellcheck desktop/verify/standup.sh`
   (includes: no answer to the first `interrupt` question).
   Deps: 1. Traps: never retry a missed turn; the exit trap is untouched. Skills: none.
3. `docs/multi-participant-test.md`: an "Overlap scenario" section (command, table, pass rules), and reword
   the "Limits" paragraph. Then `graphify update .`.
   Verify: the section names `VERIFY_SCENARIO=overlap`.
   Deps: 1, 2. Traps: none. Skills: none.

## Post-merge

1. One captions `standup` run with `VERIFY_KEEP`; score every answer against the test board (on topic yes/no,
   follow-up resolved yes/no, seconds); post counts, no answer text.
2. One `overlap` run in captions mode and one in audio mode; post the reports.
3. One issue per gap: conversation memory across turns and speaker attribution in audio mode (both known now),
   plus any overlap or interrupt FAIL.
4. Close #57 once O2 and O3 are posted. A product FAIL does not keep it open once its issue exists.

## Tests

`cd desktop && node --test verify/` all pass; `shellcheck desktop/verify/standup.sh` clean.

## Rollback

Revert the PR. Test tooling and docs only.

## Deviations

- After the diff review: a pair turn fails with `lookup failed` on any `brain failed` / `source failed` log in
  its window, and audio mode reports `FAIL`, not counts only, for any pair failure except `no question`.

## Evidence

- `node --test desktop/verify/*.test.js` -> 184 pass, 0 fail (after the diff-review fixes; the new judge test failed first).
- `shellcheck desktop/verify/standup.sh` -> no output.
- `cd core && node --test` -> 786 pass, 0 fail, 1 skipped.
- `cd web && node --test` -> 988 pass, 0 fail, 2 skipped.
- `grep -c VERIFY_SCENARIO=overlap docs/multi-participant-test.md` -> the section is there.
- `graphify update .` -> graph updated.
- Not run: any live call (the lead runs them).

## Review triage

claude-plan:

1. `waits.answer` does not exist: accepted. Steps 1 and 2 use `waits.turn` / `VERIFY_TURN_WAIT`; unit test added
   to step 1.
2. The closing ask's id depended on who joined: accepted, with a fixed text as well as the fixed id `after`
   (`state` compares the heard text with the turn's, so a fixed id alone would read the 6th guest's line as
   ambiguous). Its wav is named by `add()`.
3. Nothing checked that the interruption happened: accepted. `second_at` plus `NOT CHECKED`. The check is that
   the last `bot-speech` before `second_at` is `speaking`.
4. Audio speaker attribution issue missing: accepted (Post-merge 3).
5. No answer to the first `interrupt` question ended as `failed playback`: accepted (step 2).
6. L2/L3 pointed at the main checkout: accepted. The lead passes the worktree until merged `main` is pulled.
7. Found while checking the findings (not in the review): "quiet after one answer" would end `interrupt`
   between the first speech and the second lookup. Done early only at two answers, else at the turn limit.

claude-diff:

Round 1: 3 findings; 2 fixed, 1 left to the lead.

1. A pair turn counted the apology after a failed lookup as an answer: accepted. The pair branch of `evaluate()`
   fails with `lookup failed`; judge test added.
2. Audio mode reported a stuck pair turn only as `NOT CHECKED`, so the report could have no `FAIL` line while
   `after` was skipped: accepted. `FAIL` comes first, except for `no question`; same test, docs updated.
3. The plan is still `status: draft`: accepted, not done here. The lead records the owner's approval in its own
   commit before committing the code.
- agy-diff r1: 3 findings
- agy-diff r1 F1 [blocker] a second answer that was never spoken could pass as an interruption => fixed (the last finished speech must come after the last answer; test in desktop/verify/standup.test.js failed first)
- agy-diff r1 F2 no test for that case => fixed (same test)
- agy-diff r1 F3 a missed first answer waits twice => rejected: it is bounded, still fails the turn, and only costs time in a run that already failed
