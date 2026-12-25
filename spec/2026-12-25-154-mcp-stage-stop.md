---
status: approved
issue: 154
intent: intent/2026-12-25-154-mcp-stage-stop.md
---

# Spec: MCP agents may propose stopping a stage

## Design

`submitAgent` (`web/actions.js`) is the only agent entry point. It refuses `stop_stage` because it calls `hasAllowedFields` without the stop flag, and `submit` without `stageStop`. Pass `scope.stage_stop_enabled === true` to the first and `stageStop: true` to the second (`submit` already ANDs it with the switch).

Everything after that is the existing stop path, unchanged: call-project binding and repository check, `stopIdentity` (queued or dispatched run with the matching service and repository), `STOP_IN_PROGRESS`, the two-pending-agent-actions limit, the ten-minute lifetime tied to the live call (`agentLive`), approver-only approval (page or CLI) with the payload hash, re-read of the run at approval, the lifetime check at the send, and `confirmStop`. `origin.kind: 'mcp'` already makes the page show "Proposed by agent key <name>" plus run id, revision and status.

Elevation: not required, as for a spoken stop (`stop_stage` is not in `ELEVATED_ACTIONS`). The `propose_action` schema already takes any action string, so `web/agent-tools.js` does not change.

## Alternatives rejected

- A separate `agent_stage_stop_enabled` switch: a second switch to keep in step, when an operator already chooses both the stop switch and each key's `write` scope.
- A dedicated `propose_stop` tool: duplicates `propose_action`.
- Requiring a `branch-write` grant for agent stops: stricter than a spoken stop, and the brief is "exactly as for a spoken stop"; a person still approves.

## Risks

- An agent can queue a plausible stop that an approver clicks without reading. Mitigated by the key name and run identity on the row, approver-only approval, and at most two agent actions pending. A stopped stage can be started again.
- Deployments that already have both the switch and a write key gain the ability on upgrade. The cluster has `stage_stop_enabled: true` and no agent keys on 2026-12-25.

## Verification

- O1: `web/test/agents.test.js` real MCP endpoint test: proposal pending, key name and run identity, no write.
- O2: same test: agent bearer approve 401, non-approver 403, approver sends the five values once; a replaced run sends nothing; call end expires.
- O3: switch absent/false gives `bad-request`; read key has no `propose_action`; model path test unchanged.
