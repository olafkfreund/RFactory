---
status: approved
issue: 27
intent: intent/2026-12-23-27-agent-meetings.md
---

# Spec: Let an MCP agent list a project's recent calls

## Design

**Opt-in.** An `agents` entry in the scope file may carry `meetings`, a boolean
(`core/src/scope.js:361-384`). Absent or `false` changes nothing. Any other
value, or any other unknown field, still fails as `invalid-agents`. A `true`
value is passed through to the agent identity. The secrets bootstrap
(`deploy/k8s/bootstrap-secrets.sh:99`) applies the same rule.

**One list.** The filter and field mapping now inline in the page route
(`web/server.js:132-137`) move to `listMeetings(meetings, projectId, liveState)`
in `web/meetings.js`. It returns `{ meetings: [{ id, state, started_at,
ended_at }], activeId }`. An active record without live call state is dropped,
as today. The page route adds `href` and `active_href` and answers as before.

**Tool.** `meetings { project }`, answering `{ meetings: [...] }`.

- `composeAgents` builds a reader only when the meeting store exists and
  `scope.meeting_workspaces` is configured, the same pattern as `readGrant`.
- The tool is listed, and callable, only when the reader exists and the key has
  `meetings: true`. Otherwise a call is `unknown` / `bad-request`.
- The project passes the existing check (key list and server allowlist), then
  must have an entry in `meeting_workspaces.members`, else `meeting-unavailable`.
- It never calls CFactory. The answer passes the field allowlist and the
  redactor, like every tool. Rate limit and audit line are unchanged.

## Alternatives rejected

- **Every project key may list (agy's view, no scope change).** A key issued for
  board reads would silently gain meeting times that the page limits to named
  members (Codex's point).
- **A per-key email checked against `members`.** Gives agents an identity of a
  person; more than a boolean for the same result.
- **Returning recap or outcomes.** Content; separate decision.
- **Tool hidden when no project of the key has a workspace.** Extra logic; the
  per-call refusal already protects the data.

## Risks

- An image older than this slice rejects a scope file with `meetings` and does
  not start. Remove the field before rolling back.
- Call ids and times reach the agent's model provider. That is why it is opt-in.
- Moving the list logic could change the page answer; `web/test/server.test.js`
  covers it.

## Verification

- O1: `web/test/agent-tools.test.js` and `web/test/agents.test.js` (real MCP client, real meeting store).
- O2: refusal tests in the same files, `core/test/scope.test.js` and `deploy/k8s/bootstrap-secrets.test.sh`.
- O3: `web/test/server.test.js`, `web/test/app.test.js`, `core/test/rfactory-meetings.test.js` pass, with one added assertion for `active_href`.
- O4: live check after release, lead and owner.
