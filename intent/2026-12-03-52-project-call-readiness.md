---
status: approved
issue: 52
author: olafkfreund
---

# Intent: Show Factory's readiness on the project call page

## Problem

A project call can be admitted to Meet before Factory can hear. The project page reports call, hearing, and microphone state in different places. A host has to interpret those signals while running the meeting. On November 26, Factory refused a screen-share request without explaining the condition or what to do next. The subsequent voice question did not resolve the refusal.

## Proposed outcome

- A person opening a project call can see the bound project and distinguish a call that is connecting, waiting for admission, unable to hear, ready to receive questions, or ended. The page shows what the service has observed and how to act when it needs help.
- A person reviewing a board-share request can see whether it awaits approval, is active, or failed. The page offers the next action when the service knows the reason and shows the project board link when the viewer has access.
- A keyboard or screen-reader user can get the same status and reach the relevant controls without leaving the project call page.
- Verify the changes against the project entry path and approved #80 captions checks. Use a disposable microVM for browser fixtures. Keep fixture outcomes distinct from live Meet evidence.

## Affected users and systems

Call hosts, members, and approvers using the RFactory project page from CFactory or directly. RFactory's existing project-scoped call, hearing, share, and approval signals supply the page.

## Constraints

- The bound project and existing membership and approval checks apply to every status, action, and link. An unauthorised browser receives no call or share details.
- Readiness reflects observed input signals. A playable greeting or an open microphone gives no assurance that another participant heard Factory.
- Use the existing project page and call controls. Typed questions, conversation replay, notes retention, and calendar integrations require separate decisions.

## Open questions

None for this intent. The spec will define what qualifies as ready in each hearing mode and what guidance the page can give for each observed failure.
