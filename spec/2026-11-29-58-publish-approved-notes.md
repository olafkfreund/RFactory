---
status: draft
issue: 58
intent: intent/2026-11-29-58-publish-approved-notes.md
---

# Spec: Publish approved standup notes through a pull request

## Design

Keep the existing notes approval and Markdown download. For an approved set within its current lifetime, give a signed-in approver a separate repository publication action. Show the frozen redacted Markdown, selected repository, repository visibility, and full path together. Require a deliberate confirmation of those exact bytes and destination. Refuse publication when the destination or its visibility cannot be established.

Carry the call's repository IDs into its notes set. At confirmation, intersect those IDs with the current authoritative binding for the set's project and verify the approver's current role. Require an explicit repository selection. Derive the path on the server from the notes set's recorded UTC date as `standups/YYYY-MM-DD.md`. Keep the existing project boundary, 24-hour retention and narrow exception to elevated-call pairing for this single approved file. [Existing notes manager](../web/notes.js) · [Approved parent intent](../intent/2026-11-27-58-standup-notes.md)

Send the approved bytes only through the CFactory write capability. Require CFactory to enforce tenant, repository and path authorization and create a branch, one file commit and an open pull request. Confirm the returned pull request belongs to the selected repository before displaying its link. The publication feature stays unavailable until the provider implements and verifies this contract. [CFactory #601](https://github.com/olafkfreund/CFactory/issues/601)

Bind each request to an operation ID and a hash of the set, project, repository, path and exact bytes. Record the approved request before dispatch, then record the outcome. CFactory must claim the repository and path atomically. A replay of the same operation returns its existing result or reconciles a partial write. Another operation targeting an existing file or open pull request stops at the conflict. An uncertain response stays unconfirmed until a provider status check resolves it. Keep only operation metadata and hashes for reconciliation.

## Alternatives rejected

- Direct GitHub writes would add credentials and a second write boundary to RFactory.
- An automatic retry after a lost response can duplicate a partially completed external write.
- A default repository or automatic suffix would change the destination the approver saw.
- Publishing to the default branch bypasses the pull request review.

## Risks

Repository visibility can change before approval. Recheck current authorization and visibility at dispatch. The pull request can retain participant names or other approved note content in repository history, so the approval page must show the exact bytes and destination clearly.

A crash or timeout can occur after the provider made a change. Retain the operation ID, repository, path, approver, content hash and result without retaining note content or credentials. Keep the existing download and expiry behavior independent of publication.

## Verification

- Cover stale approvals, expired sets, role changes, foreign projects, repository removal, visibility changes and mismatched provider results. An audit failure before dispatch produces no write.
- Exercise concurrent requests for the same path, an existing file, an existing pull request and a lost response after provider side effects. Confirm that a replay or reconciliation yields at most one pull request.
- Verify the page shows and sends the same redacted bytes, and check that the audit record and errors contain no note text or credentials.
- Once CFactory #601 is available, verify the contract in an isolated writable repository under a separately approved test. Confirm the pull request changes exactly the approved file and the normal Markdown download still works.
