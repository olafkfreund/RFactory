---
status: approved
issue: 156
author: olafkfreund
---

# Intent: Send no investigation request after the call ended

## Problem

An approved investigation sends two requests to CFactory's writer: one creates the card, one starts the run. The manager checks that the investigation is still valid before it calls the writer (`web/investigations.js:400-424`). The writer then waits for its connection, up to 10 seconds, and sends with no further check (`core/src/sinks/cfactory-write.js:63-71`). A call that ends during that wait still gets its card created or its run started. The run is stopped afterwards, but a request went out for a call that no longer exists.

Two smaller gaps sit next to it:

- The manager learns that the call ended only when `endCall()` runs. `web/call.js:240-253` marks the call as stopping first and calls `endCall()` later, after the actions manager has finished. Agent proposals already close this gap with an `isLive()` predicate (#27, PR #151). Spoken proposals have none.
- When the call ends before the run request is sent, the record says `stopped`. It does not say that nothing was sent.

This is open question 4 of `intent/2026-12-23-27-propose-investigation.md`, which the owner turned into this issue.

## Proposed outcome

- **O1.** If the call is no longer live at the moment the writer would send the card request or the run request, the request is not sent. This holds for spoken and for agent-proposed investigations.
- **O2.** An investigation whose call ended before its run request was sent has exactly one final record row, `expired`, with the reason `call ended before sending`. Its slot is free at once: no `uncertain` state, no poll and no lease.
- **O3.** A Stop or the 30-minute limit that arrives while the writer is still connecting also sends nothing. It is recorded as `stopped` with its own reason, not as `expired`.
- **O4.** Once a request has been sent, today's behaviour is unchanged: a late run is stopped and polled until its pod is gone. Lease and Stop requests are never held back, also after the call ended.
- **O5.** A spoken proposal carries the call's `isLive()` predicate like an agent proposal: it cannot be approved once its call is stopping, and a call without a project also supplies the predicate.

## Affected users and systems

- People who ask for, approve or stop an investigation in a call, and MCP agents that propose one.
- `core/src/sinks/cfactory-write.js`, `web/investigations.js`, `web/call.js`, and the 90-day action record (one changed final state for an existing case).
- CFactory receives fewer requests. Its API is unchanged.

## Constraints

- No new switch, route, scope or dependency. Investigations stay behind `investigations_enabled`.
- The check runs in the same synchronous turn as the send. Nothing may await between them.
- A failing or throwing check sends nothing (fail closed) and must not look like an uncertain start, which would hold the slot for 30 minutes.
- Stop and lease requests must still go out after the call ended.
- Deploys and live checks are the lead's.

## Open questions

1. Should a call end before the run request is recorded as `expired` in every case, also when `endCall()` is what noticed it? Recommendation: yes. The issue asks for `expired`, and one rule is easier to audit than two. The cost is that this existing case changes from `stopped: call-ended` to `expired: call ended before sending`.
2. Should a manual Stop during the connection wait also send nothing? Recommendation: yes. The same check covers it at no extra cost, and it stays `stopped`, not `expired`.
3. Is a switch needed? Recommendation: no. The change only removes requests that today are sent for an ended call and then stopped.
