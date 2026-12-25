---
status: approved
issue: 154
author: olafkfreund
---

# Intent: MCP agents may propose stopping a stage

## Problem

An MCP agent with a write key can propose card actions, but a proposal to stop a stage is refused (`bad-request`), even where a person in the call may ask for one. #154 deferred the question; the stop confirmation half is already merged.

## Proposed outcome

- **O1.** With `stage_stop_enabled` on, a write-scoped agent key in a live call can propose stopping one stage of one card of the call's project. It appears on the RFactory page as a pending action naming the key and the run, and nothing is sent.
- **O2.** Only a signed-in approver (on the page, or by the existing CLI approval) sends it, with the same run, project, expiry and confirmation checks as a spoken stop. An agent key cannot approve.
- **O3.** With the switch absent or false, or with a read key, nothing changes from today.

## Affected users and systems

RFactory web (agent MCP endpoint and action manager). Approvers in calls. No change to CFactory, core or deployment config.

## Constraints

Never bypass approval, project scope, expiry or the stop confirmation. No new switch. `delete_card` stays refused for agents. The model path (`Factory, ...` spoken request through the brain) keeps refusing `stop_stage`.

## Open questions

None. The lead decided on 2026-12-25 under the owner's pre-approval: yes, propose only.
