---
status: approved
issue: 157
author: olafkfreund
---

# Intent: An action's result stays with the call that asked for it

## Problem

The action manager keeps one list of finished actions and shows it as "this call's actions". When a new call starts, the list is emptied, and then the old call's leftovers are written into it:

- Every action that was still waiting for approval is expired by the new call's start, and its "expired" row lands in the new call's list. This happens every time, not only in a race.
- An approved action whose send is still running when the new call starts puts its final result into the new call's list when it returns.
- In a deployment without projects the same rows are also stored for replay, so a page that loads during the new call shows them, and they count among the new call's meeting outcomes. A project call already drops them.

Through the call page a new call can only start after the previous one ended, so the first case shows up in practice as the second: a send that outlives its call and returns after the next call has started.

Nothing wrong is spoken: speech is already tied to the asking call. The audit record is also correct. Only the list and the page of the next call show rows that belong to the previous one. Codex found this while reviewing the #154 plan.

## Proposed outcome

- **O1.** A new call starts with an empty list of call actions. Actions of the previous call that were waiting, and results of the previous call that arrive later, never appear in the new call's list.
- **O2.** Such a row is still written to the audit record, the person who approved still gets the result in the reply to their approval, and a note proposal of the old call is still settled.
- **O3.** When a call only ends and no new call has started, nothing changes: its expired actions and late results stay listed until the next call starts, and an elevated action that expired for lack of a grant still answers "Needs elevation".
- **O4.** In a deployment without projects, an action event of a replaced call is not replayed to a page that loads during the new call, and it does not enter the new call's meeting outcomes. A page that stayed open since the old call still sees its own old row settle, so no row is left showing "waiting". Events of the running call, recovery events and events after a plain call end arrive and replay as today.
- **O5.** Agreed-card actions, which belong to no call, are listed as today.

## Affected users and systems

- People on the call page, and anyone reading `/api/actions`, in both deployment kinds.
- `web/actions.js` (the action manager) and `web/call.js` (what reaches the page).
- Not affected: the audit record, speech, notes, shares, investigations, the CLI.

## Constraints

- The audit row is always written, exactly as today.
- The manager keeps emitting the event with the asking call's generation: `web/notes.js` settles the proposals of ended note sets from it.
- No row of one call may enter another call's list, page, replay or speech.
- No change for agreed-card actions and for recovery after a restart.
- #158 changes the same functions and is built on top of this in the same branch.

## Open questions

1. Should a replaced call's row be visible anywhere on the page? Recommended: no. It is in the audit record, and the person who approved sees the result in the reply to the approval.
2. After a replacement, approving an old elevated action answers 409 "no longer pending" instead of 403 "Needs elevation", because the old row is no longer listed. Recommended: accept; the action belongs to a call that is gone. After a plain call end it stays 403.
3. The page of a deployment without projects keeps one event stream and never clears its rows between calls, so a page left open still shows the old call's rows during the new call (today, and after this). Should the page clear them when a new call starts? Recommended: not in this slice. It is a page change of its own; this slice only makes sure a fresh page load and the server's list are clean, and that an open page's old row still settles.
4. Does this need a switch? Recommended: no. It removes a leak between calls and adds no feature; a switch would keep the leak selectable.
