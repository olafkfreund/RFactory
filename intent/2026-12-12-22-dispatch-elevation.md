---
status: approved
issue: 22
author: olafkfreund
---

# Intent: Require elevation for card edits that can start a build

## Problem

An RFactory card edit can cause CFactory to start a build. The current elevation gate covers explicit build and run actions, so a call can still propose an edit that reaches the same build stage without an active grant. The [previous slice](../spec/2026-12-12-22-elevated-slice2.md#risks) deferred that path.

## Proposed outcome

- **O1.** With elevated builds enabled, proposing a card edit that can start a build requires an active `branch-write` grant for the call. A missing, revoked or expired grant produces the existing “Needs elevation” refusal.
- **O2.** Approval and send require the same grant bound to the proposal. If that grant is revoked or expires before RFactory sends the edit, RFactory refuses the action without sending it.
- **O3.** An eligible edit can proceed with the active grant and normal portal approval. Edits that cannot start a build keep their ordinary approval flow. With elevated builds disabled, build-dispatching edits also keep their ordinary flow.

## Affected users and systems

Call participants and portal approvers in RFactory projects with card writes and elevated builds enabled. RFactory decides whether to send the CFactory card write that could start work in AIFactory.

## Constraints

- Reuse the existing elevated-build switch, call grant, portal approval, refusal text and audit path.
- Keep the change in the action effect logic and lifecycle. Keep the edit to `web/actions.js` small because issue #28 is adding card descriptions there.
- Verify with local action tests and a fake CFactory client.

## Open questions

- Should reprioritising a ready card count? **Recommendation:** Require elevation whenever the existing effect model says the reprioritisation can start a build. Apply the same rule to edits that only change a title, description or other metadata.
- Should a ready edit that starts planning require elevation? **Recommendation:** Keep the new check specific to edits that can start the code stage. A planning-only edit follows ordinary portal approval.
