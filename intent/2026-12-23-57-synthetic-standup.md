---
status: approved
issue: 57
author: olafkfreund
---

# Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script

## Problem

Issue #57 asks for a call where 5-10 participants talk to the bot. PR #79 shipped a readiness check with one observer and a runbook for real people. It deferred "a multi-observer tool" (`plan/2026-11-27-57-multi-participant-test.md`, Deferred). The owner asked on 2026-12-23: "script up a team meeting with 5-10 people … create virtual users and run it for test."

Today nothing can join several named guests to the test Meet, make them take turns, and say what the bot heard. Every multi-speaker behaviour of the bot is untested: who said what, answers to several people in a row, a note taken in a busy call, and a spoken leave.

## Proposed outcome

- **O1.** `desktop/verify/standup.js` builds the standup for N participants (default 6, 5 to 10): one name and one voice setting per participant, and an ordered turn list. A unit test proves the list for every N and proves with the real hearing classifier that every scripted line gets the kind the script expects.
- **O2.** The same module judges an events file and a run log into `PASS`, `FAIL`, `SKIP` and `NOT CHECKED` lines. A unit test covers a passing run in each listening mode and each failure the spec lists.
- **O3.** `desktop/verify/standup.sh` runs offline against fake helpers: it refuses to start while a call runs, starts the call, joins N guests, plays the turns in order, stops, discards its own notes set and reaps every guest, also when a guest fails to join or the run is interrupted.
- **O4.** The existing readiness check behaves as before: the `desktop/verify` tests pass.
- **O5.** One live run by the lead in the test Meet, with 6 guests asked for and at least 5 in the call, in captions mode, prints the report, and the results go on issue #57.

## Affected users and systems

- The lead, who runs the script once per listening mode.
- The test Meet (the owner's open-access space) and the test project's call slot on the deployed RFactory: one call at a time.
- p620: N headed Chrome guests on one Xvfb display, and one container for the audio.
- No product code, no deployment, no other host.

## Constraints

- No change under `bot/`, `web/`, `core/`, `stt/` or `deploy/`. Gaps become issues.
- No owner prompts: everything is judged from events. What only a person can judge is printed as `NOT CHECKED`.
- The pod has writes and notes on. No scripted line may be classified as an action, a share, an investigation or a stop, and the script never approves anything.
- The script stops only the call it started, and discards only the notes set of that call.
- The cookie, the Meet link and the project id never appear in output, in argv or in the repository.
- Live calls are the lead's, after the merge, one at a time.
- This slice does not close #57: both modes in one call, overlap, interruption and the human judgements stay open.

## Open questions

None blocking. The plan lists three with recommended answers.
