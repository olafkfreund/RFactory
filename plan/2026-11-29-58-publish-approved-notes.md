---
status: approved
issue: 58
spec: spec/2026-11-29-58-publish-approved-notes.md
coders:
  2: codex # Validate the provider boundary and confirmed results.
  3: codex # Keep approval, dispatch and restart states consistent.
  4: codex # Wire the authenticated project-scoped routes.
  5: agy   # Add the confirmation UI using the existing notes panel.
reviewers:
  - agy    # Review the draft against the approved spec and dependency.
  - claude # Independently review the completed diff and write boundaries.
---

# Plan: Publish approved standup notes through a pull request

Keep page approval and download independent of repository publication. The publication action requires a signed-in approver, an unexpired approved set, a repository explicitly selected from the call's recorded repository set and still allowed for the project, and the exact approved bytes. CFactory alone creates the one-file pull request on a branch from the repository's current default branch. Preserve the 24-hour note lifetime, the 90-day metadata-only action record and the existing pairing exception for one approved file.

## Steps

1. **Check the provider contract.** Before implementation, rebase the task branch onto current main. With the CFactory #601 implementation and its tests, confirm tenant-bound repository authorization and authoritative visibility, the write capability, a durable atomic repository/path claim, and read-only status by operation ID. A success must identify the repository, path, pull request URL and number and hash of the committed bytes. Verify conflict, definite no-write and uncertain outcomes, including an open PR or file for that day and a branch left by a partial operation. A provider replay of the same operation ID and hash returns its existing result or reports its in-progress state, and a changed payload for that ID is refused. Check that a public destination can be authorized by the project and revalidated by the provider at dispatch. Keep production publication unavailable while any part is unsupported. A contract fake may support route and UI tests after plan approval. A fake does not satisfy the integration gate.

2. **Provider boundary in `core/src/sinks/cfactory-write.js:49–75`.** Reuse the existing authenticated CFactory transport for publishing, and use the provider's read-only status capability for reconciliation. Send the server-issued ID, repository ID, derived path, exact content and content hash. CFactory owns branch naming and automation identity, associates partial GitHub work with the ID, and uses fixed PR and commit metadata without note text. Validate result types and the matching repository, path, PR URL/number and committed byte hash before reporting success. Compare links to the authoritative repository identity on its configured HTTPS host. Keep provider messages and tool payloads out of logs and UI errors. A missing capability fails closed. Test the sink with a fake provider and limits already used by the transport.

3. **Approval and recovery in `web/notes.js:11,199–236`, `core/src/notes.js:111` and `web/actions-record.js:15,47–85`.** Use the frozen redacted Markdown from existing page approval. Bind the confirmation to the set, project, approver, repository, visibility, path and server-computed content hash. Derive `standups/YYYY-MM-DD.md` from the set's recorded UTC start date. Use a server-issued single-use operation ID. Claim the operation before awaiting durable audit append and dispatch only after the approval record is persisted and eligibility is rechecked. Record result metadata, with no note bytes or credentials. Keep pending operations distinguishable from final results. After timeout, malformed success or restart, read status by ID and reconcile the record without sending content. After expiry continue status reconciliation only. Allow a new write only after a definite no-write result and fresh approval on an unexpired set. Preserve the 90-day record window and independent download/discard behavior. Test stale and duplicate confirmation, concurrent signers, expiry, predispatch audit failure, partial success and audit-write failure after dispatch.

4. **Project and route wiring in `web/call.js:742–746` and `web/server.js:220–250,419–446`.** Snapshot repository IDs from the existing call binding into the notes set. Use the existing same-origin action guard, authenticated approver role and project-scoped route path. Offer a preview of the frozen bytes and explicit destination to an eligible approver. Require the client to send the displayed hash and destination at confirmation. Resolve current project scope and intersect it with the frozen set before confirmation and again immediately before dispatch. Refuse stale authorization, expired sets, unknown visibility and changed visibility. Refuse public destinations unless the project already authorizes publication there. Keep preview and submit unavailable without the verified capability. Expose publication status or any returned link only to an authorized approver for its current project and repository. Test the pairing exception explicitly. The approved single-file publication works without an elevated-call grant, while other protected write paths still need their existing grant or approval. Verify these boundaries with server tests spanning foreign project, role removal, stale repository binding, and mismatched results.

5. **UI in `web/public/app.js:435–452,532–579`.** Use the current notes panel and scoped request helpers. After page approval, render a separate action with an explicit repository picker. Show exact redacted Markdown, visibility, repository and complete path in the confirmation. Keep the existing download available. Distinguish pending, successful with a verified PR link, conflict, refusal and unconfirmed. A conflict reports the existing result only when it belongs to the selected repository and the viewer can still see it. An unconfirmed response offers status, with no blind retry. Use the existing notes and browser suites to confirm independent download, deliberate confirmation, destination changes and duplicate-click handling.

6. **Manager verification and release.** Rebase against current main, run the core and web suites with Chromium, refresh the graph, and review the complete diff against this plan. Open a PR linking the intent, spec and plan. Verify the contract against CFactory and the normal RFactory notes page in an isolated writable repository under separate owner approval. Confirm the one PR contains precisely the reviewed file and bytes, with the expected repository, base branch and audit metadata. Report the result before enabling the feature or closing the broader #58 issue.

## Implementation record

- Step 1 found no verified production contract for CFactory #601. Steps 2–5 use an injected fake provider at the sink boundary. The production entry point supplies no publication capability. Verifying and connecting the authenticated CFactory transport, exercising isolated publication and enabling the feature remain part of step 6.
- Step 3 keeps the publication state machine in `web/notes-publication.js`, called by the existing notes manager. The web container copies that module. Step 4 exercises the HTTP routes through the real manager and sink with a fake provider.
- Publication reconciliation at startup runs in the background with a bounded provider request. An approver can rediscover a pending operation by selecting the same repository from the approved set. After expiration, startup recovery and status by a known operation ID remain available.
- Codex implemented the manager and ledger, the manager session wired the sink and routes, and Antigravity implemented the notes panel and UI tests.

## Tests

Run `npm --prefix core test` and `npm --prefix web test` with the existing Chromium test setup. Include the targeted provider sink, notes manager, server and notes UI regressions. In the contract test, simulate concurrent same-path requests, same-ID replay and changed bytes under an existing ID, existing files and PRs, branch creation followed by lost reply, a completed PR followed by a server restart, and an expired note set. Confirm that RFactory sends only status requests after ambiguous dispatch. Inspect the audit store and errors for content or credentials. The isolated acceptance test also verifies that the page download continues to work.

## Rollback

Disable the publication capability and leave page approval and download available. Preserve read-only status reconciliation and the audit metadata for writes already requested. Existing branches and pull requests remain subject to normal repository review. Revert the application changes through the normal release approval once no pending operation requires the new reconciliation code.

## Deviations

- Steps 2–4 supply CFactory #601's final MCP contract through the existing authenticated client. Approval now binds the immutable GitHub repository ID along with the CFactory repository row ID, canonical URL, project and visibility. Normalize malformed surrogate pairs before freezing Markdown so the preview, download and CFactory request encode the same UTF-8 bytes.
- Step 6 adds the opt-in `RFACTORY_NOTES_PUBLICATION=on` and a dedicated `source.notes_publication_key_file` with mode `0600`. The key needs CFactory's `notes_read` and `notes_write` scopes. `drain` stops new confirmations and keeps status available with `notes_read`. The deployed configuration and isolated live acceptance are still pending.
- Success must echo the immutable GitHub ID when the approval recorded one. Older rows without that ID remain queryable through CFactory's own operation binding after RFactory rechecks the repository row, URL, visibility and approver. Drain mode offers read-only startup reconciliation and status by a known ID.
