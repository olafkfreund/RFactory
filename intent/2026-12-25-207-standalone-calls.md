---
status: approved
issue: 207
author: olafkfreund
---

# Intent: calls in standalone mode (first slice)

## Problem

A standalone scope (no CFactory) can only show a standup page. It refuses
`RFACTORY_CALLS=1`, so the bot cannot join a meeting, and no standalone scope can
use a Claude brain: `approve-destination` rejects the pairing. Follow-up from #2.

## Proposed outcome

- **O1.** An operator of a GitHub scope with a `claude-cli` brain can approve the destination and start the server with `RFACTORY_CALLS=1`.
- **O2.** Only an approver, from the page's own origin, can start a standalone call.
- **O3.** In that call, standup, "what's next" and free questions are answered from the GitHub snapshot, redacted.
- **O4.** The GitHub page shows the call panel when calls are on, and is unchanged when they are off.
- **O5.** Everything else stays refused: other standalone sources, desktop, shares, lookups, writes, investigations, notes, agents, meeting workspaces.
- **O6.** A live standalone call on a real host joins a meeting and answers one question.

## Affected users and systems

Operators of a standalone GitHub install; approvers who start the call. Platform
(CFactory) installs do not change behaviour.

## Constraints

Reuse the platform call path. Every standalone call is approver-started. The
GitHub token never reaches the model, the bot process or a log. No deployment
change.

## Open questions

None block this slice. For the owner, separately: whether a standalone RFactory
runs permanently and where (also #155), and whether platform calls should also
become approver-only (today any member starts one, as the #22 intent approved).
