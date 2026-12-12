---
status: approved
issue: 22
spec: spec/2026-12-12-22-elevated-slice2.md
coders:
  1: codex  # security-critical dual switch validation in core/src/scope.js
  2: codex  # security-critical grants.check() gating at proposal, approval, and dispatch plus Revoke/expiry/end expiry in web/actions.js
  3: codex  # security-critical call grantCtx and server grants wiring with end-to-end red-to-green HTTP and call tests
  4: agy    # existing UI rendering regression test, deploy switch scripts, and documentation updates
tiers:
  1: "heavy — security-critical dual capability switch (default off, requires writes_enabled) with red tests"
  2: "heavy — security-critical grants.check() gating on code_card and run_card plus immediate pending expiry on Revoke/expiry/call-end with red tests"
  3: "heavy — security-critical call grantCtx and server grants wiring enforcing fail-closed HTTP/call boundaries with red tests"
  4: "light — existing UI regression test, deploy/pod.sh, deploy/k8s/bootstrap-secrets.sh, and docs updates"
  5: "standard — lead full-suite verification, graphify refresh, and PR preparation"
reviewers:
  - codex  # independent plan and diff review of grants.check() enforcement, TOCTOU pre-dispatch checks, and expiry races
  - agy    # independent plan and diff review of switch-off invariants, red tests, deploy scripts, and UI rendering
files:
  - core/src/sinks/cfactory-write.js
  - plan/2026-12-12-22-elevated-slice2.md
  - core/src/scope.js
  - core/test/scope.test.js
  - web/actions.js
  - web/test/actions.test.js
  - web/call.js
  - web/test/call.test.js
  - web/server.js
  - web/test/server.test.js
  - web/test/app.test.js
  - deploy/pod.sh
  - web/test/pod.test.js
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - README.md
  - docs/user-guide.md
  - docs/operator-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`

Slice 2 gates RFactory's two existing build-starting actions—`code_card` and `run_card` (`core/src/actions/allowlist.js:4`, `core/src/sinks/cfactory-write.js:17,19`, `web/actions.js:195`)—behind `#22`'s `grants.check({ sessionId, linkHash, projectId, scope: 'branch-write' })` when a new dual capability switch is enabled.

Decisions carried over from `intent/2026-12-12-22-elevated-slice2.md` and `spec/2026-12-12-22-elevated-slice2.md`:

- **Why `code_card` and `run_card` (lead decision):** `CFactory` (HEAD `162d3b4`, `apps/backend/cfactory/mcp.py`) has no `cfactory_branch_write_*` tools; `cfactory_code_card` and `cfactory_run_card` already dispatch AIFactory's code stage that writes to a branch and opens a PR. Reuse `web/actions.js` and the existing `#actions` / `#history` UI with zero new manager, routes, UI panel, container copies, guest-image changes, or upstream dependencies.
- **Dual switch (off by default):** `scope.elevated_builds_enabled: true` AND `RFACTORY_ELEVATED_BUILDS=on` (and `scope.writes_enabled: true`). With the switch off, behavior is unchanged (slice 1 decision 6 holds). With the switch on, decision 6 is amended for `code_card` and `run_card` only; `plan_card`, `test_card`, and card edits (`create_card`, `update_card`, `move_card`, `reprioritise_card`) stay as they are.
- **Fail-closed `grants.check()` at proposal, approval, and dispatch:** Every `code_card` and `run_card` checks `grants.check({ sessionId, linkHash, projectId, scope: 'branch-write' })` plus `grantCtx.isLive()` and exact `grant_id` match (frozen into the hashed payload at proposal, outside `payload.args` so `validate()`/`deriveEffects()` stay unchanged). Fails closed without a grant, with `read` or `tests` scope, on mismatched session/link/project/grant_id, after `Revoke`, after grant expiry, after call end / leaving `in-call`, or when `grants` is `null`.
- **Immediate pending expiry & `"Needs elevation"` text:** `web/actions.js` subscribes to `grants` and synchronously expires pending elevated proposals on `revoked`, `expired`, or `ended` (`live(entry)` also checks elevation). Refused proposals emit an `action-updated` item (`state: 'refused'`, `detail: 'Needs elevation: active branch-write grant required.'`) into `#actions-history` (never `#actions-pending`), write a 90-day audit row (no pairing codes or raw links), and speak the refusal; refused approvals return `403` with the same `"Needs elevation"` text (shown in `#actions-status`) and never call `writer.apply`.
- **Known boundary:** CFactory has no stop tool for ordinary card stages; `Revoke` stops pending proposals and pre-dispatch approvals before `writer.apply()`, not a build already accepted by CFactory.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Dual switch is off by default, requires `writes_enabled`, and leaves all existing paths unchanged when off | `node --test core/test/scope.test.js web/test/actions.test.js web/test/call.test.js web/test/server.test.js` | pre-merge |
| O2 When on, `code_card` and `run_card` fail closed behind `grants.check()` (`branch-write` scope + `grant_id`) at proposal, approval, and dispatch while `plan_card`, `test_card`, and card edits stay unchanged | Red-to-green tests in `node --test web/test/actions.test.js web/test/call.test.js web/test/server.test.js` | pre-merge |
| O3 `Revoke`, grant expiry, and call end expire pending elevated proposals immediately, and refused proposals/approvals show `"Needs elevation"` on the existing page and in speech with secret-free audit rows | `node --test web/test/actions.test.js web/test/call.test.js web/test/server.test.js web/test/app.test.js` | pre-merge |
| O4 `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`, and docs validate and describe `RFACTORY_ELEVATED_BUILDS` and the decision 6 amendment | `node --test web/test/pod.test.js core/test/readme.test.js` and `bash deploy/k8s/bootstrap-secrets.test.sh` | pre-merge |
| O5 `rfactory-web` released switch-off, then enabled on a test project with owner OK and verified in one live Meet check | Lead post-merge deploy and live Meet checklist recorded on #22 | post-merge |

## Steps

1. `core/src/scope.js:75-100,250` and `core/test/scope.test.js`: Add the `elevated_builds_enabled` / `RFACTORY_ELEVATED_BUILDS` dual switch in `loadScope()`, mirroring `investigations_enabled` (`:92-96`): optional boolean defaulting to `false`, rejected on `jira` (`:75-78`) and `github` (`:250`) scopes, requiring `env.RFACTORY_ELEVATED_BUILDS === 'on'` when `true` (`elevated-builds-enabled`), rejecting non-`off` env values when not `true` (`elevated-builds-enabled-env`), and requiring `scope.writes_enabled === true` (`elevated-builds-need-writes`).
   - Red test: write failing tests in `core/test/scope.test.js` first and run `node --test core/test/scope.test.js` to observe failures before editing `core/src/scope.js` (default-off behavior, mismatched env refusal, missing `writes_enabled` refusal, non-boolean refusal, standalone `jira`/`github` refusal).
   - Verify: `node --test core/test/scope.test.js`
   - Deps: none
   - Traps: Absent `elevated_builds_enabled` with unset or `'off'` `RFACTORY_ELEVATED_BUILDS` must continue loading existing scopes untouched.

2. `web/actions.js:8-24,30-48,69-245` and `web/test/actions.test.js`: Accept `grants = null` in `createActionManager` (`:14`). Define `ELEVATED_ACTIONS = new Set(['code_card', 'run_card'])`, `ELEVATED_SCOPE = 'branch-write'`, `NEEDS_ELEVATION = 'Needs elevation: active branch-write grant required.'`, and `checkElevation(grantCtx, expectedGrantId)` checking `grants`, `grantCtx?.isLive?.() === true`, `grants.check({ sessionId, linkHash, projectId, scope: 'branch-write' })`, and exact `grant_id` when given. When `scope?.elevated_builds_enabled === true` and `ELEVATED_ACTIONS.has(action)`:
   - In `submit()` (`:69-124`): check elevation immediately after `validate()` (`:81`). On failure, do not add to `pending` or call `source.getCard`: append best-effort `state: 'refused'` row (`reason`, `detail: NEEDS_ELEVATION`, no codes or raw links) to `record` and `history`, emit `action-updated`, and return `reply(403, NEEDS_ELEVATION, item)`. On success, freeze `grant_id` at top-level on `payload` (bound into `hashPayload(payload)`, outside `payload.args`) and record `requiresElevation: true` and `grantCtx` on `entry`; re-check elevation after `await source.getCard` (`:86`) and `await record.append` (`:116`).
   - Subscribe to `grants?.subscribe(...)` so `grant-updated` with `state` in `['revoked', 'expired', 'ended']` synchronously expires matching pending elevated proposals (`detail: NEEDS_ELEVATION`, catching any append error). Update `live(entry)` (`:41-43`) to return `false` when an elevated entry no longer passes `checkElevation(...)`.
   - In `approve()` (`:126-189`): synchronously verify `checkElevation(entry.grantCtx, entry.payload.grant_id)` before claiming `entry` or reserving `budget` (expiring and returning `403` `NEEDS_ELEVATION` on failure), and re-verify immediately before `await writer.apply(...)` (`:189`, releasing `budget`, finishing `'refused'` with `detail: NEEDS_ELEVATION`, emitting `action-result`, returning `403`, and never calling `writer.apply`).
   - Red test: write failing tests in `web/test/actions.test.js` first and run `node --test web/test/actions.test.js` before editing `web/actions.js`, proving failures for both `code_card` and `run_card` on: refusal without a grant, refusal with `read` and `tests` scopes, refusal on wrong `sessionId`/`linkHash`/`projectId`/`grant_id`, refusal when `grants` is `null`, refusal after `Revoke` (at proposal, at approval, and mid-approval before `writer.apply`), refusal after grant expiry, refusal after call end (`isLive() === false` / `endCall()`), immediate pending expiry on `Revoke`/expiry/call end, `"Needs elevation"` detail on refused proposals/approvals, zero `writer.apply` calls on every refusal, `plan_card`/`test_card`/card edits staying ungated, and switch-off behavior unchanged.
   - Verify: `node --test web/test/actions.test.js`
   - Deps: 1
   - Traps: Never put `grant_id` inside `payload.args` (would break `validate()` and `deriveEffects()`); omit `grant_id` when the switch is off or for non-elevated actions so existing payload hashes stay identical; never let a failed `record.append` on refusal create a pending proposal or crash the `grants.subscribe` callback; never log pairing codes or raw meeting links.

3. `web/call.js:908`, `web/server.js:556-597,714-762`, `web/test/call.test.js`, `web/test/server.test.js`:
   - In `web/call.js:908`, pass `{ ...(target ?? {}), grantCtx: { sessionId: c.sessionId, linkHash: c.linkHash, projectId: c.projectId, isLive: () => isLive(c) } }` into `actions.startCall(generation, ...)`.
   - In `web/server.js:556-597`, accept optional `record = null` and `grants = null` in `composeWrites(...)` (preserving backwards compatibility when omitted) and pass `grants` to `createActionManager(...)` (`:573`). In `main()` (`:714-762`), when `RFACTORY_CALLS === '1'`, create `record`, `schedule`, and `grants` before calling `composeWrites({ ..., record, grants })` so `actions` receives the live `grants` manager at startup.
   - Red test: add failing end-to-end tests in `web/test/call.test.js` and `web/test/server.test.js` first and run `node --test web/test/call.test.js web/test/server.test.js` before editing `web/call.js` and `web/server.js`, proving failures on: spoken `code_card`/`run_card` refused with `"Needs elevation"` without a grant, with `tests` scope, after `Revoke`, after expiry, and after call end (including `in-call` loss); `POST /api/actions/:id/approve` refused after `Revoke`, after expiry, and after call end with `"Needs elevation"` text and zero CFactory writes; `plan_card`/`test_card`/card edits still succeeding without a grant; switch-off path unchanged; `composeWrites` with `grants: null` failing closed when `elevated_builds_enabled: true`.
   - Verify: `node --test web/test/call.test.js web/test/server.test.js`
   - Deps: 2
   - Traps: Keep `grantCtx` nested so non-project calls do not gain spurious `project_id` fields on action payloads; do not alter existing `/api/actions` routes or CSRF checks; keep `composeWrites` callers that omit `record` and `grants` working unchanged.

4. `web/test/app.test.js`, `deploy/pod.sh:85-92,142-145`, `web/test/pod.test.js`, `deploy/k8s/bootstrap-secrets.sh:38-67`, `deploy/k8s/bootstrap-secrets.test.sh`, `README.md`, `docs/user-guide.md`, `docs/operator-guide.md`:
   - Add a regression test in `web/test/app.test.js` verifying the existing `handleCall` / `renderAction` / `decide` UI displays `"Needs elevation"` on refused `code_card`/`run_card` proposals in `#actions-history` and on refused approvals in `#actions-status`, with no Approve button on refused items and zero `innerHTML`.
   - Forward and validate `RFACTORY_ELEVATED_BUILDS` (`on|off`) in `deploy/pod.sh` and `deploy/k8s/bootstrap-secrets.sh` (absent defaults to `off`, matched against `scope.cluster.json`'s `elevated_builds_enabled`), with tests in `web/test/pod.test.js` and `deploy/k8s/bootstrap-secrets.test.sh`.
   - Document `elevated_builds_enabled` / `RFACTORY_ELEVATED_BUILDS`, the slice 1 decision 6 amendment for `code_card` and `run_card`, and the CFactory non-cancellation boundary in `README.md`, `docs/user-guide.md`, and `docs/operator-guide.md`.
   - Verify: `node --test web/test/app.test.js web/test/pod.test.js core/test/readme.test.js && bash deploy/k8s/bootstrap-secrets.test.sh && ! grep -rn innerHTML web/public`
   - Deps: 3
   - Traps: Do not add any new UI panel or modify `web/public/index.html`; `core/test/readme.test.js` rejects internal host/cluster/platform names, meeting URLs, and emails in `README.md`.

5. **Lead verification, graph refresh, and PR preparation (lead):** Run the full offline suites across `core/`, `web/`, `bot/`, and `deploy/k8s/`, verify `RFACTORY_ELEVATED_BUILDS` and `elevated_builds_enabled` stay off by default, run `graphify update .`, run independent `codex` and `agy` diff reviews, record `## Evidence` and `## Review triage` in `plan/2026-12-12-22-elevated-slice2.md`, and open the PR linking `intent/`, `spec/`, and `plan/` with `Refs #22` (not `Closes #22`, because O5 is `post-merge`).
   - Verify: `node --test core/test/*.test.js web/test/*.test.js bot/test/*.test.js && bash deploy/k8s/bootstrap-secrets.test.sh && ! grep -rn innerHTML web/public`
   - Deps: 1, 2, 3, 4
   - Traps: Do not enable `RFACTORY_ELEVATED_BUILDS` in production manifests in this PR; do not run live Meet calls in automated tests.

## Post-merge

1. **Default-off web release (lead, owner OK + agent-bus notice):** Release `rfactory-web` through the signed CI image and `factory-gitops` pin with `RFACTORY_ELEVATED_BUILDS=off` and `elevated_builds_enabled: false`. Confirm Argo CD is Synced/Healthy and existing `#10` actions behave unchanged.
2. **Enable switch on test project (lead, explicit owner OK + agent-bus notice):** Set `RFACTORY_ELEVATED_BUILDS=on` in `factory-gitops` and `elevated_builds_enabled: true` in `scope.cluster.json` (re-running `deploy/k8s/bootstrap-secrets.sh`), targeting a test project first.
3. **Single live Meet check (lead, observer present):**
   - Join a scheduled test Meet call; ask for a `code_card` or `run_card` before pairing → confirm `"Needs elevation"` spoken in the call and shown in `#actions-history`, with no pending Approve button and zero CFactory dispatch.
   - Pair with `tests` scope; ask for `code_card` → confirm refusal (`insufficient-scope`) with `"Needs elevation"`.
   - Confirm `plan_card`, `test_card`, or a card edit still proposes and approves without a `branch-write` grant.
   - Revoke `tests`, pair with `branch-write` scope, ask for `code_card` (or `run_card`) → confirm pending proposal appears on `#actions` → approve on the page → confirm CFactory dispatches the build stage and records audit rows with `grant_id` and no pairing codes or raw meeting links.
   - Ask for another `code_card` (leaving it pending), press `Revoke` → confirm the pending proposal expires immediately, any stale Approve click returns `"Needs elevation"`, and a subsequent `code_card` request is refused.
   - End the call → confirm any late approval or request is refused.
   - Post results on #22 and tick O5 when verified.

## Tests

Run all offline suites before opening the PR (0 failures):

```bash
node --test core/test/*.test.js
node --test web/test/*.test.js
node --test bot/test/*.test.js
bash deploy/k8s/bootstrap-secrets.test.sh
! grep -rn innerHTML web/public
```

## Rollback

- **Turn off immediately (zero code revert):** set `RFACTORY_ELEVATED_BUILDS=off` in `factory-gitops` and `elevated_builds_enabled: false` in `scope.cluster.json`, then restart `rfactory-web`. Slice 1 decision 6 is restored immediately for `code_card` and `run_card`.
- **Full revert:** revert the slice 2 merge commit and re-pin the previous signed `rfactory-web` digest in `factory-gitops`. No desktop guest image, CFactory, or data-schema rollback is required.

## Deviations

- Review fix P1 (Codex): the last grant check also runs inside the writer, in `core/src/sinks/cfactory-write.js:99–106`, after `getClient()` connects and before `callTool`. That file is outside the planned list. A check before `writer.apply` cannot catch grant loss while the connection is pending; the two connection-race tests cover it.
- An empty `RFACTORY_ELEVATED_BUILDS` counts as unset (off), like the five sibling switches and both deploy scripts. agy asked for this; Codex read the spec as requiring a rejection. The lead decided for consistency (it fails safe: empty can only mean off) and amended the spec wording.
- Review fixes for the other five Codex findings (pod.sh validates before `down`, bootstrap guards, refusal reasons on audit rows, the UI mock shape) are in the same commit.

## Evidence

- 1 red: scope 23/26 → green 26/26. 2 red: actions+grants 42/60 → green 60/60. 3 red: call+server 181/186 → green 186/186 (Codex run 77c9bc62; lead rerun of both full suites: 906 passed, 0 failed).
- 4: both full suites 908 passed, 0 failed (lead rerun).
- Review fixes: both full suites 910 passed, 0 failed; `bash deploy/k8s/bootstrap-secrets.test.sh` passed (lead rerun).
- Live: not run (post-merge lead step, owner's OK).

## Review triage

None yet.
