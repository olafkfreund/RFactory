---
status: approved
issue: 169
tiers:
  1: "standard — a new classifier of an untrusted HTTP reply, with unit tests"
  2: "light — one read-only probe and one run-log line in standup.sh, with a stubbed check"
  3: "light — a reason-text branch in the judge, with unit tests"
  4: "light — documentation only"
reviewers:
  - codex (plan) # Plan reviewer by team policy; a standard step makes the plan review due.
  - claude (diff) # Codex reviewed the plan; a fresh Claude agent on the reviewer model reviews the diff.
files:
  - desktop/verify/standup.sh
  - desktop/verify/observer.js # deviation: join failure code
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - plan/2026-12-23-169-standup-note-access.md
dependencies: []
---

# Plan: the standup's note failure says when the observer may not see notes

## Why

Synthetic standup run 2 (2026-12-23) failed `standup-note: no new action item`. The bot did take the note. The observer could not see it:

- The test project has meeting workspaces on, so the notes set carries a `meeting_id`.
- `web/server.js:608` hides such a `notes` event from a viewer without meeting access.
- The observer is the synthetic verify account, which was not a meeting member: `GET /api/meetings?project=<id>` returned `meeting-unavailable`.

The FAIL read like a bot bug and cost an investigation. The owner's config has since added the verify account as a member. The harness still has to point at the likely cause when a setup lacks that.

## Proposed outcome

- **O1.** When the note turn fails with no `notes` event in its window and the observer's meeting list was refused (`404 meeting-unavailable`), the FAIL reason adds that the observer has no meeting access, so a meeting's notes may be hidden from it. The verdict stays FAIL.
- **O2.** In every other case the note check is unchanged: PASS on a new runbook action item, and FAIL `no new action item` when a visible notes event does not match, when access is confirmed, or when the probe result is unknown.
- **O3.** The doc states that the verify account must be a meeting member of the test project for the note check on a project with meeting workspaces, and what the hint means.

## Design

- **The probe.** `standup.sh` sends `GET /api/meetings?project=$project` as the approver once, before it starts the call. It writes `{rec:"meetings",access:true|false|"unknown"}` to the run log.
- **Classifying the reply.** A pure `meetingAccess(status, body)` in `standup.js`, exposed as the `access` command, does it:
  - a 200 whose body has a `meetings` array → `true`;
  - a 404 whose body is `{"error":"meeting-unavailable"}` → `false`;
  - anything else, including transport errors and malformed bodies → `"unknown"`.
  
  A failed probe never aborts the run.
- **The judge.** `reportRun` changes only the reason text. The hint is added when all three of these hold:
  - the note turn failed with `no new action item`;
  - its window has no `notes` event;
  - the record says `access:false`.
  
  The verdict, `note-owner` and `blocked` are untouched.
- **Why only a hint (Codex plan review, F1 and F2).** The observer cannot tell whether a call uses meeting-scoped notes. `/api/meetings` refuses a non-member on any project, and notes of a project without meeting workspaces stay visible. Turning the result into NOT CHECKED would hide a real missing note. A visible notes event that does not match is an observable failure, so it never gets the hint.
- Rejected: making the server show meeting notes to the call's approver. That is a product access decision, not a test fix.
- Risk: none on production. This is test code plus one read-only GET.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 a refused probe with no notes event gives FAIL with the access hint | `node --test desktop/verify/standup.test.js` (new judge case) | pre-merge |
| O2 PASS, FAIL on a visible nonmatching note, and FAIL with access true or unknown are unchanged; the classifier maps 200, 404 meeting-unavailable, other statuses and malformed bodies | `node --test desktop/verify/standup.test.js` (new classifier and judge cases plus the existing ones) | pre-merge |
| O3 the doc names the meeting-member requirement | `grep -n "meeting member" docs/multi-participant-test.md` | pre-merge |

## Steps

1. desktop/verify/standup.js and desktop/verify/standup.test.js: add `meetingAccess(status, body)`, the `access <status> <body>` command, and classifier tests for 200 with array, 200 without array, 404 meeting-unavailable, 404 other, 500, empty status and malformed JSON → verify by `node --test desktop/verify/standup.test.js`.
   Deps: none
   Traps: the body is untrusted; parse in a try and treat any failure as unknown.
   Skills: none
2. desktop/verify/standup.sh, before `approver POST /api/call` (about line 192): run the probe, classify it with `node "$verify/standup.js" access "$WEB_STATUS" "$body"` and append the `meetings` record → verify by `bash -n desktop/verify/standup.sh` and a stubbed run of the probe lines with `web` replaced by a function that sets `WEB_STATUS` and prints a body, for 200, 404 meeting-unavailable and a transport failure.
   Deps: 1
   Traps: `web` returns non-zero on a non-2xx status; capture the body with `|| true` so `set -e` cannot stop the run.
   Skills: none
3. desktop/verify/standup.js `reportRun` (the note branch, about lines 212-216) and desktop/verify/standup.test.js: add the hint and judge cases: access false with no notes event (FAIL plus the hint), access false with a visible nonmatching notes event (FAIL without the hint), access unknown and access true with no notes event (FAIL without the hint), and an old run log without the record (unchanged) → verify by `node --test desktop/verify/standup.test.js`.
   Deps: 1
   Traps: keep `evaluate`, `blocked` and `note-owner` unchanged.
   Skills: none
4. docs/multi-participant-test.md, "Synthetic standup" section: the meeting-member requirement and what the hint means → verify by grep.
   Deps: none
   Traps: none
   Skills: none

## Post-merge

1. None. The member config is already in place, so the next standup run checks notes for real.

## Tests

`node --test desktop/verify/standup.test.js desktop/verify/verify.test.js`: all pass.

## Rollback

Revert the commit. Test code only.

## Deviations

- desktop/verify/observer.js (not in the approved files): a live rerun lost a guest whose log said only `observer failed`, because the join error was swallowed. The line now carries the calls library's join code (`observer failed lobby-timeout`, `denied`, ..., or `error`), so a missing guest can be diagnosed. Check: `node --test desktop/verify/verify.test.js` → pass 77, fail 0.

## Evidence

- 1: `node --test desktop/verify/standup.test.js` → tests 39, pass 39, fail 0 (classifier cases for 200, 404 meeting-unavailable, other statuses, empty and malformed bodies)
- 1 red: `node --test desktop/verify/standup.test.js` against the pre-change standup.js → pass 37, fail 2
- 2: `bash -n desktop/verify/standup.sh` → ok; stubbed probe_meetings with web 200 / 404 meeting-unavailable / transport failure → access true / false / "unknown"
- 3: `node --test desktop/verify/standup.test.js` → hint on access false with no notes event; no hint on a visible nonmatching note, access true, access unknown, or an old run log
- 4: `grep -n "meeting member" docs/multi-participant-test.md` → line 129
- O1: `node --test desktop/verify/standup.test.js` → 'a refused meeting list with no notes event adds the access hint and still fails' passes
- O2: `node --test desktop/verify/standup.test.js desktop/verify/verify.test.js` → tests 116, pass 116, fail 0
- O3: `grep -n "meeting member" docs/multi-participant-test.md` → line 129

## Review triage

- codex-plan r1: 3 findings
- codex-plan r1 F1 [blocker] a refused meeting list does not prove a meeting hid the notes, so a downgrade could hide a real missing note => fixed (plan r2: hint only, verdict stays FAIL; unknown probe results keep FAIL)
- codex-plan r1 F2 [blocker] `no new action item` also covers visible nonmatching notes => fixed (plan r2: the hint needs no notes event in the window; a regression case is added)
- codex-plan r1 F3 the checks did not exercise the shell probe or prove continuation => fixed (plan r2: a classifier with unit tests, a stubbed probe check, no change to blocking)
- claude-diff r1: 2 findings
- claude-diff r1 F1 the probe reads at most 64 KiB, so a longer meetings list gives access "unknown" => rejected: "unknown" never adds the hint, so the verdict stays a plain FAIL; safe by design
- claude-diff r1 F2 the hint condition matches the plan's three conditions; no defect => rejected: informational, no change needed
