---
status: draft
issue: 27
intent: intent/2026-12-12-27-grant-status.md
---

# Spec: Read the current call's elevation grant over MCP

## Design

Expose `grant_status` as an argument-free read tool on the existing agent listener. Use the existing agent enablement and the call status reader's availability. With calls disabled, omit the tool from discovery and reject direct invocation like an unknown tool. With the call subsystem enabled, discovery stays stable as calls start and stop.

In [agent-tools.js](../web/agent-tools.js#L51), validate an empty argument object with the existing input checks. On each invocation, require a non-starting, running call with a bound project ID present in both `agent.projects` and `reads.allowed`. Derive the ID from `call.project`. Complete the project checks before calling the grant reader, in the same synchronous turn. Use the existing audit wrapper with the checked project ID only after authorization. Leave its project marker as `-` when there is no permitted current project.

Wire the call manager's synchronous `grantStatus()` through [composeAgents](../web/server.js#L747). Call it without an email, so the tool never maps a key name or request header to a person. The [call manager](../web/call.js#L176) requires the call to be live and supplies the server's session, link hash and project context. The [grant manager](../web/grants.js#L148) checks that binding and expires overdue grants, even if the expiry timer has yet to fire. Routine expiry housekeeping stays with this existing read path.

Return exactly `{ "grant": { "scope": "tests", "expires_at": 1797076800000 } }` for an active matching grant, with the actual scope and existing Unix-millisecond expiration. Otherwise return `{ "grant": null }`, including for no call, a starting or unbound call, an unauthorized project, a pending code, an ended or mismatched call, an expired grant or a revoked grant. Explicitly select `scope` and `expires_at` and pass the result through the existing output projection and model redactor. Keep grant IDs, codes, identities, schedule and pairing fields out of the response and audit log. Use the existing fixed error response if the reader throws. The `record` kind allowlist continues to exclude grant rows.

## Alternatives rejected

- Accept a project, grant ID or user argument. The server already has the authoritative call binding. Selectors would expand the read surface and permit probing identities or projects.
- Return the browser grant status object. It includes grant IDs, approving identities and pairing metadata that the agent does not need.
- Read the record or cache a grant snapshot. The in-memory grant manager is authoritative for expiry, revocation and session replacement.

## Risks

- A project check against only one allowlist could disclose live elevation to the wrong key. Check both before the reader and test each denial independently.
- A cached result could survive expiry, revocation or the last call. Read live state on every invocation and test lifecycle transitions with a controlled clock and the actual grant manager.
- An agent's forwarded email or an expanded grant payload could expose another person's identity or grant ID. Pass no email and assert exact output shapes through the MCP listener.

## Verification

- O1: Discover and call the tool over MCP using a key allowed for the current project. Assert the exact scope and numeric expiry and that no CFactory read is needed.
- O2: Add red tests for expiry at the boundary before timers run, revocation after an active read, cross-project reads denied by either allowlist, and another user's approval with identifying fields and a code present in test fixtures. Verify the fixed null result, both pre-read access checks, exact field filtering, and that grant rows stay out of the record tool.
- O3: Verify discovery and direct-call behavior with calls disabled, and that the listener stays off without agents. Verify extra arguments are rejected and an approver email header grants no authority or identity to the agent.
