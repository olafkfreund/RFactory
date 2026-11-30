---
status: approved
issue: 58
intent: intent/2026-11-29-58-publish-approved-notes.md
---

# Spec: Publish approved standup notes through a pull request

## Design

Keep the existing notes approval and Markdown download. For an approved set within its current lifetime, give a signed-in approver a separate repository publication action. Show the frozen redacted Markdown, selected repository, repository visibility, and full path together. The client submits the displayed hash and destination for explicit confirmation, and the server recomputes the hash from the approved bytes and verifies the destination. Refuse publication when the destination or its visibility cannot be established.

Carry the call's repository IDs into its notes set. At confirmation and immediately before dispatch, intersect those IDs with the current authoritative project binding, require the existing approver role and validate the set's expiry. Require an explicit repository selection. A visibility change invalidates the approval. For a public repository, require that the project already permits publication there and show the public visibility in the confirmation. Derive the path on the server from the set's recorded UTC date as `standups/YYYY-MM-DD.md`. Keep the existing project boundary, 24-hour retention and narrow exception to elevated-call pairing for this single approved file. [Existing notes manager](../web/notes.js) · [Approved parent intent](../intent/2026-11-27-58-standup-notes.md)

Send the approved bytes only through the CFactory write capability. The request supplies the server-issued publication ID, repository ID, fixed path, exact content and expected content hash. CFactory authenticates the tenant from the caller's credential, enforces write access to the repository and path, and creates one branch from the repository's current default branch, one file commit and an open pull request. CFactory owns the branch naming and automation identity. It must associate a branch left by a partial operation with the same publication ID. On success return the repository and path, pull request URL and number, and a hash of the committed bytes. RFactory verifies all of these before reporting success. The publication stays unavailable until CFactory implements and verifies the contract. [CFactory #601](https://github.com/olafkfreund/CFactory/issues/601)

Bind each request to a single-use, server-issued operation ID and a hash of the approved set, project, approver, repository, visibility, path and exact bytes. Record the approved request before dispatch, then record the outcome. CFactory must claim the repository and path atomically and return a distinguishable success, conflict, definite refusal or uncertain result. Another operation targeting an existing file or open pull request stops at the conflict. A replay of the same ID may return its existing result, and CFactory must support read-only status lookup by that ID. An uncertain response or a restart triggers only a status check. Start a new write only after a definite no-write result and a fresh approval on an unexpired set. After expiry, a status check can reconcile the audit record without submitting content. Keep operation metadata and hashes for the existing 90-day action-record window.

## Alternatives rejected

- Direct GitHub writes would add credentials and a second write boundary to RFactory.
- An automatic retry after a lost response can duplicate a partially completed external write.
- A default repository or automatic suffix would change the destination the approver saw.
- Publishing to the default branch bypasses the pull request review.

## Risks

Repository visibility can change before approval. Recheck current authorization and visibility at dispatch. The pull request can retain participant names or other approved note content in repository history, so the approval page must show the exact bytes and destination clearly.

A crash or timeout can occur after the provider made a change. Store the operation ID, repository, path, approver, content hash and result in the durable action record without retaining note content or credentials. Use fixed metadata for the pull request title, body and commit message so no note content leaks outside the approved file. Keep the existing download and expiry behavior independent of publication.

## Verification

- Cover stale approvals, expired sets, role changes, foreign projects, repository removal, visibility changes and mismatched provider results. An audit failure before dispatch produces no write.
- Exercise concurrent requests for the same path, an existing file, an existing pull request and a lost response after provider side effects. Confirm that a replay or reconciliation yields at most one pull request.
- Verify the page shows and sends the same redacted bytes, and check that the audit record and errors contain no note text or credentials.
- Once CFactory #601 is available, verify the contract in an isolated writable repository under a separately approved test. Confirm the pull request changes exactly the approved file and the normal Markdown download still works.
