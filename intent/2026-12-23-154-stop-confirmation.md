---
status: approved
issue: 154
author: olafkfreund
---

# Intent: Say "stopped" once a stop that was only accepted is confirmed

## Problem

Since #28 (PR #152) a person in a call can ask the bot to stop one stage run. CFactory often answers "stop accepted": the stop is reserved, but the service has not confirmed it. The bot then says the stop is not confirmed yet and tells people to check the board. Nobody in the call hears whether the stage really stopped, and the action on the page stays "stop accepted" for good.

#152 also left open whether MCP agents may stop a stage. They are refused today.

## Proposed outcome

- **O1.** After the bot said a stop was accepted but not confirmed, and the board shows that same attempt as stopped within about two minutes, the bot says once that the stage was stopped, and the action on the page changes from "stop accepted" to "stopped".
- **O2.** The bot never says "stopped" for another attempt, another card, another repository, or a stage that is still stopping. When the attempt does not show as stopped in time, the bot says nothing more and the action stays "stop accepted".
- **O3.** A confirmation never reaches another call. When the call ends or a new call starts, the checking ends, nothing is spoken, and nothing is added to the new call's actions.
- **O4.** With `stage_stop_enabled` absent or false nothing changes. MCP agents are still refused a stop, with the switch on or off.
- **O5.** In a test call after deployment, the owner stops a running stage on a disposable card, hears "accepted, not confirmed yet", and then hears "was stopped" when the board shows it.

## Affected users and systems

- People in a call who ask the bot to stop a stage, and approvers on the call page.
- RFactory `web/actions.js` (the action manager) and its record. CFactory gets up to twelve extra card reads per accepted stop.
- No change to CFactory, the bot's hearing, the scope file or the MCP server.

## Constraints

- Read-only: the confirmation sends nothing to CFactory but card reads. A stop is still sent once and never retried.
- Behind the existing `stage_stop_enabled` switch. No new switch and no new environment variable.
- Fixed sentences only; CFactory's free text is never spoken or recorded for a stop (#28).
- Bounded: a fixed number of reads, one at a time, and no timer left after the call.
- A late result from one call is never delivered, replayed or spoken in another (#52).

## Open questions

1. **Tier.** Codex graded this heavy (timers, asynchronous reads and a record write racing with the end of a call); agy graded it standard (read-only, one module, every race testable). Recommendation: heavy. The rule grades risk before size and names concurrency, and the cost is only these three short files and one red test.
2. **Should the bot say something when the two minutes pass without a confirmation?** Recommendation: no. It already said "not confirmed yet … Check the board", and a second sentence saying the same is noise. Both advisers agree.
3. **Should the checking go on after the call ended, to update the record?** Recommendation: no. A late update would have to be kept out of the next call's page and history; "stop accepted" is a truthful final state. Both advisers agree.
4. **May MCP agents stop a stage?** Recommendation: not in this slice. Both advisers say no: it needs its own decision on what an agent may propose, changes to `submitAgent`, `web/agent-tools.js` and their tests, and it has nothing to do with the confirmation. The lead files it as its own issue if the owner wants it.
