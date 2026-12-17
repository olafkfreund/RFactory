---
status: approved
issue: 22
intent: intent/2026-12-12-22-elevated-slice2.md
---

# Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`

## Design

Slice 2 gates RFactory's two existing build-starting CFactory actions—`code_card` and `run_card` (`core/src/actions/allowlist.js:4`, `core/src/sinks/cfactory-write.js:17,19`, `web/actions.js:195`)—behind `#22`'s `grants.check()` using the slice 1 scope `'branch-write'` (`web/grants.js:4`) whenever a new dual capability switch is enabled.

No new manager, HTTP routes, UI panel, container file copy, desktop/bot guest image change, or CFactory/AIFactory tool is added. Existing `plan_card`, `test_card`, card edits (`create_card`, `update_card`, `move_card`, `reprioritise_card`), `#12` shares, `#18` read-only investigations, `#51` lookups, `#58` notes, and desktop handovers remain unchanged.

### 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`)

Follow the exact `#18` dual-switch pattern (`core/src/scope.js:92-96`):

- **Scope field:** optional boolean `scope.elevated_builds_enabled` (default `false` when omitted).
- **Environment variable:** `RFACTORY_ELEVATED_BUILDS` (`'on'` or `'off'`, default unset/`'off'`; an empty value counts as unset, like the sibling switches — lead decision 2026-12-12).
- **Validation in `loadScope()` (`core/src/scope.js:75-100,250`):**
  - Reject `elevated_builds_enabled: true` on `jira` (`:75-78`) and `github` standalone (`:250`) scopes (`invalid-scope`).
  - Reject non-boolean `elevated_builds_enabled` (`elevated-builds-enabled`).
  - Require `env.RFACTORY_ELEVATED_BUILDS === 'on'` when `scope.elevated_builds_enabled === true` (`elevated-builds-enabled`).
  - Reject any `env.RFACTORY_ELEVATED_BUILDS` other than unset, empty or `'off'` when `scope.elevated_builds_enabled !== true` (`elevated-builds-enabled-env`).
  - Require `scope.writes_enabled === true` when `scope.elevated_builds_enabled === true` (`elevated-builds-need-writes`).
- **Deployment scripts:**
  - `deploy/pod.sh:85-92,142-145`: forward `-e RFACTORY_ELEVATED_BUILDS="$RFACTORY_ELEVATED_BUILDS"` when set, rejecting any value other than `on` or `off` (exit 2).
  - `deploy/k8s/bootstrap-secrets.sh:38-67`: read `RFACTORY_ELEVATED_BUILDS` from `deploy/rfactory` (absent defaults to `off`), validate `on|off`, and fail if `scope.get('elevated_builds_enabled', False)` disagrees with `deploy/rfactory`.
- **Switch-off invariant:** when `scope.elevated_builds_enabled !== true`, `web/actions.js` skips all elevation checks and behaves identically to today (slice 1 decision 6 holds). When `true`, slice 1 decision 6 is amended for `code_card` and `run_card` only.

### 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`)

Extend `createActionManager({ readSource, writer, brain, record, redactor, clock = Date, scope, roles, enabled, rebind, grants = null })` (`web/actions.js:14`):

- **Scope and target set:**
  - `const ELEVATED_ACTIONS = new Set(['code_card', 'run_card']);`
  - `const ELEVATED_SCOPE = 'branch-write';`
  - `const NEEDS_ELEVATION = 'Needs elevation: active branch-write grant required.';`
  - `const requiresElevation = (action) => scope?.elevated_builds_enabled === true && ELEVATED_ACTIONS.has(action);`
- **Fail-closed check helper (`checkElevation(grantCtx, expectedGrantId)`):**
  - Returns `{ ok: false, reason: 'no-grant' }` if `!grants`, `!grantCtx`, or `grantCtx.isLive?.() !== true`.
  - Calls `grants.check({ sessionId: grantCtx.sessionId, linkHash: grantCtx.linkHash, projectId: grantCtx.projectId, scope: ELEVATED_SCOPE })` synchronously (`web/grants.js:156-161`).
  - If `expectedGrantId` is set and `result.grant.grant_id !== expectedGrantId`, returns `{ ok: false, reason: 'grant-changed' }`.
  - Fails closed without a grant, with `read` or `tests` scope (`insufficient-scope`), with wrong `sessionId`/`linkHash`/`projectId` (`binding-mismatch`), after `Revoke`, after grant expiry, after call end, or when `grants` is `null` (e.g. `RFACTORY_CALLS` off).
- **1. Proposal gate (`submit()`, `web/actions.js:69-124`):**
  - Right after `validate(...)` returns `{ action, args }` (`:79-81`), if `requiresElevation(action)`:
    - Call `checkElevation(target?.grantCtx)`.
    - If `!ok`: do **not** add to `pending` and do **not** call `source.getCard` or `writer.apply`. Build a redacted refused action item `{ id: randomUUID(), action, args: safeArgs, effects: { startsWork: false, stages: [], github: false, text: 'Refused: needs branch-write elevation.' }, card_key, proposed_by, proposed_at, state: 'refused', reason, detail: NEEDS_ELEVATION, ...(project_id ? { project_id } : {}) }`, best-effort append it to `record` (a record failure never turns a refusal into a proposal), push to `history`, emit `action-updated` (so `#actions-history` on the existing page immediately shows `refused: Needs elevation: active branch-write grant required.`), and return `reply(403, NEEDS_ELEVATION, item)` (which `web/call.js:587` speaks in the call).
    - If `ok`: capture `grantId = result.grant.grant_id`, freeze `grant_id: grantId` at top-level on `payload` (bound into `hashPayload(payload)`, outside `payload.args` so `validate()` and `deriveEffects()` stay unchanged), and store `requiresElevation: true` and `grantCtx: target.grantCtx` on `entry`.
    - After `await source.getCard(card_key)` (`:86`) and again after `await record.append(... 'proposed')` (`:116`), re-check `checkElevation(target?.grantCtx, grantId)`. If the grant ended mid-proposal, expire/remove `entry` with `detail: NEEDS_ELEVATION` and return `reply(403, NEEDS_ELEVATION)`.
- **2. Automatic expiry of pending proposals on `Revoke`, grant expiry, or call end:**
  - Subscribe to `grants?.subscribe((event, sessionId) => ...)`: when `event.type === 'grant-updated'` and `['revoked', 'expired', 'ended'].includes(event.state)`, iterate `[...pending.values()]` and for every entry with `entry.requiresElevation` matching `entry.grantCtx?.sessionId === sessionId || entry.payload.grant_id === event.grant_id`, synchronously expire it via `expire(entry, { reason: `grant-${event.state}`, detail: NEEDS_ELEVATION }).catch(() => {})` (`finish()` already sets `entry.state = 'expired'` and deletes from `pending` before `await record.append`, preventing any concurrent `approve()` race).
  - Extend `live(entry)` (`web/actions.js:41-43`) so that if `entry.requiresElevation && !checkElevation(entry.grantCtx, entry.payload.grant_id).ok`, `live(entry)` returns `false` (ensuring `list()` never shows a stale elevated proposal as pending).
  - `endCall()` (`web/actions.js:238-244`) continues expiring all pending proposals on call end as before.
- **3. Approval gate (`approve()`, `web/actions.js:126-147`):**
  - After checking `recovered`, `roles.has(email, 'approver')`, and matching pending `entry`/`hash`:
    - If `entry.requiresElevation`: synchronously run `checkElevation(entry.grantCtx, entry.payload.grant_id)` **before** `!live(entry)`, before reserving `budget.used`, and before writing `approved`/`executing`.
    - If `!ok`: call `await expire(entry, { reason: check.reason, detail: NEEDS_ELEVATION })` and return `reply(403, NEEDS_ELEVATION)` (rendered directly in `#actions-status` by `decide()` at `web/public/app.js:442`).
- **4. Pre-dispatch gate (`approve()`, `web/actions.js:179-189`):**
  - After `await record.append`, `await rebind`, `await entry.view.getCard`, and `validate()`—immediately before `await writer.apply(...)` (`:189`):
    - If `!state && entry.requiresElevation`: run `checkElevation(entry.grantCtx, entry.payload.grant_id)` once more.
    - If `!ok`: release `entry.budget.used -= reserved`, call `await finish(entry, 'refused', { approved_by: base.approved_by, reason: check.reason, detail: NEEDS_ELEVATION })`, emit `action-result` with `NEEDS_ELEVATION`, return `reply(403, NEEDS_ELEVATION)`, and **never call `writer.apply(...)`**.

### 3. Call and server wiring (`web/call.js`, `web/server.js`)

- **`web/call.js:908`:** Pass the call's grant context into `actions.startCall`:
  `actions.startCall(generation, { ...(target ?? {}), grantCtx: { sessionId: c.sessionId, linkHash: c.linkHash, projectId: c.projectId, isLive: () => isLive(c) } })`.
  Because `grantCtx` is nested (not top-level `binding` or `projectId`), non-project deployments keep identical action payload shapes.
- **`web/call.js:219,782-785`:** Already calls `grants?.endCall(c.sessionId, reason)` synchronously on `stop()` and on any transition out of `in-call`, which immediately triggers the `grants.subscribe` handler in `web/actions.js` in addition to `actions.endCall()` at `:236`.
- **`web/server.js:556-597` (`composeWrites`):** Accept optional `record = null` and `grants = null` parameters (backwards-compatible for existing tests that omit them). Reuse the provided `record` if passed, otherwise create it as today, and pass `grants` to `createActionManager({ ..., grants })` at `:573`.
- **`web/server.js:714-762` (`main()`):** When `process.env.RFACTORY_CALLS === '1'`, create `record` (when needed), `schedule`, and `grants` before `composeWrites(...)`, passing `record` and `grants` into `composeWrites(...)` so `actions` holds the live `grants` manager from startup. When `RFACTORY_CALLS !== '1'`, `grants` stays `null` and `actions` fails closed on `code_card`/`run_card` if `elevated_builds_enabled` is `true`.
- **Existing HTTP routes (`web/server.js:296-309`) and existing UI (`web/public/index.html`, `web/public/app.js:377-445`):** Unchanged. `renderAction()` already renders `${a.state}${a.detail ? `: ${a.detail}` : ''}` via `textContent` in `#actions-history`, and `decide()` already renders `body.text` in `#actions-status`.

## Alternatives rejected

- **Dedicated `branch-write` runs (`cfactory_branch_write_*` / `web/branch-writes.js`):** Rejected—verified in `CFactory` HEAD `162d3b4` (`apps/backend/cfactory/mcp.py`) that no `cfactory_branch_write_*` or `cfactory_create_branch_write_card` tool exists; `cfactory_code_card` and `cfactory_run_card` already run the AIFactory code stage that writes to a branch and opens a PR. Building a new manager, routes, and UI panel against nonexistent upstream tools would add dead surface and block slice 2 on cross-repo work.
- **Unlocking interactive `terminal` or arbitrary `command` execution:** Rejected—highest blast radius and no existing CFactory/AIFactory sandboxed run kind for them.
- **Gating `plan_card`, `test_card`, or card edits (`create_card`, `update_card`, `move_card`, `reprioritise_card`):** Rejected by lead decision—keeps planning, testing, and board triage frictionless and limits the slice 1 decision 6 amendment to `code_card` and `run_card` only.
- **Adding a new UI panel or new `/api/*` endpoints:** Rejected—reusing `web/actions.js`, `/api/actions`, `#actions-history`, and `#actions-status` keeps the change minimal and avoids new attack surface.

## Risks

- **No cancellation of an already-dispatched CFactory build stage:** Once `writer.apply('code_card' | 'run_card')` succeeds, CFactory does not expose a stop tool for ordinary card stages (`intent/2026-11-23-28-factory-review-control.md:43`). `Revoke`, grant expiry, and call end immediately expire pending proposals and block any approval still before `writer.apply()`, but cannot cancel a build CFactory already accepted. Documented in the user and operator guides.
- **Indirect work starts via `move_card` / `create_card` to `ready`:** Moving or creating a card in `ready` can still trigger CFactory auto-dispatch when `writes_enabled` is on, because slice 2 intentionally leaves card edits ungated. Tracked as an explicit scope boundary; can be revisited in a later slice if needed.
- **TOCTOU between approval click and `writer.apply()`:** A grant could be revoked or expire while `approve()` awaits `record.append`, `rebind()`, or `getCard()`. Mitigated by re-calling `grants.check()` with exact `grant_id` match immediately before `writer.apply()`, releasing the reserved work budget and refusing without dispatching.
- **Public documentation checks:** `core/test/readme.test.js` rejects internal host/cluster/platform names, meeting links, and emails in `README.md`. Mitigated by running `core/test/readme.test.js` before merge.

## Verification

- **O1:** `node --test core/test/scope.test.js web/test/actions.test.js web/test/call.test.js web/test/server.test.js` confirms `elevated_builds_enabled` defaults off, enforces the dual switch and `writes_enabled` dependency, and leaves `code_card`, `run_card`, and all other paths byte-for-byte unchanged when off.
- **O2:** Red-to-green tests in `web/test/actions.test.js`, `web/test/call.test.js`, and `web/test/server.test.js` prove `code_card` and `run_card` are refused at proposal, approval, and pre-dispatch without a grant, with `read` or `tests` scope, on wrong `sessionId`/`linkHash`/`projectId`/`grant_id`, after `Revoke`, after grant expiry, after call end / leaving `in-call`, and when `grants` is `null`; while `plan_card`, `test_card`, and card edits remain unaffected.
- **O3:** Unit and UI tests in `web/test/actions.test.js`, `web/test/call.test.js`, `web/test/server.test.js`, and `web/test/app.test.js` prove `Revoke`, grant expiry, and call end immediately expire pending elevated proposals, show `"Needs elevation"` in `#actions-history`, `#actions-status`, and call speech, record secret-free 90-day audit rows (no pairing codes or raw links), and make zero `writer.apply` calls on refusal.
- **O4:** `node --test web/test/pod.test.js core/test/readme.test.js` and `bash deploy/k8s/bootstrap-secrets.test.sh` verify `RFACTORY_ELEVATED_BUILDS` forwarding/validation and clean public docs.
- **O5:** Post-merge lead deploy (switch off first, then enabled on a test project with owner OK) and single live Meet check with an observer confirming refusal without a grant / with `tests` scope, `"Needs elevation"` on page and in speech, `code_card`/`run_card` success with `branch-write` grant + portal approval, pending expiry and refusal on `Revoke` and call end, and unchanged `plan_card`/`test_card`/card edits.
