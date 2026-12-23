---
status: approved
issue: 28
author: olafkfreund
---

# Intent: Show what each plan, build and test attempt produced

## Problem

The owner wants RFactory to review plans, code, issues and tests from the Factory services ([issue #28](https://github.com/olafkfreund/RFactory/issues/28)). The card review shipped in PR #30 shows only each stage's status. It says that test cases, branches, pull requests, plan findings and pending approvals are not in the card data, because CFactory could not read them for one repository then. CFactory #583 has since merged: its work-item read can be scoped to one repository and card and returns those fields per attempt. RFactory does not use it.

## Proposed outcome

- **O1.** With the switch on, a member who opens a card on the page sees each plan, build and test attempt: status, time, branch, pull request, test pass and fail counts, failing test names, plan findings and whether an approval is pending.
- **O2.** Attempts are shown only for the repository RFactory has already verified for that card. A CFactory that cannot scope the read, or a bad or failed reply, leaves today's review in place with a short note.
- **O3.** With the switch off, and always for agent tools, the command line, the bot and notes, behaviour and calls to CFactory are as today.
- **O4.** Attempt text is redacted and bounded before it reaches the page.
- **O5.** After deployment, the owner sees the attempts of a real card on the page.

## Affected users and systems

- Signed-in project members using the page.
- RFactory core (CFactory source, scope file, review) and web (review route, page).
- CFactory: the existing `cfactory_get_workitem` tool. No change there.
- The lead owns the switch, the deployment and the live check.

## Constraints

- Read-only. No new key, no write tool.
- Test detail and plan findings are for members on the page only (parent intent decision 13).
- Never read a work item by correlation key alone.

## Open questions

None. Decided with the recommendation (owner pre-approval of 2026-12-23):

- Should the bot speak this too? No, page only; speech would need fact checks for free text.
- Should standup use CFactory anomalies for "problems"? A later slice.
