---
status: approved
issue: 158
coders:
  1: codex # The owner asked for Codex and agy teams; Codex found the issue and codes #157 in the same functions just before, so its context is warm and agy stays free to review the diff.
tiers:
  1: "standard — local logic in one function pair with a regression test; no new state and no new race, and who may approve does not change"
reviewers:
  - codex (plan) # Checks the rule chosen between #58 and #107, and the tier, before any code is written.
  - agy (diff) # Did not implement; it advised on the slice and reviews the diff against this plan.
files:
  - web/actions.js
  - web/test/actions.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - plan/2026-12-23-158-reject-durable.md
dependencies: []
---

# Plan: A rejection answers success only when it is in the audit record

## Why

Rejecting an agreed-card action answers 200 "Action rejected." even when the audit row could not be written. `reject` (`web/actions.js:714-724`) calls `finish(entry, 'rejected')`, and for `origin: 'approved_note'` `finish` (`:145`) hands the row to `publishDenial` (`:133-138`), which swallows the append error. That is #58's design (commit 3479e1c, "A failed audit write cannot restore authority"), and the test `an agreed note can be proposed again when journaling rejected fails` (`web/test/actions.test.js:1640-1682`) expects the 200.

#107 (PR open, branch `origin/feat/2026-12-12-26-cli-approvals`) sets the rule that a rejection is durable before it is reported as success: it wraps the same call in `try`/`catch` and answers 500 "The rejection could not be recorded." Its `catch` cannot see an error that `publishDenial` already swallowed, so agreed-card rejections would still answer 200. The two rules contradict each other.

A call action has a second defect in the same place: `finish` removes the entry before the append, so a failed append answers 500 `internal` (`web/server.js:342-343`), and the action disappears from the manager with no row, no list entry and no event. The page keeps showing it as waiting until a reload.

Codex found this while reviewing the #107 merge of main.

## Proposed outcome

- **O1.** Rejecting an action answers 200 only when the rejection is in the audit record. When the write fails, the reply is 500 "The rejection could not be recorded.", for agreed-card actions and call actions alike.
- **O2.** A rejection whose audit write failed still stands: the action can no longer be approved, nothing is sent, the list and the page show it as rejected, and an agreed note can be proposed again as a new action.
- **O3.** Expiry is unchanged: an action that runs out of time, or loses its grant, ends even when the audit write fails.

## Design

Both rules hold, each for its own half:

- **D1 The durable rule decides the reply (#107).** `reject` answers 200 only after `record.append` of the `rejected` row succeeded. A failed append answers 500 with the text #107 uses, "The rejection could not be recorded."
- **D2 The denial stands in memory (#58).** A failed audit write does not give authority back. `finish` still claims the entry before its first `await`: state set, timer cleared, removed from `pending`. For state `rejected`, of any origin, it then appends once, and after the append has settled, with success or with an error, it publishes the row in memory (through #157's helper: the list when the row belongs there, and the `action-updated` event). After a failed append it then lets the error reach `reject`. So no subscriber sees `rejected` while the append is outstanding: for a call action the order on success is today's, and a meeting that ends during the append saves the action as it would today (`web/call.js:248,347-352`). An agreed-card row is published after its append instead of before; until then its note proposal stays `pending` and cannot be proposed again.
- **D3 Unchanged.** `expired` rows of agreed-card actions and the elevation denials keep going through `publishDenial` with the append error swallowed (`web/actions.js:145-146`). `approve`, the record, `web/server.js` (it passes `status` and `text` through, `:342`), the page (`web/public/app.js:556-570` shows the reply text and reloads actions and notes after an agreed-card decision), and `web/notes.js` (`:339-347` settles the proposal from the event, so the note can be proposed again).
- **D4 No switch.** The change is an error reply where a false success was given.

`finish(entry, 'rejected')` has one caller, `reject` (`web/actions.js:722`). `reject` is reached from one route, `POST /api/actions/<id>/reject` through `decide` (`web/server.js:197-208,333-344`). `web/desktop-routes.js:198` calls another manager's `reject`.

What the two advisers suggested on 2026-12-23, and what was taken:

- **Codex:** deny in memory and answer 500. Keeping the action waiting would let another approver execute the action someone just rejected; the #58 test requires the old approval to get 409 and the note to be proposable again; #107's test requires 409 during the append and 500 afterwards, and does not require reopening the id. Reuse `finish`'s synchronous claim; a separate "rejecting" state would complicate teardown (`expire` handles only `pending`, `detachCallEntries` removes entries in any state). Publish the event also on failure, because notes and the page depend on it. Apply it to every origin. Taken: all of it.
- **agy:** keep the action waiting after a failed append so the reviewer can retry, with a claimed "rejecting" state, restoring `pending` or expiring on failure, and not setting the Jira `entry.decision` before the append succeeded. Not taken: it gives authority back after a failed audit write, against #58's rule, and it adds a state and three races (timer, call end, call replacement during the append) for a rare failure. Taken from agy: the 500 text must be the fixed sentence and not `internal`, and #107's test must be checked against the design (it passes: the approval races during the append and gets 409).

Alternatives rejected: keeping the 200 (contradicts #107 and reports an audit write that did not happen); keeping the action waiting (above); changing only agreed-card rejections (leaves the call action's silent disappearance and two code paths for one decision).

Risks:

- The list can show a rejected row whose audit row is missing or not confirmed: the record writes the line before it syncs the file and the directory (`web/actions-record.js:36-43`), so after an error the line may or may not be readable. The 500 tells the person who rejected that the record is unconfirmed.
- An agreed-card `rejected` row is published after its append settled instead of before. Nothing can approve it in between: the entry is already claimed.
- #107 changes the same lines of `reject`. Whichever merges second resolves one hunk: keep #107's signature, source check, normalised `rejected_by`, `decision` and `source` fields with this plan's `finish`. #107 does not touch `finish` or `publishDenial`.

Open questions, each with the recommended answer:

1. After a failed audit write, does the rejection stand or does the action stay waiting? Recommended: it stands (D2). The lead's starting point and agy preferred "stays waiting"; Codex and #58's rule prefer "stands". If the owner wants "stays waiting", this becomes a heavy task (a new state racing with expiry and call replacement) and needs an intent and a spec.
2. Call actions too, or only agreed-card actions? Recommended: every origin; one rule for one decision.
3. Tier. Recommended: standard. No new state or race, and who may approve does not change. The plan review graded the first draft heavy, because it published the row while the append was outstanding; D2 no longer does that. If the owner still counts the audit reply as a security or concurrency change, the task is heavy and needs an intent and a spec.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Rejecting an action answers 200 only when the rejection is in the audit record. When the write fails, the reply is 500 "The rejection could not be recorded.", for agreed-card actions and call actions alike. | Manager test `a failed rejection append answers 500 and the rejection stands`, for a call action and an agreed-card action; `reject records a final state without a write` unchanged for the success case. | pre-merge |
| O2 A rejection whose audit write failed still stands: the action can no longer be approved, nothing is sent, the list and the page show it as rejected, and an agreed note can be proposed again as a new action. | The same test (approval during and after the append answers 409, no writer call, one `rejected` event, the row in the list), and `an agreed note can be proposed again when journaling rejected fails` with its reply changed to 500. | pre-merge |
| O3 Expiry is unchanged: an action that runs out of time, or loses its grant, ends even when the audit write fails. | `an agreed note can be proposed again when journaling expired fails` passes unchanged, and the new manager test `an elevated action that loses its grant ends even when its expired row cannot be written`. | pre-merge |

## Steps

1. The rejection reply. Line numbers are `origin/main` at `7dcce21`; step 1 of `plan/2026-12-23-157-call-scoped-results.md` moves them by a few lines and adds the publish helper this step uses. Write the red test first, in `web/test/actions.test.js`: `a failed rejection append answers 500 and the rejection stands`, run for a call action (`setup`, `await recover()`, `startCall(1)`, `proposal(f)`) and for an agreed-card action (`setup({ agreed: true, rebind })`, `await recover()` and `submitAgreedCard` as at `:1626-1628`). Without `recover()` both `reject` and `approve` answer 503 (`web/actions.js:494,715`). `options.append` holds the `rejected` row on a deferred and then throws. It calls `reject` without awaiting and asserts, while the append waits: `approve` answers 409, there is no `action-updated` event for the id yet, and `list().pending` is empty. It releases the deferred and expects: the rejection's reply is `{ status: 500, text: 'The rejection could not be recorded.' }`; a later `approve` answers 409; `f.calls` is empty; the fixture's record has no row in state `rejected`; exactly one `action-updated` event for the id, in state `rejected`; `list().history` holds the id in state `rejected`. Record the red result of `cd web && node --test --test-name-pattern='a failed rejection append answers 500' test/actions.test.js` before any production edit (today the agreed-card case answers 200 and the call-action case rejects its promise).
   - `web/actions.js:144-146` (`finish`): before the two `publishDenial` lines, handle `state === 'rejected'` for every origin: `await record.append(item)` and keep its error; then publish the item with #157's helper and `entry.generation`; then rethrow the kept error, or return the item. Narrow the `approved_note` line to `state === 'expired'`. Comment the why in one line: the denial stands, the caller reports the failed write.
   - `web/actions.js:722` (`reject`): wrap the `finish` call in `try`/`catch` and return `reply(500, 'The rejection could not be recorded.')` from the `catch`.
   - `web/test/actions.test.js:1665-1666`: in `an agreed note can be proposed again when journaling rejected fails`, expect status 500 and the fixed text for the `rejected` case. Every later assertion of that test stays as it is, and the `expired` case is not touched.
   - Add `an elevated action that loses its grant ends even when its expired row cannot be written`: with `elevated: true` and the grants fake of the grant tests (`:1137-1180`), a waiting `code_card` proposal, `options.append` throwing on the `expired` row, the grant revoked; `list().pending` is empty, `approve` of the old id answers 403 "Needs elevation", and `f.calls` is empty. It passes before and after the production edit: it pins O3.
   - Add `a call replaced during a failed rejection append gets no second row or event`: a call action, the `rejected` append held, `await startCall(2)`, release with a throw; the reply is 500; exactly one `action-updated` event for the id; no `expired` audit row for it; `list().history` of call 2 does not hold it.
   → verify by `cd web && node --test test/actions.test.js`: every test passes.
   Deps: steps 1 and 2 of `plan/2026-12-23-157-call-scoped-results.md`
   Traps: run `graphify query "<question>"` before any grep or source read. Do not add a "rejecting" state and do not put the entry back in `pending`. Do not change `publishDenial`, `expire`, `approve` or `web/server.js`. Do not read or merge the #107 branch into this worktree. Tests need `npm ci` in `core/` and `web/` (already done); do not set `NODE_PATH`. No commit, no staging.
   Skills: none

## Post-merge

1. The lead tells the #107 branch's owner session that `reject` changed on main: resolve the one hunk as described under Risks, and keep both tests (`a failed rejection append refuses the decision and blocks a racing approval` and this plan's).
2. The lead bumps `factory-gitops` when the owner wants this on the deployment. No live check is needed: a failing audit write cannot be produced safely on the deployment.

## Tests

- `cd web && node --test test/actions.test.js` → all pass.
- `cd web && npm test` → all pass.

## Rollback

Revert this plan's commit. No data, record format or configuration changes.

## Deviations

None yet.

## Evidence

- 1: `cd web && node --test test/actions.test.js` → 159 tests, 159 pass, 0 fail
- 1 red: `cd web && node --test --test-name-pattern='a failed rejection append answers 500' test/actions.test.js` → 3 tests, 0 pass, 3 fail on the pre-step `web/actions.js` (the call action's reject threw, the agreed-card action answered 200)
- O1: `cd web && node --test --test-name-pattern='a failed rejection append answers 500|reject records a final state without a write' test/actions.test.js` → pass 4, fail 0
- O2: `cd web && node --test --test-name-pattern='journaling rejected fails|a call replaced during a failed rejection' test/actions.test.js` → pass 2, fail 0
- O3: `cd web && node --test --test-name-pattern='journaling expired fails|loses its grant ends even when' test/actions.test.js` → pass 2, fail 0
- O1: `cd web && RF_TEST_CHROME=$(readlink -f $(command -v chromium)) npm test` → 909 tests, 909 pass, 0 fail

## Review triage

- agy-diff r1: 2 findings
- agy-diff r1 F1 The diff removes the "In-call answer providers: Gemini" section of `docs/operator-guide.md`, outside the plan's files => rejected: the branch does not touch that file; `origin/main` moved to `b39ec2e` (PR #163, docs only) after the branch point `7dcce21`, and the review diff was taken against the newer main. `git diff --stat HEAD` shows only the planned source files and `graphify-out/`.
- agy-diff r1 F2 `## Evidence` was empty and the reviewer could run nothing => fixed (plan/2026-12-23-158-reject-durable.md)

- codex-plan r1: 4 findings
- codex-plan r1 F1 [blocker] Publishing `rejected` before the append changes what subscribers see while a durable write is outstanding (a meeting ending then saves `rejected`, `web/call.js:248,347`), which is a heavy concurrency change => fixed (plan/2026-12-23-158-reject-durable.md)
- codex-plan r1 F2 The red fixture omits `recover()`, so reject and approve answer 503; assert the event and list while the append is held => fixed (plan/2026-12-23-158-reject-durable.md)
- codex-plan r1 F3 O3 has no failed-write check for grant loss => fixed (plan/2026-12-23-158-reject-durable.md)
- codex-plan r1 F4 "A failed append means no rejected audit row" is not true in general: the record writes the line before it syncs => fixed (plan/2026-12-23-158-reject-durable.md)
