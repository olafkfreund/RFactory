---
status: approved
issue: 27
author: olafkfreund
---

# Intent: Let an MCP agent propose an investigation

## Problem

Slice B of the [approved MCP intent](2026-11-27-27-mcp-server.md) says a key may propose "an action or an investigation". The action half is merged (#125, `propose_action`). The investigation half is missing: an agent can read an investigation's state and report through `approvals` and `record`, but only a voice in the call can ask for one (`web/call.js:640`, `web/investigations.js:295`).

An investigation request is free text that goes to an autonomous read-only runner (30 minutes, 2 M tokens, 200 turns). The page shows that text inside a server-written sentence (`core/src/actions/allowlist.js:110-113`), and labels the proposer as an unverified display name (`web/public/app.js:1249`). Neither is safe for text that an agent wrote.

## Proposed outcome

- **O1.** With agents, calls and investigations enabled, a write-scoped key can discover and call `propose_investigation`. A read-scoped key, and a deployment with calls or investigations off, neither lists nor runs it.
- **O2.** A proposal is bound to the live call's project and to one repository of that call's frozen binding. Both the deployment and the key must allow the project. The agent cannot pick another project, and a proposal cannot be carried into another call.
- **O3.** The proposal appears in the page's investigation queue and in the action record. Only a signed-in approver approves it on the page. The page shows the agent key as the proposer and the agent's request as literal text, apart from the server's terms. Nothing is sent to CFactory's writer before approval.
- **O4.** A request with invisible or control characters, or one that redaction would change, is refused before anything is read or recorded. Each MCP attempt has a metadata-only audit line.
- **O5.** A spoken request in the call is never blocked by an agent's pending proposal, and agents together get at most two investigation proposals per call.

## Affected users and systems

- MCP clients holding a write key (none is provisioned in production today).
- People approving investigations on the RFactory page.
- `web/investigations.js`, `web/agent-tools.js`, `web/call.js`, `web/public/app.js`, `core/src/actions/allowlist.js`, and the 90-day action record.

## Constraints

- An agent proposes only. Approve, reject and stop stay on the page routes for signed-in people.
- No new switch, scope, route or dependency. The tool exists only where `RFACTORY_AGENTS`, calls and investigations are already on and the key's scope is `write`.
- A proposal stays inside a running call (decision 6 of the 2026-11-27 intent). No call history, no transcripts, no log share started by an agent.
- Spoken investigations keep today's behaviour, except that a valid spoken request replaces a pending agent proposal.
- Deploys, key provisioning and live checks are the lead's and the owner's.

## Open questions

1. Should an agent be able to ask for the log share (`show_log`)? Recommendation: no. It starts a screen share in the meeting; that stays a spoken request.
2. How does an agent name the repository when the call's project has several? Recommendation: a `repository` argument matched exactly against the binding's paths (full path or last segment, exactly one match). No free-text matching.
3. Should the per-call limit of two agent proposals stay? Codex advised cutting it; agy advised keeping it. Recommendation: keep it. It is one counter, and it bounds record lines and approver interruptions when an agent retries after a rejection.
4. Should the writer refuse to send when the call ends while it is still connecting, as #125 added for card actions? Recommendation: not in this slice. Investigations already stop on call end for every proposer (`web/investigations.js:460-466`), and the change would alter spoken investigations too. Open a follow-up issue if the owner wants it for all investigations.
