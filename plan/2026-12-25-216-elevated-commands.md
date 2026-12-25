---
status: approved
issue: 216
spec: spec/2026-12-25-216-elevated-commands.md
tiers:
  1: "heavy — security: what an approval hashes and what enables the path"
  2: "heavy — security and concurrency: grant checks around dispatch, revoke during a send"
  3: "heavy — a new authenticated route that starts execution"
  4: "standard — page rendering with regression tests"
  5: "light — documentation"
reviewers:
  - agy   # diff review by a provider other than the Claude implementer; Codex is out of quota until 2026-12-27
files:
  - core/src/scope.js
  - core/src/actions/allowlist.js
  - core/test/scope.test.js
  - core/test/actions.test.js
  - web/investigations.js
  - web/server.js
  - web/agent-tools.js
  - web/test/agent-tools.test.js
  - web/call.js
  - web/public/app.js
  - web/public/index.html
  - web/test/investigations.test.js
  - web/test/server.test.js
  - web/test/call.test.js
  - web/test/app.test.js
  - README.md
  - docs/user-guide.md
  - docs/operator-guide.md
  - graphify-out/**   # rebuilt after code changes
  - intent/2026-12-25-216-elevated-commands.md
  - spec/2026-12-25-216-elevated-commands.md
  - plan/2026-12-25-216-elevated-commands.md
dependencies: []
---

# Plan: elevated test command (#216, first slice)

A "command run" is an investigation whose payload has `grant_id`: the configured
test command, in AIFactory's existing sandbox, started and approved on the page
under a `tests` grant, stopped when the grant or call ends, with the output tail
shown. No sibling service changes. No free-form command, no terminal (#216 stays
open: the PR says `Refs #216`). Sequential; the manager does all steps.

All `web/` tests: `cd web && node --test test/<file>`. Never `npm install`.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 approver runs the configured command under a grant and sees exit code and output | investigations, server and app tests | pre-merge |
| O2 no grant, no run; no speech, agent key or CLI | refusal tests, fake writer records no call | pre-merge |
| O3 revoke, expiry, call end stop it | investigations tests | pre-merge |
| O4 recorded with approver, grant id, command, exit code; RFactory writes no output (AIFactory keeps its tail) | investigations test on record rows | pre-merge |
| O5 switch off changes nothing | scope test, existing investigation tests unchanged | pre-merge |
| O6 live run and live Revoke | manual on a live call | post-merge |

## Steps

1. Switch and payload.
   `core/src/scope.js` (beside lines 261-270): `elevated_commands_enabled` must be a
   boolean (`elevated-commands-enabled`); true needs `investigations_enabled === true`
   (`elevated-commands-need-investigations`). No env variable.
   `core/src/actions/allowlist.js` (18-19, 101-136): `validateInvestigation` accepts an
   optional `grant_id` (string, 1 to 128) only when `scope.elevated_commands_enabled`
   is true. With it, `limits` must equal `{...INVESTIGATION_LIMITS, test_calls: 1}`
   and `test_command` must not be null; without it, exactly as today. The exact
   field count stays enforced. `investigationApprovalText` for a `grant_id` payload:
   "Run `<cmd>` once in <repo> @ <sha7>, in a sandbox, under elevated access. A
   Claude agent starts it and reports the result. Read-only source; at most 30
   minutes, 2 M tokens and 200 turns."
   Red: in `core/test/actions.test.js` a `grant_id` payload validates (fails today);
   refused with the switch off, with `test_calls` missing or 2, with a null command;
   in `core/test/scope.test.js` the two new errors. Check:
   `cd core && node --test test/actions.test.js test/scope.test.js`.
   Deps: none. Traps: `redactor.toModel(payload)` must stay equal to the payload.
   Skills: none.
2. `web/investigations.js`: the command run. `createInvestigationManager` takes
   `grants` (may be null).
   - `elevated(entry)`: `grants.check({...ctx, scope: 'tests'})` is ok and its
     `grant.grant_id` equals `entry.payload.grant_id`; `ctx` is
     `callTarget.grantCtx` kept on the entry.
   - `commandTargets()`: `[]` when `grants`, `enabled`, `investigations_enabled` or
     `elevated_commands_enabled` is missing, there is no call or it has no
     project binding; else one `{repository_id, label}` per bound repository
     (label: last path segment).
   - `requestCommand(email, {generation, repository_id})`: 403 switch off or not an
     approver; 409 stale generation, `Needs elevation`, slot or pending taken (never
     replaces a pending one), or null `test_command` ("No test command is configured
     for this repository."); 400 a repository that is not bound, or a command that
     matches `UNSAFE_DISPLAY`. Same checks as `requestAgent` before recording:
     `investigateAvailable()`, context error or `repository_id` mismatch (503),
     `revalidate()` (375-388), with `show_log: false`. Request is the constant "Run the configured test
     command once with run_tests and report its result. Do nothing else.";
     `proposed_by` is the email. Re-check generation, `elevated` and capacity after
     each await, record the row, then set `pending`, as `requestAgent` does (391-405).
   - `approve`: for a `grant_id` entry, refuse source other than `page` (403) and a
     failed `elevated` (409) before the slot is claimed.
   - `start`: `live()` (409) also requires `elevated(entry)` for a `grant_id` entry,
     so both `checkBeforeSend` calls cover it.
   - In the constructor, `grants?.subscribe`: on `type === 'grant-updated'` and
     `state !== 'granted'`, `expire` the pending entry and `stopEntry` every slot
     whose `payload.grant_id` matches, reason `grant-<state>`.
   - `recover()` (588) carries `grant_id` into the rebuilt payload.
   - `readTests` (61-68): take counts from `item.counts` when present, else from
     `item`.
   - For a `grant_id` entry, `readState` sets `entry.output` once (skip when set),
     only when the last item's `tail` is a string: keep the last 200000
     characters (if cut, drop the partial first line), `redactor.logSafeWindow`,
     then `slice(-20000)`.
   - For a `grant_id` entry, `readState` also sets `entry.started` from
     `state.usage?.run_tests`: true if 1 or more, false if 0, else undefined.
     `row()` adds it as `command_started` when defined. With no results,
     `testSentences` says "The command was started; no result was captured.",
     "No tests were run." or "I could not tell whether the command ran."
   - `publicEntry` adds `output` (`grant_id` is already spread); `show` adds
     `entry.output` to the history item and keeps only the newest, as for
     `report`. `row()` must not carry it.
   - `announce`: a `grant_id` entry's report is not summarised (counts only).
     `web/agent-tools.js` (151): drop `report` from investigation items that have
     `grant_id`, before `pick`.
   Red, in `web/test/investigations.test.js` (extend `setup` with a fake `grants`
   `{check, subscribe}` and the switch): approve then send with
   `limits.test_calls === 1`; refused with no grant, `read` scope, another grant id,
   `cli` source, switch off, `investigateAvailable()` false; the fake
   `grants.check` turns not-ok with no event, once between proposal and approve
   (409, no slot claimed) and once while `investigateGate` holds the send (no
   card or investigate call); revoke, expired and ended while pending, while
   `investigateGate` holds the send, and while running (a `stop` call is recorded);
   record rows carry `grant_id` and `exit_code` and never the tail text; `output`
   redacted and capped, also for a multi-MiB tail; an item with no tail completes;
   `list().history` has `output` on the newest command run only; revoke mid-test
   with `usage.run_tests: 1` and `tests: null` records `command_started: true`
   and does not say "No tests were run."; recovery keeps `grant_id` on the
   stopping and final rows; `brain.summarize` is not called; nested `counts`
   read; `request`/`requestAgent` entries get no `grant_id` and no `output`. In
   `web/test/agent-tools.test.js`, `approval_list` returns no `report` for a
   `grant_id` item. Check:
   `node --test test/investigations.test.js test/agent-tools.test.js`.
   Deps: 1. Traps: `note()` never awaited; `grants.check` can itself expire the
   grant and call the subscriber synchronously, so re-read the entry state after it;
   the schema in `web/agent-tools.js:14` must not gain `output`.
   Skills: none.
3. Wiring.
   `web/server.js:783`: pass `grants` to `createInvestigationManager`.
   `web/server.js:533-545`: add `command` to the pairing regex, so it gets the same
   approver, strict-origin, generation and project checks; it calls
   `investigations.requestCommand(email, {generation: body.generation,
   repository_id: body.repository_id})` and answers `{ok: true}` on 202, else
   `{error: text}`; 404 when `investigations` is null. `web/server.js:528-531`: add
   `commands` to the matching-project status only, and only when
   `investigations?.commandTargets()` is non-empty (existing tests compare the
   whole body). `web/call.js:1098`: give `investigations.startCall` the same `grantCtx` as
   actions at 1083-1084.
   Red, `web/test/server.test.js` (near line 760): status carries
   `commands: [{repository_id, label}]` when offered, no `commands` key when the
   list is empty or for another project; member 403, foreign origin 403,
   no grant 409, stale generation 409, another project not served, approver with a
   `tests` grant 202, CLI approve of it 403. `web/test/call.test.js`: `startCall` of
   investigations receives `grantCtx`. Check:
   `node --test test/server.test.js test/call.test.js`.
   Deps: 2. Traps: `/api/investigations` CLI proposal route stays as it is. Skills: none.
4. Page. `web/public/index.html` (near line 104): `<div id="grant-commands">`.
   `web/public/app.js` `refreshGrant` (1417-1440): one "Run tests · <label>" button
   per `commands` item (clear `#grant-commands` first; the poll repeats), only when `can_approve` and the grant scope is `tests` or
   `branch-write`; it posts through `changeGrant('command', {repository_id})`.
   `renderInvestigation` (1284-1321): show `s.output` in a `pre` with `el()` (text
   only, never HTML), and for a `grant_id` item "Proposed by <email>" without the
   "not verified" note.
   Red, `web/test/app.test.js` (add the id to the list near 532): button shown and
   hidden by scope and role; a click posts `/api/call/grant/command` with
   `{repository_id, generation}`; two refreshes leave one button per item and
   none once the grant is gone; output rendered as text. Check:
   `node --test test/app.test.js`. Deps: 3. Traps: none. Skills: none.
5. Docs: `docs/user-guide.md` (around 111) what the button does and its limits
   (project calls only);
   `docs/operator-guide.md` (near 57) the `elevated_commands_enabled` key;
   `README.md` (line 32) "test command under a grant: shipped; free-form commands and
   terminals: later". Run `graphify update .`. Check:
   `grep -n elevated_commands_enabled docs/operator-guide.md`. Deps: 1-4.
   Traps: none. Skills: none.

## Post-merge

1. The owner sets `elevated_commands_enabled: true` in the production scope
   (factory-gitops) and bumps the image; the call must be a project call and the
   repository needs
   `investigate_test_command` in CFactory.
2. On a scheduled call: run once, see exit code, counts and output; run again and
   press Revoke; check the record and that the AIFactory pods are gone.

## Tests

The commands named in the steps; all pass, existing investigation tests unchanged.

## Rollback

Set `elevated_commands_enabled` false, or revert the merge. No data migration;
record rows with `grant_id` are ignored by the old code.

## Deviations

- Step 3: `web/call.js` passes `grantCtx` to `investigations.startCall` only when
  the call has a project binding. Command runs are project-only, and the
  existing whole-target assertion for unbound calls stays unchanged.
- Step 2: `requestCommand` also requires the call to be live, not only the same
  generation.
- Step 2: a cut tail with no newline is dropped whole, and a `command_started`
  of true is not lowered by a later state read.
- Step 2: a send refused only because `grants.check` stopped matching, with no
  event, is recorded with the existing reason "call ended before sending". The
  real grant manager always emits an event, which records `grant-<state>`.
- Review: `GET /api/investigations` drops `output` and `report` from command-run
  entries when the request carries `Authorization` (a CLI session). The spec
  says the output is shown on the page.

## Evidence

Red, then green, with `node --test <files>` (timeout on every run; host load 105-140).

- Step 1, `core/test/actions.test.js`: red 77 pass, 1 fail; green 78/78.
  `core/test/scope.test.js`: red 67 pass, 1 fail; green 68/68. A first run of
  both under a 120 s limit was killed (exit 143) and gave no result.
- Step 2, `web/test/investigations.test.js`: red 104 pass, 13 fail (the new
  tests); the agent-tools test red, 1 fail. Green with `agent-tools.test.js`
  144/144, twice. One earlier green-phase run had 1 failure in the existing
  "spoken investigation follows the live call with no target"; it passed in the
  next two runs and in the full suite (load-sensitive wait, not changed).
- Step 3, `server.test.js` and `call.test.js`: red 309 pass, 2 fail; one green
  attempt 310 pass, 1 fail (unbound `grantCtx`, see Deviations); green 311/311.
- Step 4, `app.test.js`: red 75 pass, 2 fail; green 77/77.
- Step 5: `grep -n elevated_commands_enabled docs/operator-guide.md` finds the key.
- Full suites: `cd core && node --test` 796 tests, 795 pass, 0 fail, 1 skipped;
  `cd web && node --test` 1014 tests, 1012 pass, 0 fail, 2 skipped.
- Review fixes, `node --test test/investigations.test.js test/app.test.js
  test/server.test.js`: red 322 pass, 3 fail (buttons, CLI list, and a wrong
  precondition in the new cap test); one run 324 pass, 1 fail (cap test filler
  was itself redacted); green 325/325. Ten mutations of `investigations.js`
  (re-checks, grant filters, redact/cap order, live, slot, `command_started`,
  cut tail) each gave 1 failure.
- Full suites after the fixes: core 796 tests, 795 pass, 0 fail, 1 skipped;
  web 1020 tests, 1018 pass, 0 fail, 2 skipped.

## Review triage

Each finding checked against the code; none rejected outright.

### claude-correct r1

- Status `commands` key breaks whole-body tests (medium): fixed, key only when non-empty.
- "Output is not written to disk" is false, AIFactory stores the tail (medium): fixed in intent O4, spec and plan.
- Calls without a project binding ambiguous (low): fixed, project calls only.

### claude-secure r1

- A command that ran can be recorded as not run (medium): fixed, `usage.run_tests` and `command_started`.
- The report can carry output to agent keys and the voice model (medium): fixed for agent answers and the spoken summary; the card-status lookup path is left open and listed under spec Risks.
- "Not written to disk" false (low): fixed, same as claude-correct.
- Unbounded redaction of a large tail on every poll (low): fixed, redact once over a bounded window.

### claude-lean r1

- Grant checks before approve and send have no test that fails without them (high): fixed, no-event flip cases; `ctx.isLive()` dropped from `elevated()` (already checked).
- No test that the status returns `commands` (medium): fixed.
- App test checks visibility only (medium): fixed, click, body and repeat refresh.
- `output` could miss history (medium): fixed, `show` adds it, asserted.
- Recovery of `grant_id` untested (low): fixed.
- A tail-less item would throw in `readState` (low): fixed, string check.
- `requestCommand` omitted availability, context and revalidate checks (low): fixed.
- Unbound calls (low): fixed, same as claude-correct.

Rounds below: each checked against the code.

### claude-correct r1 (diff)

- Run tests buttons are rebuilt on every 5 s refresh, dropping focus and clicks
  (low): fixed, rebuilt only when the offered list changes; app test.

### claude-secure r1 (diff)

- Command output reaches CLI sessions through `GET /api/investigations` (low):
  fixed, see Deviations; server test.

### claude-proof r1

- `requestCommand` re-checks untested (medium): test added.
- `grant_id` filters in the grant subscriber untested (medium): test added.
- 20,000 cap and redaction-before-cut untested (medium): test added.
- Dropping `own &&` in `GET /api/call/grant` leaks `commands` (low): rejected.
  `commands` is spread only in the `own ?` branch, so another project never gets
  it, and `server.test.js` already asserts that for a second project.
- Live, running-slot, `command_started` and cut-tail branches untested (low):
  tests added.
- Three clauses that could not change a result (low): deleted.
- agy-diff r1 (NOT READY), medium, a CLI session with an approver's token could
  propose a command run: confirmed. It could not approve one. Fixed: the command
  route refuses a request with `Authorization`; the test failed first (409, not 403).
- agy-diff r1, low, the grant listener did not skip `granted`, as step 2 says:
  confirmed, no effect with today's `web/grants.js`. Fixed, with a test that failed first.
