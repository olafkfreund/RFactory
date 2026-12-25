---
status: approved
issue: 217
author: olafkfreund
---

# Intent: comment on a card by voice (#217)

## Problem

In a call you can ask about, create, move, stop and review cards, but you cannot
add a comment. CFactory cannot add one either: at `origin/dev` 74fe3e0 and
`origin/main` 9702924 its only comment tool is the read tool
`cfactory_card_comments`, and its only comment route is a GET. So RFactory alone
cannot close this issue.

## Proposed outcome

- **O1.** "Factory, comment on FCT-12: the build is red" puts a pending action on
  the page that shows the exact text, the card and the linked issue.
- **O2.** A signed-in approver approves or rejects it on the page or in the CLI,
  and sees the exact text in both.
- **O3.** One approval sends at most one comment. An unknown result is reported
  and never retried.
- **O4.** Only a card of the call's project can be commented, on its own linked issue.
- **O5.** With a CFactory that has no comment tool, nothing is sent and the user
  is told so.
- **O6.** After the deploy, one approved comment appears once on the linked issue.

## Affected users and systems

Call participants and approvers; RFactory web and core; CFactory (needs a new
write tool, shipped and deployed first); the linked GitHub or GitLab issue.

## Constraints

No new credential in RFactory: the write goes through CFactory's existing write
key. No change in AIFactory, PFactory or TFactory. A comment starts no work.

## Open questions

1. O6 needs `cfactory_add_card_comment` in CFactory (contract in the spec). Ship
   CFactory first (recommended), or build the RFactory side now against the
   contract and let it refuse until CFactory has it?
   Owner, 2026-12-25: CFactory first.
