---
status: approved
issue: 22
author: olafkfreund
---

# Intent: Revoke stops the builds the grant started

## Problem

Revoke ends a call's elevated grant. It refuses pending proposals, but work that
CFactory already accepted under that grant keeps running (`README.md:273`). An
approver who revokes because something is wrong has to find each card and stop
it by hand. CFactory now says which attempts a write started
(`dispatch_receipt`, CFactory#667, live as `sha-9702924`), and RFactory already
stops one attempt by its identity (#28).

## Proposed outcome

- **O1.** When an approver presses Revoke, RFactory stops every queued or running stage attempt that an action approved under that grant started, and says on the page and in the call what happened to each.
- **O2.** It also stops work whose reply arrives after Revoke. When it cannot tell what was started or whether a stop worked, it says to check the board.
- **O3.** It stops nothing else: not attempts that replaced the grant's own, not work started under another grant or without one, and nothing on grant expiry, call end, or with either switch off.

## Affected users and systems

Approvers and call participants on deployments with both `elevated_builds_enabled`
and `stage_stop_enabled`. RFactory sends `cfactory_stop_card_stage`; CFactory and
the factories do not change.

## Constraints

- Only an explicit Revoke stops work. A build normally outlives its call.
- Reuse the two existing switches, the #28 stop path and the action record. No new switch, route or UI panel.
- A record failure must not leave a build running.

## Open questions

- Should grant expiry or call end also stop builds? **Recommendation:** no. The approved build is meant to finish; only Revoke withdraws it.
- Should planning and test stages started by `run_card` or a card edit be stopped too? **Recommendation:** yes. They are what the grant started, and a running plan would otherwise queue a build.
- Should Revoke ask for a second confirmation before stopping? **Recommendation:** no. Stopping is the safe direction.
- Should attempts be remembered across a server restart? **Recommendation:** no. The grant itself is in memory and ends on restart.
