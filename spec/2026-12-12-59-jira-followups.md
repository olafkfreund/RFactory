---
status: approved
issue: 59
intent: intent/2026-12-12-59-jira-followups.md
---

# Spec: Approved Jira follow-ups from call notes

## Design

**Enablement and identity.** Extend the Factory project's existing `jira_read` binding with an optional sibling `jira_write`. Choose one project key from that read binding, inherit its cloud ID, and configure one issue type ID, one transition ID and expected Done status ID. Require validated numeric IDs. Keep the existing pair `writes_enabled: true` and `RFACTORY_WRITES=on`, the notes gate and explicit project opt-in. With the global gate off, a dormant binding grants no capabilities and reads no write files. Standalone Jira stays read-only. Ship no enabled manifest.

The only `jira_write` fields are `project`, `issue_type_id`, `transition_id`, `destination_status_id` and `token_file`. Give one dedicated Jira write account Browse, Create and Transition permissions in the configured project only. Its absolute mode-0600 regular file contains one Basic credential pair (`write-account-email:api-token`), so the writer has its own login without an extra config field. Use the read client's Basic authentication scheme. Reject read or CFactory credential reuse, including file aliases and copied token values, and reject inline/environment secrets. Register the token, credential pair and Base64 form for redaction before use. RFactory authenticates and authorises the human approver.

**Proposal.** Extend the current notes propose route in web/server.js and web/notes.js. On an active writable note set the page can request one of two server-defined operations by set ID, note ID and operation alone. For create, take the action item's reviewed text as the summary (1–200 characters, refuse overflow or redaction changes). For a transition, require a note explicitly marking exactly one full in-project key done. Use the read binding to fetch the current issue by key directly, verify the returned key and project, and capture issue ID, status and updated time. Resolve the configured transition and destination for display from trusted configuration or Jira data. Treat ambiguous or unavailable facts as a refusal. Do not widen the model proposal allowlist.

Freeze and hash the operation, summary/type or issue ID/key/current and destination status/transition ID, cloud and project, originating note/set, Factory project, call generation and expiry. Bind the fixed attribution format and its placement to the proposal. For each signed-in approver, preview the resulting attribution line using their trusted display name. Refuse approval if that preview is stale. Render the values as text in the existing action panel. Use the existing proposal ID, pending limit, duplicate-note guard, reject/expire paths and hash-only page approval. For Jira use zero Factory stages and Jira-specific effects. Update note/export results with the returned issue key.

**Approval and execution.** Use the server-authenticated approver on the existing project-scoped action decision route. Claim the pending entry once, append approved and executing before dispatch, rebind the live Factory project and compare the full destination with the reviewed proposal. Record the authenticated approver’s email locally. Derive the Jira attribution exclusively from the authenticated approver’s display name. Refuse a missing, multiline or email-bearing name, any email address in the proposed summary, or a client-supplied attribution override. For create, check Browse Projects and Create Issues using project-scoped GET /mypermissions. For transition, directly read the captured issue ID again, compare ID, key, project, status and updated time, then check the approved transition is currently available to the dedicated write account and goes to the exact destination. Check liveness after asynchronous preflight and immediately before sending. Refuse missing authority, moved/stale issues, workflow drift and invalid credentials. Use the dedicated account for the preflight and POST so Jira enforces the same project restriction at dispatch. [Jira permissions](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-permissions/)

Use the pinned HTTPS api.atlassian.com/ex/jira/{cloudId}/rest/api/3 root, bounded replies/deadline and redirect refusal from slice 1. Allow only POST /issue with project, issue type, summary and description, or POST /issue/{id}/transitions with transition ID and a comment in the same request. In the description or comment send one Atlassian Document Format paragraph containing exactly `Approved in RFactory by <approver display name>`. Never send an email address in issue content. Accept 201 with a validated in-project key/ID or 204 respectively. Record safe result fields and stable failures. A timeout, malformed success, server failure after dispatch or crash with an executing record is uncertain and requires manual reconciliation. Never automatically retry a POST. Use the existing action JSONL, recovery and project filters, including historical card rows. [Jira issue operations](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/)

## Alternatives rejected

Per-approver OAuth 2.0 (3LO) tokens and an approver-to-Atlassian-account mapping would require each person’s consent. Without refresh, the roughly hour-long access token can expire between standups. A parallel Jira approval endpoint would duplicate the claim and journal.

## Risks

A move between the direct issue read and POST is possible. Limit the dedicated write account’s Jira rights to the single write project so Jira itself refuses a move into RFX at dispatch. Extra required fields or a workflow that disallows the transition comment can cause refusal. Confirm the combined transition and comment works with the specified permissions in RFT. If it fails, report the blocker and keep writes off. Never infer fields or send a partial alternative. Expiry requires the lead to replace the mount and reload. Keep credentials, headers, raw upstream bodies and foreign issue fields out of the record, page, model, speech and logs.

## Verification

- O1: From real note routes with fake Jira, inspect exact create/transition previews, then reject an ambiguous note, an ended call and an attempted target override. Proposing sends zero mutation requests.
- O2: Exercise both POST shapes and permission preflights. Missing or unsafe display name, email-bearing summary, member-only role, stale hash, revoked rights, unavailable transition, changed binding and moved key each yield zero POSTs.
- O3: With defaults, observe zero writer credential reads, controls and write requests. Rerun standalone standup, project lookup and CFactory card tests.
- O4: Assert ordered durable rows, safe issue key, local approver email and exact email-free attribution in both Jira bodies, record failure before dispatch, double approval, secret redaction and interrupted execution recovered as uncertain with no replay.
- O5: Lead uses the RFT-only write account to create and transition a disposable issue, verifies Jira history against the record, and demonstrates an out-of-binding and moved-target refusal using RFX.
