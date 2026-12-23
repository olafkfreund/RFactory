---
status: draft
issue: 169
tiers:
  1: "light — one read-only probe and one run-log line in standup.sh, covered by the step 2 test"
  2: "standard — a new branch in the judge's note check, with a unit test"
  3: "light — documentation only"
reviewers:
  - codex (plan) # Plan reviewer by team policy; a standard step makes the plan review due.
  - claude (diff) # Codex reviewed the plan; a fresh Claude agent on the reviewer model reviews the diff.
files:
  - desktop/verify/standup.sh
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-23-169-standup-note-access.md
dependencies: []
---

# Plan: the standup's note check says when the observer cannot see notes

## Why

Synthetic standup run 2 (2026-12-23) failed `standup-note: no new action item`. The bot did take the note. The observer could not see it:

- The test project has meeting workspaces on, so the notes set carries a `meeting_id`.
- `web/server.js:608` hides such a `notes` event from a viewer without meeting access.
- The observer is the synthetic verify account, which was not a meeting member: `GET /api/meetings?project=<id>` returned `meeting-unavailable`.

A FAIL that blames the bot for an access rule sends the next person after a bug that does not exist. The owner's config has since added the verify account as a member. The harness still has to say so when a setup lacks that.

## Proposed outcome

- **O1.** When the observer has no meeting access and the note turn sees no new action item, the judge reports `NOT CHECKED standup-note` with the access reason, not FAIL. Later turns are not blocked.
- **O2.** When the observer has meeting access, the note check behaves as before: PASS on a new runbook action item, and FAIL `no new action item` without one.
- **O3.** The doc states that the verify account must be a meeting member of the test project for the note check.

## Design

- `standup.sh` probes `GET /api/meetings?project=$project` as the approver once, before it starts the call, and writes `{rec:"meetings",access:true|false}` to the run log. Access is true only when the reply has a `meetings` array. The probe is read-only and changes nothing.
- `reportRun` in `standup.js` reads that record. On the note turn, when the turn did not finish (`no new action item`) and the record says `access:false`, it reports `NOT CHECKED note` with reason `no notes event; the observer is not a meeting member, so a meeting's notes are hidden from it`. `note-owner` stays SKIP, and the turn does not set `blocked`.
- A missing record (an old run log) keeps today's behaviour.
- `/api/meetings` answers `meeting-unavailable` both to a non-member and on a project without meeting workspaces. In the second case notes carry no `meeting_id` and stay visible, so the check only applies when no note arrived. The reason text says what is known and nothing more.
- Rejected: making the server show meeting notes to the call's approver. That is a product access decision (#636-era meeting privacy), not a test fix.
- Rejected: skipping the note turn when access is false. The bot still has to hear it and must not answer it as a question.
- Risk: none on production. This is test code plus one GET.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 a note with no access reports NOT CHECKED, not FAIL, and does not block later turns | `node --test desktop/verify/standup.test.js` (new case) | pre-merge |
| O2 with access, PASS and FAIL behave as before | `node --test desktop/verify/standup.test.js` (existing cases plus an access:true case) | pre-merge |
| O3 the doc names the meeting-member requirement | `grep -n "meeting member" docs/multi-participant-test.md` | pre-merge |

## Steps

1. desktop/verify/standup.sh, before `approver POST /api/call` (about line 192): add the `/api/meetings` probe and the `meetings` run-log line → verify by `bash -n desktop/verify/standup.sh` and the step 2 test reading such a line.
   Deps: none
   Traps: `approver` reads `VERIFY_APPROVER_COOKIE`; a non-200 makes `web` fail, so treat failure as `access:false` and never abort the run on it.
   Skills: none
2. desktop/verify/standup.js `reportRun` (note branch, about lines 212-216, and the `blocked` line 222) and desktop/verify/standup.test.js: add the access branch and two tests, one access:false with no note and one access:true with no note → verify by `node --test desktop/verify/standup.test.js`.
   Deps: 1
   Traps: keep `evaluate` unchanged; only the report changes. The `blocked` rule must skip this case.
   Skills: none
3. docs/multi-participant-test.md, "Synthetic standup" section: one sentence on the meeting-member requirement and what the NOT CHECKED line means → verify by grep.
   Deps: none
   Traps: none
   Skills: none

## Post-merge

1. None. The next standup run shows the effect; with the member config already in place, the note check runs for real.

## Tests

`node --test desktop/verify/standup.test.js desktop/verify/verify.test.js`: all pass.

## Rollback

Revert the commit. Test code only.

## Deviations

None yet.

## Evidence

## Review triage
