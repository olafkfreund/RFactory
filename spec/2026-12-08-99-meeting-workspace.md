---
status: approved
issue: 99
intent: intent/2026-12-08-99-meeting-workspace.md
---

# Spec: Give every Factory meeting a project workspace

## Design

### Meeting link and live page

- Reuse the call manager's server-generated session UUID in `web/call.js`. Bind it to the canonical project ID when the project-bound call starts. The workspace lives at `/meetings/<id>`. Starting another call with the same Meet URL creates a new workspace. The call generation still identifies the active process and protects it from stale requests.
- Enable the workspace per project through an explicit member allowlist keyed by project ID. Reuse the signed-in user and global role checks in `web/server.js`, and require both project admission and a match on that project's workspace allowlist. An RFactory approver also needs that project's access to approve or delete a recap. No entry means the project has no workspace enabled. Check access on page, data, event, and mutation requests. An authenticated caller gets the same unavailable response for an unknown, expired, deleted, or inaccessible meeting. A link conveys only the UUID.
- Add the link to the existing Meet join notice for enabled projects. Use a configured RFactory origin and the server-generated UUID. With captions, send it at the same point as the existing notice. Show the link on the project call page as well, including when Meet chat delivery fails. Keep available join, hearing, and stop states visible on open and reload. Reuse the existing style and status vocabulary.
- Read only the meeting's own state and allowlisted outcome events. Events for a later call do not surface on a previous URL, even within the same project. Pending approvals stay in the existing RFactory panels. Outcome links point to the existing authorised views when an exact meeting and project association is available. Use the call's actual approval transitions to display pending, approved, completed, or failed status. Project and date coincidence is insufficient to associate work with a meeting.

### Typed questions

- Add a question form to the meeting workspace. Access requires a signed-in project member, a same-origin mutation request, and a matching, active, in-call meeting. A request to an ended or superseded meeting produces a clear stale-meeting message. Accept a bounded text question using the existing input size and queue controls. Allow one outstanding typed question per requester and share the call's existing answer budget and request deadline.
- Use the current project's approved provider and read-only answer context. Reuse the lookup limits and redaction in `web/call.js`. Typed input enters the read-only answer path directly and cannot reach the wake-word command dispatcher, approval, share, investigation, desktop, connector write, or agent execution paths. The active call's provider choice controls the answer. A typed request carries no provider or repository override.
- Show the question, progress, reply and allowed sources to the requester in the authenticated workspace. Keep these in bounded memory until the call ends and support reload while the call is active. Keep them out of spoken output, Meet chat, the project-wide call stream, the shared spoken follow-up context, and the durable recap. A stop, timeout, or superseding call invalidates any late result.

### Approved recap and retention

- Keep draft notes and the existing approve-by-hash review in `web/notes.js`. On approval, save the reviewed, redacted snapshot and only the IDs and statuses of relevant work in the meeting record. The workspace displays an approval only after both the audit entry and durable snapshot have been committed. Use the existing record's approval hash to support idempotent recovery. If persistence fails, show that the recap was not saved and support a safe retry. The workspace must be able to distinguish “awaiting approval” from “saved” and “ended without a saved recap.”
- Keep one bounded meeting record per UUID on the existing persistent RFactory data volume. Persist the meeting ID, project ID, timestamps, terminal state and approved recap. Write atomically so an interrupted update leaves a complete record. On startup a record left active by the previous process appears as interrupted. Its link cannot submit a question. Raw audio, verbatim captions, typed exchanges, unapproved notes, raw meeting links and tool payloads remain outside the store.
- Propose **30 days after the meeting ends** for workspace retention, including the saved recap. Check the deadline on reads and prune expired files. Project-authorised approvers can delete a recap early from the workspace. A deleted or expired link returns the same unavailable response. Keep the audit metadata under its existing retention policy and show that an independently published notes copy follows its destination's retention.
- Provide a small recent-meetings list on the project page so authorised members can find their links again. Use the same access checks and retention window. Claude Code, Codex, and agy can later attach work by meeting ID through [#51](https://github.com/olafkfreund/RFactory/issues/51).

## Alternatives considered

- The project call URL works for the current call but can silently point at a later meeting. A separate meeting URL gives links a stable meaning.
- Publishing a GitHub file through [#58](https://github.com/olafkfreund/RFactory/issues/58) is useful for teams that opt in. A workspace recap needs to survive a restart even on projects without an external publication target.
- A stored transcript would help search and recall, but changes what participants agree to share. Approved decisions and actions cover this slice's durable use case.

## Risks

- **Cross-project exposure.** A chat link can reach guests. Verify the access check on every route and stream before returning meeting content. Links to existing work must preserve the target's access checks.
- **Approval and storage can fail independently.** Exercise a failure between the audited approval and durable save. A retry must recover the same approved content without a duplicate approval or a false saved state.
- **Meeting answers can cross channels.** Exercise typed requests containing words that normally trigger spoken actions. They must remain read-only, and their content must stay visible only to the requester.
- **Stale state and budget contention.** Exercise reload, stop, start of a second call, and late provider output. The speaker and requester share the call's budget and queue bounds.

## Verification

- Unit and HTTP tests cover independent project memberships, approver access, unknown and expired IDs, same-origin writes, stale generation, bounded input, no command dispatch, and typed reply isolation.
- Restart a fixture server with the same data directory. Confirm an approved recap survives, a former active call is interrupted, expiry and deletion remove the recap from the workspace, and draft content never reaches the durable store. Cover failed persistence, retry, and duplicate submission.
- In a disposable microVM, open the meeting URL from a test notice, reload during the call, submit a read-only typed question alongside a spoken question, end the meeting, approve the recap using a test approver, and recover it at the same URL after a restart. Check that a second project cannot open it. A hosted Meet check follows separately when admission is available.
