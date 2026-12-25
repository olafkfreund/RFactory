---
status: approved
issue: 208
author: Olaf Krasicki-Freund
---

# Intent: approved writes to the source in standalone mode

## Problem

A standalone RFactory (no Factories running) reads GitHub or GitLab directly and
shows a standup, but every write is refused: `core/src/scope.js` rejects
`writes_enabled` for standalone sources, `composeStandalone` builds no action
manager, and there is no way to propose a change. A person who sees something in
the standup has to leave RFactory to act on it.

## Proposed outcome

- **O1.** With writes off (the default), a standalone server behaves as today and reads no write credential.
- **O2.** With writes on for a GitHub or GitLab scope, an approver can propose on the page a new issue, a comment, a close or a reopen, and nothing is sent until an approver approves that exact proposal.
- **O3.** Before sending, RFactory checks that the issue has not changed and that the source says the approver may edit issues there; each approval sends at most once, and an unconfirmed result is shown as uncertain and never retried.
- **O4.** The write uses its own credential from a `0600` file, never the read token, and that value never reaches the page, logs or records.
- **O5.** The README and operator guide say how to turn it on and what it can and cannot do.
- **O6.** On a real throwaway GitHub repository an approved comment appears exactly once.

## Affected users and systems

Operators of standalone RFactory (GitHub, GitLab) and their approvers. The
CFactory deployment in namespace `factory` is not affected: its writer, scope
fields and routes stay as they are.

## Constraints

- Same propose, approve on the page, re-check and send-once rules as the CFactory writer.
- Off by default; separate write credential; never merge, delete or change settings.
- No new dependency. No change to the read sources.
- Rules of `spec/2026-11-17-2-standalone-mode.md` (write rule, source authority check) apply unless this intent's approval changes them.

## Open questions

The approver decides these; the draft spec takes the answer in brackets.

1. The standalone-mode spec asks for a source authority check through the approver's own GitHub or GitLab OAuth sign-in. No such sign-in exists. Is an operator-declared map (approver email to source account), checked against the source's permissions before each write, enough? [Yes. The alternative is building OAuth linking first.]
2. The issue also names Jira and Linear. Leave them to a follow-up issue? [Yes.]
3. The standalone-mode spec (S6) also lists labels and board moves. Leave them out? [Yes. A `factory:*` label starts an AIFactory build with no elevation.]
4. Who proposes, given standalone has no calls? [A form on the page, approvers only. No model writes proposals.]
