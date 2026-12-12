---
status: approved
issue: 28
author: olafkfreund
---

# Intent: Approve durable card descriptions from the call

## Problem

The owner wants to add and change Factory work items by talking to the bot. A spoken request can already propose a card create or update, but those actions accept no description. Details such as when a bug occurs cannot be reviewed and saved as the card's description. [Issue #28](https://github.com/olafkfreund/RFactory/issues/28)

The [parent intent](2026-11-23-28-factory-review-control.md) called for descriptions and exact-run stop. The [November 27 slice-2 draft](https://github.com/olafkfreund/RFactory/blob/docs/2026-11-27-28-factory-control/intent/2026-11-27-28-factory-control.md) bundled them and called for shipping together. The split decision for this draft is to ship descriptions independently. CFactory #585 is closed and supplies description writes and issue sync. Exact-run stop and resume remain a separate slice under the open CFactory #584. [CFactory #585](https://github.com/olafkfreund/CFactory/issues/585) · [CFactory #584](https://github.com/olafkfreund/CFactory/issues/584)

## Proposed outcome

- **O1.** An approved create or update saves the proposed description on the card and carries it to the issue body when CFactory syncs the card to a supported issue host.
- **O2.** Before approval, the page shows the full proposed text and, for an update, the full current description. It identifies the write destination, explains whole-body replacement for a linked issue, and discloses the 90-day action record. The bot can say that a description is included without reading it aloud.
- **O3.** Approval rejects a description update when the card changed since preview or CFactory reports a conflict with the linked issue. It tells the approver to review the current text and make a fresh proposal. An uncertain or partial result is reported to the approver.
- **O4.** In a test call after deployment, the owner can verify an approved description on the card and its linked issue and see a stale update refused.

## Affected users and systems

- Call participants may request the change. The signed-in approver reviews and decides it on the project page.
- RFactory's action allowlist, Claude action proposal prompt, CFactory write sink, action manager, approval panel and their tests.
- CFactory's existing create and update MCP tools and issue sync. The manager owns deployment and the test call.

## Constraints

- Bind approval to the exact action, text, call, project and repository through the existing signed-in page, scope, proposal hash, expiry and single-dispatch controls.
- Descriptions are bounded untrusted text. Refuse a proposal if redaction would alter the displayed or proposed description. Render description text literally and keep it out of spoken summaries.
- Use the existing CFactory write switch and separate key. Preserve #22's merged elevation checks on `code_card` and `run_card`, and keep changes in `web/actions.js` local to description proposals.
- Use CFactory's existing issue sync and conflict handling. A linked card's description represents the issue body. The approver must see the text being replaced.
- Stop and resume, new write tools and repository routing belong to other slices.

## Open questions

None. The split decision above settles the scope of this draft.
