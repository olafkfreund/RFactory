---
status: draft
issue: 58
intent: intent/2026-12-12-58-agreed-items.md
---

# Spec: Propose a backlog card from an approved standup action item

## Design

Add a default-off opt-in for CFactory project deployments with notes and writes enabled. On an approved set that is still available in the 24-hour Notes panel, expose a per-item **Propose backlog card** control to approvers. Use the existing project-scoped, same-origin note proposal route with one fixed operation. The server resolves the set and note IDs under that project and checks meeting access where required. It takes the title from the frozen action item's stored text, accepts only a valid nonblank title of at most 200 UTF-16 code units, and runs the normal card validator. The action uses the deployment's default card repository, which must belong to both the frozen call binding and the freshly resolved writable project. A historical recap by itself supplies no proposal source. [Notes manager](../web/notes.js) · [Card action validator](../core/src/actions/allowlist.js)

Freeze and hash the exact card arguments, computed effects, project and repository identity, and originating set, note and page approval hash. The existing Actions panel shows the destination, arguments and effects, including the normal CFactory GitHub issue sync. The note approval, proposal request and card approval are separate requests. Keep proposed cards in backlog so approval starts no Factory stage work. The in-memory proposal expires after ten minutes or with the source notes, whichever comes first, independent of call transitions. At most five post-call proposals can be pending deployment-wide, with the existing in-call cap applied independently. Do not send the proposal or its result to call speech or replay. [Actions manager](../web/actions.js)

Continue a proposal only while the switch, approved source, project membership and approver access permit it. Check again after asynchronous work and before dispatch, including a fresh project binding, matching repository ID and displayed path, and the same approved source hash. Reuse the normal action ID, hash check, approval and rejection, single execution claim, CFactory writer, audit and restart recovery. Restart or ambiguous dispatch never triggers a write retry. A definitive no-write refusal, expiry or rejection releases the note to be proposed again. Suppress another create for the same note while a create is in flight or when a prior create from it succeeded or has an unresolved outcome, including existing in-call proposals. Keep later action state on the page and in the action record. The approved Markdown and recap remain byte-for-byte as approved.

## Alternatives rejected

- Automatically staging every approved action item would create proposals that no approver chose and could duplicate a card proposed during the call.
- Extending the lifetime of ordinary call proposals would change #10's call-bound approval and expiry rules.
- Closing or moving a card after the call requires its own fresh card and completion-evidence policy. Keep the existing in-call path for those actions.
- Reusing publication confirmation would couple card creation to a GitHub or Confluence destination.

## Risks

A project may lose its repository or the approver may lose access while an action is pending. Bind the destination at proposal and resolve it again at dispatch. Refuse approval if the source was removed, expired or drifted. Apply the source meeting's access rule to action lists, decisions and historical rows.

A lost response or audit failure after dispatch may leave a card on the board. Keep the existing uncertain/recovery behavior and suppress repeat proposals for that note. The CFactory writer can sync the approved title to GitHub under its existing policy. Show that effect in the usual action preview.

## Verification

- O1: Through the real notes route, approve a fixture and propose from it. Check the fixed backlog arguments, project, repository, source hash and normal Actions preview. Assert zero writer calls before the separate action approval.
- O2: Exercise the real decision route with a fake writer and clock. Cover duplicate submission and approval, foreign scope, member-only access, meeting access removal, stale hash, repository drift, expired or discarded notes, a new call, rejection, audit failure and uncertain results.
- O3: Exercise disabled and inconsistent switch settings, existing in-call proposals and frozen download bytes after a post-call action. Run the existing Jira follow-up and GitHub publication regressions.
