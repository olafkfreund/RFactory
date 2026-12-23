---
status: approved
issue: 58
author: olafkfreund
---

# Intent: Keep the owner and the source on a backlog card made from an approved action item

## Problem

An approver can turn an approved standup action item into a backlog card after the call (#126, live in production). The card gets the item's wording as its title and nothing else. The owner the team agreed on, and the fact that the card came from a standup on a given day, stay in the notes, which are deleted 24 hours after the call. Whoever picks the card up later cannot see who was meant to do it or where it came from.

The first #58 spec (section 11) deferred "a description on the new card" until #28 added the field. #129 added it on 2026-12-17.

## Proposed outcome

- **O1.** With the feature on, an eligible action item shows the exact description its card would get (the owner if one was noted, and the standup date) beside **Propose backlog card**, and the Actions preview shows the same text. Approving notes and proposing each send zero card writes.
- **O2.** The card carries exactly the text the approver saw. Changing the owner after the preview, even only its spacing, makes the earlier page approval unusable. One separate approval writes at most one card with that description. A refusal that sent nothing lets the approver propose the item again.
- **O3.** The feature is off by default. With it off, note approval, the approval hash, the proposed card, the download and publication are unchanged. With it on, the control is not offered for an item whose description the card validator would refuse.
- **O4.** After deployment, the lead confirms that the deployed CFactory accepts a description on a new card, turns the feature on, and sees one disposable card with the approved description.

## Affected users and systems

RFactory approvers in a writable CFactory project; the project Notes and Actions panels; the CFactory card writer and the 90-day action record; the deployment scope file.

## Constraints

- The server builds the text from the stored, redacted, page-approved note. No model call and no caller-supplied text.
- Both approvals stay separate and deliberate. Nothing is written by proposing.
- Earlier decisions stand: `create_card` gets no assignee (decision 6), and due dates stay in the note and the published file (decision 8).
- The owner's name goes to the CFactory card and to RFactory's 90-day action record. The page says so before the approver proposes.
- Agreed items are on in production. This change must not alter them until its own switch is turned on.
- No new credential, mount, route or tool.

## Open questions

1. **Put the due date on the card too?** agy suggested a `Due:` line; Codex advised against it because decision 8 keeps due dates off the card. Recommended answer: no. Decision 8 stands; a `Due:` line is a one-line follow-up if the owner revises it.
2. **A paired environment switch, or a scope flag alone?** Recommended answer: a scope flag alone (`agreed_card_details_enabled`, which requires `agreed_items_enabled`). The parent switch already carries the paired opt-in for the write; this flag only changes the content of that write. Codex and agy both recommended it.
3. **A description when the item has no owner?** Recommended answer: yes, the source line alone, so every agreed card says where it came from and the feature has one shape.
