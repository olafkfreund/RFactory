---
status: approved
issue: 58
author: olafkfreund
---

# Intent: Propose a backlog card from an approved standup action item

## Problem

RFactory records standup notes, lets an approver review and download them after the call, and has shipped the GitHub pull request publication path. The first #58 slice also lets an approver propose card changes during the call. If an action item is still outstanding when the call ends, the notes page cannot turn it into a card proposal once the final wording has been approved. [First slice](../plan/2026-11-27-58-standup-notes.md) · [GitHub publication](../plan/2026-11-29-58-publish-approved-notes.md)

## Proposed outcome

- **O1.** On an eligible project's approved notes page, an approver can select one action item and see the proposed backlog card title and repository in the existing Actions panel. Approving notes and creating a proposal each send zero card writes.
- **O2.** A separate approval of the displayed card proposal creates at most one card through the normal Actions panel, with the result recorded under the same project. Rejection, expiry, lost authorization and a duplicate confirmation send zero additional writes.
- **O3.** The post-call control is off by default. Existing in-call proposals, note approval, download and publication keep their current behavior.

## Affected users and systems

RFactory approvers in a writable CFactory project, the project Notes and Actions panels, and the existing CFactory card writer and action record.

## Constraints

Use the approved note and its call's project. Apply the current approver and project rules and retain the existing note lifetime. Keep both approvals deliberate. The proposed card is a backlog item in the deployment's configured card repository. Follow the existing CFactory write path and audit retention. The issue stays open for any later #58 slices.

## Open questions

- The original intent reserved post-call proposals for a new decision after the #57 live test. The available #57 issue thread records the readiness tooling and contains no result on proposal timing. Recommended answer for this slice is to approve the narrow exception on its own merits and verify it with an ended-call fixture. Do not count the readiness release as live evidence.
- Card creation or closing first? Recommended answer is creation only. It covers an outstanding action item without adding a second stored-card evidence check after the call. Existing in-call close stays available under its current rules.
