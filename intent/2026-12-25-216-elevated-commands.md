---
status: approved
issue: 216
author: olafkfreund
---

# Intent: run a command during a call, under a grant

## Problem

The portal-verified grant (#22) guards card writes and builds only. With a grant,
nobody can start a command and read its output during a call.

The closest thing, an investigation, already runs the repository's configured
test command in a sandbox. It needs no grant, the agent decides whether to run
the command, and RFactory shows counts only, never the output. Those counts are
also read in the wrong shape (AIFactory nests them under `counts`), so today
they always read as unreadable.

## Proposed outcome

- **O1.** With an active grant of scope `tests` or higher, an approver starts a run of the project's configured test command from the page, approves it there, and sees the exit code and the end of the output.
- **O2.** Without that grant (none, `read` only, expired, revoked, other call or project) such a run is neither proposed, approved nor sent. Speech, agent keys and the CLI cannot start or approve one.
- **O3.** Revoke, grant expiry and call end end the waiting approval or stop the running run.
- **O4.** Each such run is on the action record with the approver, the grant id, the command and the exit code. RFactory does not write the output to disk;
  AIFactory keeps the end of it in its investigation record, as it does today.
- **O5.** With the new switch off (the default) nothing changes, and ordinary investigations need no grant either way.
- **O6.** One run works on a live call, and a second is stopped by Revoke.

## Affected users and systems

Approvers on a call, RFactory web and core. CFactory and AIFactory are used as
deployed and are not changed.

## Constraints

- Nothing runs on the RFactory host or in the web pod. The command runs only in
  AIFactory's sandboxed run kind (approved #22 intent).
- A grant never replaces the per-run approval. Nothing by voice.

- Slice 1 is for project calls only (a call bound to a configured project).

## Not in this slice (#216 stays open)

- A free-form command. CFactory refuses anything but the repository's
  `investigate_test_command` (409 `test_command_changed`).
- A command-only run without an agent. Needs an AIFactory and a CFactory change.
- A terminal. It would add: a long-lived workspace with state between commands; a
  two-way stream through RFactory, CFactory and AIFactory, which the
  investigation API has none of; typed input that a one-time payload hash cannot
  cover, against the per-command approval rule; redaction of a live stream across
  chunk boundaries; and a kill on revoke, expiry and call end. It needs its own
  intent and spec. AIFactory's `/api/terminals` is a PTY inside its web pod and
  is not usable.
- The #3 desktop VMs: no shell channel, no source allowed, and #18 rejected
  them for this.

## Open questions

1. Is "the configured command, started by the run's agent" enough for slice 1?
   The agent is told to run it once but may not, in which case the page says so.
   The alternative is to build nothing here until AIFactory and CFactory have a
   command-only run kind. Recommended: take the slice.
