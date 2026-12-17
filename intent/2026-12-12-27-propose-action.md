---
status: approved
issue: 27
author: olafkfreund
---

# Intent: Let an MCP agent propose a card action

## Problem

An agent can read project work, pending actions, the action record, and the current call's grant status (#120). It cannot put a card change in front of the person who can approve it. This is the card-action part of slice B in the [approved MCP intent](2026-11-27-27-mcp-server.md).

## Proposed outcome

- **O1.** With agents, calls, and writes enabled, a write-scoped key can submit the same allowlisted card actions as the call. A read-scoped key keeps its existing tool access.
- **O2.** A proposal is bound to the current call's project and an eligible repository. The deployment and key must both allow the project. The agent cannot redirect a proposal or carry it into a different call.
- **O3.** The proposal appears in the existing page queue and action record. A signed-in approver must approve it on the page, and elevated actions follow the call's grant checks through dispatch.
- **O4.** Proposed text that triggers redaction is refused before recording or presentation. Each MCP attempt has a metadata-only audit line.

## Affected users and systems

MCP clients, administrators provisioning agent keys, people approving actions on the RFactory page, and the existing CFactory-backed call and action record.

## Constraints

- An agent may propose only. Approval, rejection, pairing, and revocation remain person-only controls.
- Use the current browser approval, action allowlist, call-bound expiry and limits, and #22's grant binding. Keep the existing feature switches and rollout defaults.
- This slice covers card actions during a call. Investigation proposals, call history, retained transcripts, and CLI proposal commands stay with their respective slices.

## Open questions

1. Which project should a key covering several projects use? Recommendation: use the live call's project after checking both allowlists. The tool accepts no project selector.
2. What if redaction would alter the proposal shown to the approver? Recommendation: refuse it, as the card-action validator already does.
