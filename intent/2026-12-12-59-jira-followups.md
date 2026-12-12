---
status: approved
issue: 59
author: olafkfreund
---

# Intent: Turn standup follow-ups into approved Jira changes

## Problem

The standup and in-call lookups can read Jira. Someone still has to transcribe an action item into an issue or find the issue mentioned as done and change its status. The team needs to see exactly what will change, who authorised it and whether Jira accepted it.

## Proposed outcome

- **O1.** From a running project's standup notes, a reviewer can propose a Jira issue or a transition and see the exact destination and change before approval.
- **O2.** Only a server-authenticated RFactory approver can authorise the reviewed change. Jira enforces the dedicated write account’s access to the single bound project.
- **O3.** Jira writes are off by default. Read-only standups, call lookups and existing CFactory card actions retain their existing behaviour.
- **O4.** The shared action record identifies the proposal, approver email and result. The Jira description or transition comment contains one approval line with the approver’s display name. Email addresses stay off the issue. Duplicate approvals and recovery after interrupted writes never cause a second dispatch.
- **O5.** The lead demonstrates both operations in freundcloud RFT and refusal of an RFX target, then returns the test configuration to its prior state.

## Affected users and systems

Meeting participants, note reviewers, page approvers, the RFactory web service and the Jira Cloud project bound to the Factory call.

## Constraints

Carry forward #59 slices 1 and 2 and #58's note proposals. The answering loop remains read-only. Give one dedicated Jira write account Browse, Create and Transition permissions in the write project only. Mount its Basic-auth API credential in a separate absolute mode-0600 file. Only the lead handles real credentials, enables writes or runs the live check. Confluence publication is slice 4.

## Open questions

- Which Jira changes should a note offer? Recommend one configured issue type for creates and one configured workflow transition to Done for a note naming a single issue explicitly.
