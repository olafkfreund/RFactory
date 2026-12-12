---
status: draft
issue: 27
spec: spec/2026-12-12-27-grant-status.md
coders:
  1: codex  # Independent change with an isolated red-to-green check for the grant disclosure boundary.
tiers:
  1: "heavy — authorization and sensitive grant metadata, with red lifecycle and disclosure tests"
reviewers:
  - codex  # Check project authorization and the live grant lifecycle.
  - agy  # Check MCP discovery, argument refusal, and response field filtering.
files:
  - web/agent-tools.js
  - web/server.js
  - web/test/agent-tools.test.js
  - web/test/agents.test.js
  - plan/2026-12-12-27-grant-status.md
  - graphify-out/** # Generated index refresh required by the repository after code changes.
dependencies: []
---

# Plan: Read the current call's elevation grant over MCP

Add one argument-free `grant_status` tool using the authenticated MCP caller and the current call's project. A read key may see only that call grant's scope and Unix-millisecond expiry when the current project is on both allowlists. Use the existing call manager to resolve live state. Keep pairing and browser approvals on their existing paths.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A read key can see active scope and expiry for its permitted current call project | MCP discovery and exact response with an allowed key and no CFactory read | pre-merge |
| O2 Unavailable grants disclose no information and successful reads expose only scope and expiry | Red-to-green expiry, revocation, cross-project and other-user cases plus a record exclusion check | pre-merge |
| O3 The grant read uses existing enablement and browser approval remains the only grant control | MCP discovery and direct invocation checks, empty schema and forwarded email regression | pre-merge |

## Steps

1. **Implement and verify the grant status read** in `web/agent-tools.js:16-27,51-94,131-136`, `web/server.js:747-757,865-877`, `web/test/agent-tools.test.js:11-68,106-135`, and `web/test/agents.test.js:19-49,60-69,104-127` → verify by `node --test web/test/agent-tools.test.js web/test/agents.test.js web/test/grants.test.js`.
   Deps: none.
   Traps: MCP bearer keys have no email. In `web/grants.js:148-154`, the email argument affects pairing capability only. The grant itself belongs to the live call, and its expiry is checked even before a delayed timer fires. The browser status payload and grant history contain internal fields. The MCP tool must use a separate field projection within the existing wrapper.
   - First write the red tests titled `grant status is empty when expired`, `grant status is empty when revoked`, `grant status hides cross-project calls`, and `grant status hides other-user grant details`. Run the targeted red command below before production edits. For expiry and revocation, exercise the real grant manager with a deterministic clock, a local schedule/record fixture, and a call shim that invokes its status API with the live binding. Read an active grant first, then advance to exactly `expires_at` without firing timers or revoke that grant, and read again.
   - The cross-project test exercises a current project allowed by deployment but excluded from the caller key, then one included in the key but excluded by deployment. Assert the same null result as idle, an audit project of `-`, and zero grant-reader calls in both denials. Cover starting, unbound and mismatched calls and pending pairing with the same null result. For the other-user case, assert the permitted current call still exposes exactly scope and expiry. Include a real synthetic grant ID and approver identity, and use synthetic pairing fields in a tool fixture to prove they are excluded. Exercise `record` with grant rows for the permitted project and assert their exclusion.
   - In `composeAgents`, pass an optional synchronous grant reader from `call.grantStatus()`, with no email. Keep the existing early exit when agents are off. The call manager is only composed when `RFACTORY_CALLS=1`. Include `grant_status` in both discovery and dispatch only when the reader is available. Reuse the existing empty-object schema and reject extra fields such as `project`, `grant_id` and `email`.
   - In the tool, require `!slot.starting`, a running call, and the bound `call.project.id` in both the key and deployment allowlists. Derive the audit project from the same checked ID. Resolve the grant immediately with the live call reader. Send exactly `{ grant: { scope, expires_at } }` for a matching active grant and `{ grant: null }` otherwise, through the existing field projection and redactor. Use the fixed `source-error` path for a reader failure. The reader delegates expiry, revocation and call teardown to the existing call/grant lifecycle.
   - Through the MCP client fixture, verify the added discovery entry and exact active response for the authorized key, even if the fake CFactory source throws on reads. Verify a spoofed approver email reaches no grant-reader argument and yields the same response, and verify calls-disabled discovery and direct invocation. Run the green command and record the red and green evidence.

## Post-merge

None.

## Tests

Run `node --test --test-name-pattern='grant status.*(expired|revoked|cross-project|other-user)' web/test/agent-tools.test.js` before production edits. Each of the four assertions should fail because the tool is missing. All four must pass after implementation.

| Command | Expected |
|---|---|
| `node --test web/test/agent-tools.test.js web/test/agents.test.js web/test/grants.test.js` | Grant status, MCP composition, grant lifecycle, and previous agent tests pass. |
| `node --test core/test/agent-endpoint.test.js` | Existing MCP authentication, protocol and rate-limit checks pass. |
| `graphify update .` | The lead refreshes the generated index after code changes. |

## Rollback

The lead can revert the slice and release the previous web image through the existing release process. No grant data migration is needed.

## Deviations

None yet.

## Evidence

Pending implementation.

## Review triage

Pending review.
