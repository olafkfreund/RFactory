---
status: approved
issue: 27
author: olafkfreund
---

# Intent: Read the current call's elevation grant over MCP

## Problem

The [approved MCP intent](2026-11-27-27-mcp-server.md#proposed-outcome) deferred grant status until #22 delivered elevated-call grants. Those grants now exist. An agent can see whether a permitted project's call is running, but it cannot tell whether that call currently holds elevation or when it expires.

## Proposed outcome

- **O1.** An authenticated read key can see the scope and expiry of an active elevation grant on its permitted current call project.
- **O2.** Expired, revoked, absent and cross-project grants disclose no grant information. A grant approved by another person in the permitted current project exposes only scope and expiry, and the tool never discloses pairing codes, grant IDs or approver identities.
- **O3.** The grant read is available through the existing enabled MCP service when calls are enabled. Browser approval remains the only way to grant or revoke elevation.

## Affected users and systems

Agents using RFactory's MCP listener and approvers who manage live call elevation in the browser. The change uses the MCP tools in `web/agent-tools.js`, their composition in `web/server.js`, and the agent tests.

## Constraints

- Resolve the current project from the server's call manager and require membership in both the deployment allowlist and the authenticated key's project list. Unbound and legacy calls have no permitted project for this read.
- Return only active scope and expiry. Pairing codes, grant IDs, actor identities, and another project's grant status must stay private.
- Reuse the existing MCP and calls switches and the #22 grant lifecycle. The tool must not grant, verify, revoke, extend or confer authority.

## Open questions

1. **How should an unavailable grant appear?** Recommend one empty status, including when the current call is in another project. The response then carries no signal about that project's grant.
2. **Does the approving person determine what the agent may read?** Recommend showing the permitted call's scope and expiry regardless of who approved it. #22 binds elevation to the call, and an MCP key identifies an agent. It has no browser user identity.
