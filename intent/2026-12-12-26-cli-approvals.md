---
status: approved
issue: 26
author: olafkfreund
---

# Intent: decide on existing proposals from the signed-in CLI

## Problem

Slice A shipped in PR #83. A member can inspect a proposal in the CLI, but must open the page to act on it. The issue thread records release health and leaves the live sign-in check open. Release health alone tells us nothing about which person a device login authenticates.

## Proposed outcome

- **O1.** The lead demonstrates slice A sign-in and project access on the released deployment before slice B implementation.
- **O2.** A signed-in approver can approve or reject the exact action, share or investigation they reviewed in the selected project. A member can stop a named share or investigation.
- **O3.** Both interfaces enforce the existing roles and project boundaries. Cookie authentication alone cannot authorize an originless decision.
- **O4.** An operator can trace each successful manual decision to its target, actor and interface in the existing record.
- **O5.** Operators can enable CLI decisions explicitly, and users can discover supported commands and refusals.

## Affected users and systems

Members, approvers and operators using the released CLI, oauth2-proxy, the web decision routes and the three proposal managers.

## Constraints

Amend #28 for these decisions only: approval happens on the signed-in page or the signed-in CLI. Preserve proposal hashes, expiry, allowlists, call binding, safety stops and disabled-feature behavior. Voice, MCP, proposal creation, unattended credentials and call history are outside this slice.

## Open questions

What satisfies slice A's “in use” prerequisite? Recommend the lead record one successful live slice A smoke check as step 1. Use existing dated evidence if it covers the full check. No arbitrary waiting period.
