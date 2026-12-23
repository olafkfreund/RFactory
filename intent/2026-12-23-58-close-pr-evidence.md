---
status: approved
issue: 58
author: olafkfreund
---

# Intent: Show the linked pull request state when a standup note proposes closing a card

## Problem

Issue #58 asks that "FCT-12 is done" becomes a proposal to verify and close the card, "checked against its linked PR or run". The approved intent of 2026-11-27 says the same: the evidence is the card's stage states and its pull request state where the project has a GitHub repository. Only the stage states were built. The close proposal always says "Pull request: not checked" (`core/src/notes.js`, `web/public/app.js`), because CFactory card data holds no pull request. RFactory can find one itself: it has a read-only GitHub token and the card's `issue_ref`.

## Proposed outcome

- **O1.** With the new switch on, a close proposal for a card whose issue is in the configured repository lists the linked pull requests by number and state, on the note and on the pending action.
- **O2.** An open linked pull request (draft included) contradicts "done": the close needs the explicit "Propose close anyway".
- **O3.** If the linked pull requests change between proposal and approval, the proposal expires and nothing is written. A failed read says "not checked" and never "no contradiction found".
- **O4.** The switch is off by default. Off means the same evidence as today and no GitHub request.
- **O5.** The deployed token can read the links, and one live close proposal shows them.

## Affected users and systems

Approvers on the RFactory page during a call. `core/` (GitHub read, evidence, scope), `web/` (action manager, server wiring, page). Production scope file, by the lead after the merge.

## Constraints

- Read-only: the existing GitHub token, no new credential, no new dependency, no CFactory change, no new action.
- Default repository only, as note proposals are today.
- Nothing is closed without the page approval that exists now.

## Open questions

1. **Which GitHub lookup?** Recommended: GraphQL `closedByPullRequestsReferences` (the links GitHub itself holds, manual ones included). The REST timeline reports mere mentions; scanning PR bodies misses manual links.
2. **Refuse the proposal when the read fails?** Recommended: no. The intent of 2026-11-27 says it then says "not checked", and the approver decides.
3. **A merged PR on a card with no stage run?** Recommended: "no contradiction found". The issue names "its linked PR or run".
