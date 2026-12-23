---
status: approved
issue: 59
coders:
  1: codex # Independent: test-only, passes its own check alone.
tiers:
  1: "standard — a regression test through the real prune, no production change"
reviewers:
  - codex (plan) # Plan reviewer by team policy; its r1 finding on this step is carried below.
  - agy (diff) # Did not implement; checks that the test really runs the prune and proves the refusal.
files:
  - web/test/notes.test.js
  - graphify-out/**
  - plan/2026-12-23-59-notes-prune-e2e.md
dependencies: []
---

# Plan: Prove the daily prune end to end for Confluence recovery rows

## Why

The Confluence notes plan (`plan/2026-12-12-59-confluence-notes.md:147`) lists one unchecked item: the daily journal prune was never run end to end. The two existing tests (`web/test/notes.test.js:839-869`) build the pruned state by hand, by never writing the notes row. Nothing shows that the real `prune()` produces that state and that recovery then refuses the set.

## Proposed outcome

- **O1.** One test runs the real daily prune with a moved clock. After the prune removes a set's notes row and keeps its publication row, the set is not listed for recovery and its status is refused with no provider call. A retained row with no meeting still works.

## Design

One new test in `web/test/notes.test.js`. No production file changes. If the test cannot pass against the current sources, that is a bug report for the lead, not a reason to change the sources in this plan.

The journal is one file per day, and `prune()` removes whole files older than 90 days (`web/actions-record.js:57`). So the notes row and the publication row must be written on different days; rows of one day disappear together and would miss the case.

Alternatives rejected: extending the existing `prunedNotesFixture` (its `meetings.get` always returns `undefined`, so it cannot show the set working before the prune); a larger slice (below).

Risk: none for production. The test could pass for the wrong reason, so it asserts the state before the prune and the surviving publication row itself.

Suggestions asked on 2026-12-23 (agent-mcp batch `af2f514d`):

- **Codex:** the prune test can land independently; append the notes row on an earlier day and the recovery row on a later one; keep a retained legacy row as the positive control. Taken.
- **agy:** landing only this test is the smallest correct option before Confluence access exists. Taken (lead's decision, 2026-12-23).

Deferred:

- **Capture tool slice.** A tested, read-only command for the Confluence tenant check (step 1 of `plan/2026-12-12-59-confluence-notes.md`) and the rule for what its recording proves. It waits for the owner's grant of Confluence read-only access, because building it before a real response is seen is speculative. Drafts (intent, spec, plan, with Codex's plan review r1 applied) are kept in `/tmp/claude-1000/s/307524786090/scratchpad/59-capture/`. That path does not survive a reboot.
- **Owner decision: cluster egress.** `deploy/k8s/check-egress.sh:46` has no `api.atlassian.com:443` target (found by agy). To decide before any Jira or Confluence binding runs in the cluster.
- **Owner decision: bootstrap.** `deploy/k8s/bootstrap-secrets.sh:89` rejects a project that carries `jira_read`, `jira_write` or `confluence_notes` when agents are on (found by agy). Same decision.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The real daily prune removes the notes row, keeps the publication row, and recovery then omits the set and refuses its status with no provider call | `node --test --test-name-pattern="daily prune" web/test/notes.test.js` | pre-merge |

## Steps

1. `web/test/notes.test.js`, after the two pruned-row tests (`:859-869`): add one test named `Confluence recovery survives the daily prune of its notes row`. Verify by `node --test --test-name-pattern="daily prune" web/test/notes.test.js` (1 passed).
   - Build the record with `createRecord({dir, redactor, clock})` and a movable clock (`web/actions-record.js:10`; clock example at `web/test/actions-record.test.js:14`).
   - Do not reuse `prunedNotesFixture` unchanged: its `meetings.get` always returns `undefined` (`web/test/notes.test.js:854`). Give this test its own manager whose `meetings.get` returns a meeting with the matching `projectId` for the meeting of set `pruned`. Use that one manager before and after the prune.
   - Day 0: append the notes row of set `pruned` with that meeting. Day 10: append its `confluence-publication` row (`state: 'succeeded'`) and the `legacy` notes and publication rows as the existing fixture does.
   - Before the prune, assert that `recovery()` lists both sets and `status()` succeeds for `pruned`.
   - Move the clock to day 95 (cutoff day 5) and call the real `record.prune()`.
   - Assert: the day-0 file is gone; the day-10 `confluence-publication` row of `pruned` is still in the journal; `recovery()` lists only `legacy`; `status()` for `pruned` returns 403 with `link === undefined`; the fake provider saw zero calls; `legacy` still succeeds.
   Deps: none.
   Traps: Test only; do not change `web/notes*.js` or `web/actions-record.js`. If the assertions cannot pass against the current sources, stop and report. Run `npm --prefix core ci` and `npm --prefix web ci` first; without them the web tests fail with `MODULE_NOT_FOUND` for `@rfactory/core`. Run `graphify query "<question>"` before grepping or reading source files.
   Skills: none.

## Post-merge

None for this plan. Still open for #59, lead and owner only: the Confluence access grant and tenant check, the Jira write live check (O5 of `plan/2026-12-12-59-jira-followups.md`), the live Jira lookup through a call (`plan/2026-11-28-59-jira-call-lookups.md:23`), the non-browsable-project check of slice 1, and the first live Confluence page (O4 of `plan/2026-12-12-59-confluence-notes.md`).

## Tests

`npm --prefix core ci` and `npm --prefix web ci` (no lockfile change), the step check, then `npm --prefix web test` and `git diff --check`. Expected: all pass, with the same skipped tests as on `origin/main`. Run `graphify update .` afterwards.

## Rollback

Revert the commit. It removes one test.

## Deviations

- Step 1 ran without `npm ci`: the common implementation brief says to install nothing in a worktree and to set `NODE_PATH` to the main checkout's `web/node_modules` and `core/node_modules` instead. The checks below were run that way.

## Evidence

- 1: `node --test --test-name-pattern="daily prune" web/test/notes.test.js` → 1 passed, 0 failed (manager rerun, with NODE_PATH as under Deviations)
- 1: `node --test web/test/notes.test.js` → 51 passed, 0 failed
- 1: `git diff --check` → clean
- O1: `node --test --test-name-pattern="daily prune" web/test/notes.test.js` → 1 passed, 0 failed
- Full web suite in this worktree (`cd web && node --test`): 750 passed, 5 failed, none in `notes.test.js`. The five are `meeting-browser.test.js`, `shell-browser.test.js` and three `server.test.js` start-up tests. Codex reported a missing `playwright-core` and child processes that cannot resolve `@rfactory/core` without a local `node_modules`. Not compared with `origin/main` in the same setup; the lead reruns both suites with a real install.
- Not checked: `npm --prefix core test` (no core file changed).

## Review triage

- codex-plan r1: 1 finding
- codex-plan r1 F1 The cited prune fixture cannot give the pre-prune positive control, and a surviving day-10 file does not prove the publication row survived => fixed (plan/2026-12-23-59-notes-prune-e2e.md)
- The round was run on the wider capture draft (run `4bec2ff5`), where this was F4; its other four findings concern the deferred capture tool and stay with those drafts. This single-file plan was not reviewed again.
- agy-diff r1: 1 finding
- agy-diff r1 F1 The zero-provider-call assertion cannot fail for a `succeeded` row, because `status()` returns before the writer for that state => rejected: the approved step fixes `state: 'succeeded'`, and the 403 with no link already proves the access guard returned first (`web/notes-publication.js:319-321`); a variant with an `uncertain` row would need a plan change
- agy verdict: READY (run `6728c6fc`, plan mode, no shell; it could not run the tests). Review output is advice.
