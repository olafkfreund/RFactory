---
status: approved
issue: 22
author: olafkfreund
parent: intent/2026-11-26-22-elevated-call-pairing.md
related: intent/2026-11-17-10-phase-3-actions-and-share.md, intent/2026-11-19-18-claude-terminals.md, intent/2026-11-26-51-in-call-agents.md, intent/2026-11-23-28-factory-review-control.md
---

# Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`

## Problem

Slice 1 of #22 (`intent/2026-11-26-22-elevated-call-pairing.md`, PR #82) delivered the meeting schedule registry, portal-verified one-time pairing, the in-memory call-bound grant (`read`, `tests`, `branch-write`), `Revoke`, the 90-day audit record, and the server-side `grants.check()` helper. By design, slice 1 unlocked and gated nothing: `grants.check()` has no caller yet.

Meanwhile, RFactory already dispatches build runs that write code on a branch and open a pull request in AIFactory through CFactory's existing MCP tools `cfactory_code_card` and `cfactory_run_card` (`core/src/actions/allowlist.js:4`, `core/src/sinks/cfactory-write.js:19`, `web/actions.js:195`). Today those two actions require only `#10`'s per-action approval on the web page, with no proof that the call is scheduled and portal-paired with an active `branch-write` grant.

CFactory has no separate `branch-write` tool (`CFactory` HEAD `162d3b4`, `apps/backend/cfactory/mcp.py`): `cfactory_code_card` ("send a card to AIFactory to be built") and `cfactory_run_card` already cover branch-and-PR code writes. Wiring `grants.check()` into those two existing build-starting actions behind a default-off switch is the smallest, lowest-risk, highest-value slice 2: it needs zero upstream CFactory or AIFactory changes, zero new managers, routes, UI panels, or guest-image releases, and proves `#22`'s end-to-end grant gate on real branch-writing work.

## Proposed outcome

- **O1.** A new dual switch (`scope.elevated_builds_enabled` and `RFACTORY_ELEVATED_BUILDS`) is off by default and requires `writes_enabled: true`; when it is off, `code_card`, `run_card`, and all other existing paths (`#10` actions, `#12` shares, `#18` investigations, `#51` lookups, `#58` notes, `#99` workspaces) behave unchanged (slice 1 decision 6 holds).
- **O2.** When the switch is on (amending slice 1 decision 6 for `code_card` and `run_card` only), proposal, approval, and dispatch in `web/actions.js` each call `grants.check({ sessionId, linkHash, projectId, scope: 'branch-write' })` and check the proposal's bound `grant_id`, failing closed without an active grant, with `read` or `tests` scope, on mismatched session/link/project, after `Revoke`, after grant expiry, or after call end; `plan_card`, `test_card`, and card edits (`create_card`, `update_card`, `move_card`, `reprioritise_card`) stay as they are.
- **O3.** `Revoke`, grant expiry, or call end immediately expires any pending `code_card` or `run_card` proposal; refused proposals and refused approvals show clear `"Needs elevation"` text on the existing actions page and in speech, write a 90-day audit row with no pairing codes or raw meeting links, and never dispatch to CFactory.
- **O4.** `deploy/pod.sh` and `deploy/k8s/bootstrap-secrets.sh` forward and validate `RFACTORY_ELEVATED_BUILDS` (`on` or `off`, absent defaults to `off`), and `README.md`, `docs/user-guide.md`, and `docs/operator-guide.md` document the switch and decision 6 amendment.
- **O5.** After `rfactory-web` is released with the switch off and the owner approves enabling `RFACTORY_ELEVATED_BUILDS=on` and `elevated_builds_enabled: true` on a test project, one live Meet check confirms `code_card`/`run_card` are refused before pairing and under `tests` scope, succeed under a `branch-write` grant plus portal approval, expire/refuse after `Revoke` and call end, and leave `plan_card`/`test_card`/card edits unchanged.

## Affected users and systems

- **People:** meeting participants requesting builds by voice; signed-in approvers pairing the call (`branch-write` scope), approving or rejecting pending proposals on the existing `#actions` panel, and pressing `Revoke`; signed-in members viewing `#actions` and `#history`.
- **`core/src/scope.js`:** new `elevated_builds_enabled` / `RFACTORY_ELEVATED_BUILDS` dual switch.
- **`web/actions.js`:** grant checks at proposal, approval, and pre-dispatch for `code_card` and `run_card`; subscription to `grants` to expire pending elevated proposals on `Revoke`, expiry, or call end; `"Needs elevation"` refusal detail in existing history/status/speech outputs.
- **`web/call.js` & `web/server.js`:** pass the active call's grant context (`sessionId`, `linkHash`, `projectId`, `isLive`) into `actions.startCall(...)` and wire `grants` into `createActionManager(...)`.
- **`deploy/pod.sh` & `deploy/k8s/bootstrap-secrets.sh`:** forward and check `RFACTORY_ELEVATED_BUILDS`.
- **Untouched in this slice:** `core/src/actions/allowlist.js`, `core/src/sinks/cfactory-write.js`, `web/public/index.html`, HTTP route table, `web/Containerfile`, `bot/`, `desktop/`, CFactory, and AIFactory.

## Constraints

- **All slice 1 constraints remain in force:** schedule-enforced pairing only; grants live in memory only (never restored on restart); `grants.check()` fails closed; pairing codes and raw meeting links never enter logs, records, errors, or SSE events.
- **A grant never replaces per-action approval:** `code_card` and `run_card` still require `#10`'s one-time, hash-bound, 10-minute-expiring approval by a signed-in approver on the page, checked alongside `grants.check()` at approval and again immediately before dispatch.
- **Minimal scope (lead decision):** reuse `web/actions.js` and the existing pending-proposal page; add no new manager, routes, UI panel, guest change, or upstream CFactory/AIFactory dependency.
- **Slice 1 decision 6 amendment is narrow:** when the switch is off, decision 6 is unchanged; when the switch is on, only `code_card` and `run_card` require an elevated `branch-write` grant. `plan_card`, `test_card`, `create_card`, `update_card`, `move_card`, `reprioritise_card`, `#12` shares, `#18` investigations, `#58` notes, and desktop handovers stay unchanged.
- **Never by voice or untrusted input:** speech, captions, and model output can never create a grant, approve a proposal, or bypass `grants.check()`.
- **Switch off by default:** turning the switch on in production and running the single live Meet check are lead-only steps requiring owner OK and an agent-bus notice.
- **Self-hosted only; no new runtime dependencies.**

## Open questions

1. **Card edits that indirectly start a code stage (`move_card` to `ready` / `create_card` with `status: 'ready'`):** `core/src/actions/effects.js:15-16` marks a card move/create to `ready` as `startsWork`, whereas `code_card` and `run_card` directly dispatch build work.
   - **Recommendation:** Follow the lead's decision strictly: gate `code_card` and `run_card` only, leaving `plan_card`, `test_card`, and all card edits (`create_card`, `update_card`, `move_card`, `reprioritise_card`) unchanged in slice 2.
2. **Already-dispatched CFactory builds when `Revoke` is pressed:** CFactory has no stop tool for ordinary card stages (`intent/2026-11-23-28-factory-review-control.md:43`).
   - **Recommendation:** On `Revoke`, grant expiry, or call end, immediately expire all pending `code_card`/`run_card` proposals, refuse any approval still in pre-dispatch revalidation before `writer.apply()`, and refuse all new proposals; document clearly that a build already accepted by CFactory is not cancelled by `Revoke`.
3. **Where `"Needs elevation"` appears on the existing page:** Adding a new UI panel is out of scope.
   - **Recommendation:** Record and emit a refused `action-updated` item (`state: 'refused'`, `detail: 'Needs elevation: active branch-write grant required.'`) into `#actions-history` (`web/public/app.js:405`) without adding to `#actions-pending`, speak the refusal in the call, and return the same `"Needs elevation"` text in HTTP responses from `POST /api/actions/:id/approve` so `#actions-status` (`web/public/app.js:442`) displays it directly.
