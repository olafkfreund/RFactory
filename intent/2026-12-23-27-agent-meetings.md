---
status: approved
issue: 27
author: olafkfreund
---

# Intent: Let an MCP agent list a project's recent calls

## Problem

Issue #27 asks that agents can "list calls". The MCP server shows only whether a
call is running now (`status`). The first slice could not do more because no
call history was kept (`intent/2026-11-27-27-mcp-server.md`, decisions 3 and 5).
Since then the server keeps a meeting workspace per call. The page lists them
(`GET /api/meetings`, `web/server.js:129-137`) and so does the CLI
(`plan/2026-12-23-26-cli-meetings.md`). Agents cannot.

## Proposed outcome

- **O1.** An agent key that an admin opted in can list the recent calls of a project it is scoped to (at most 20, newest first, the running one included), each with only its id, state, start time and end time.
- **O2.** No other key sees the tool or any call data, and an opted-in key gets nothing for another project or for a project without a meeting workspace.
- **O3.** The page's and the CLI's meeting list answers as before.
- **O4.** In production an opted-in read key lists the calls that the page shows for that project.

## Affected users and systems

- Agents holding an RFactory key, and the admin who edits the scope file.
- `web/` (MCP tools, meeting list), `core/src/scope.js` and `deploy/k8s/bootstrap-secrets.sh` (agent entry), `README.md`.

## Constraints

- Read only. No new write, approval or proposal path.
- No recap, outcomes, questions, captions or transcript. Retention is unchanged.
- Off until an admin opts a key in. Page access also needs per-project meeting
  membership, which a key (no email) cannot have, so a project key alone is not
  enough.
- No new way into the cluster.

## Open questions

Each has a recommended answer, taken in the spec; none blocks.

1. May every existing project key read this? Recommendation: no, opt in per key (`"meetings": true`).
2. Should agents read an approved recap? Recommendation: not in this slice. It is meeting content, limited to named members; it needs its own intent.
3. Does this reopen "no call history" (#27 decision 5, #26 decision 10)? Recommendation: no. Both refused history while nothing was kept; this reads records that already exist and keeps nothing new.
