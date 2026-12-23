---
status: approved
issue: 22
intent: intent/2026-12-23-22-revoke-stops-builds.md
---

# Spec: Revoke stops the builds the grant started

## Design

### What the writer reports (`core/src/sinks/cfactory-write.js`)

Every `apply` result for a card write or stage action that reached
`client.callTool` carries `started`: `{ card_key, runs: [{ stage, run_id,
repository_id }] }`, or `null` when what was started is unknown. Results from
before the send carry no `started`.

- `dispatch_receipt` an array with every item valid (stage `plan`, `code` or `test`, no stage twice; UUID `run_id`; positive integer `revision` and `repository_id`; status `dispatched` or `queued`): those runs.
- `dispatch_receipt: null`: no runs.
- Key absent on an `error` reply other than `Internal error`: no runs (CFactory adds the key to a refusal only when something was reserved).
- Anything else (timeout, `isError`, unreadable reply, `Internal error` without a receipt, a success without the key, one invalid item): `null`.
- `card_key` is `result.card_key` or `result.card.card_key`, else the requested key. It must equal the requested key when there is one. Runs without a card key: `null`.

### What the action manager does (`web/actions.js`)

Active only when `scope.elevated_builds_enabled` and `scope.stage_stop_enabled`
are both true. It keeps, per `grant_id`, the attempts started by entries with
`requiresElevation`. A `granted` event opens the record, `expired` and `ended`
drop it, and `revoked` marks it and stops what it holds. An attempt reported
after the mark is stopped at once. Stops for one grant run one at a time, test
before code before plan, so a later stage is held before an earlier one ends.

For each attempt: read the card through the view the action used, and act on
the current run of that stage.

| Read | Action |
|---|---|
| read fails, card outside the repository, no run for the stage, unexpected shape or repository (checked first) | report "check the board" |
| another `run_id`, or the same one `done`, `failed`, `stopped` or `stopping` | nothing to do, silent |
| same `run_id`, `queued` or `dispatched` | record `executing`, send `stop_stage` with the revision just read |

A `revision_mismatch` reply gets one fresh read and one retry, and the row is closed whatever that read finds. The outcome goes
through `stopResult`; anything that is not `stopped` or `stop accepted` says the
work may still be running and to check the board. `stop accepted` reuses
`confirmStop`. Each stop is its own `stop_stage` row in the action record and
page history, with the `grant_id`, proposed by `Revoke`; the grant record already
names the approver. If the `executing` row cannot be written the stop is still
sent. Speech and events keep the generation of the call that started the work,
so a later call hears nothing. Stops need no grant and use no work limit.

## Alternatives rejected

- Diff `stage_runs` before and after a write: cannot tell this grant's attempt from another caller's.
- Stop with the receipt's `revision`: it rises when a queued attempt is dispatched.
- One approval per stop: Revoke is already an approver's click on the signed-in page, and waiting leaves the build running.
- A new switch: both existing switches already have to be on, and turning either off turns this off.
- A separate record kind for these stops: an interrupted stop should recover as `uncertain` like any other.

## Risks

- Attempts are kept in memory. After a restart the grant is gone and nothing is stopped.
- A call racing another for the same attempt can start an upstream task no record points at (CFactory#669). RFactory cannot stop it.
- PFactory cannot interrupt a running plan; the stop only holds later stages, and the message says so.
- A stage CFactory dispatches later that was not in any receipt is not tracked. Stopping the earlier stage holds it.
- After the grant ends (expiry, 60 minutes at most, or call end) there is no Revoke, so no automatic stop.

## Verification

- O1: action-manager tests with a fake writer and fake card reads: exact stop arguments with the newer revision, order, record rows, spoken results, `create_card` key from the reply; writer tests for each receipt rule.
- O2: deferred-writer test that revokes between send and reply; unknown-reply, read-failure and failed-stop tests.
- O3: replaced and finished runs, expiry, call end, either switch off, a non-elevated action, another grant.
