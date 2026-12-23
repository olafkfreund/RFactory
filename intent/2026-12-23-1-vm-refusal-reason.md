---
status: approved
issue: 1
author: olafkfreund
---

# Intent: show why a desktop call was refused when the bot transcribes the call itself

## Problem

When the runner refuses a desktop-VM call (no free slot, failed preflight, blocked cleanup, failed boot), `web/vm-call.js:65,79` writes `desktop call failed: runner refused: <code>` to its child's stderr. When the call uses own transcription (`listen: 'audio'`, the default for Teams and Zoom when STT is configured), `web/call.js:999` replaces every stderr chunk with `child stderr: N bytes`. The call log then shows a byte count and the caller cannot tell why the call did not start.

The byte count exists to keep a pod child's output (which may hold heard text) out of the log. A VM call's stderr is different: only `web/vm-call.js` writes it, and guest output arrives on stdout. But that text is not safe as it stands. `desktop/runner/runner.js` answers an unexpected exception with `{ error: error.message }`, and a failed `runner.create` or `runner.openCall` rejects with the HTTP client's raw error (for example `connect ECONNREFUSED <cluster ip>:<port>`). Captions-mode calls already show this raw text in the call log.

This is step 7, third bullet, of `plan/2026-11-26-1-zoom-guest-calls.md`. It is the only part of that plan that needs no live Zoom result.

## Proposed outcome

- **O1.** When the runner refuses a desktop call that uses own transcription, the call log shows `desktop call failed: runner refused: <code>` with one of the runner's refusal codes, not a byte count.
- **O2.** No runner message, unknown error text or transport error text reaches the call log from a desktop call's failure, in captions mode or own-transcription mode; the caller sees a fixed text and the raw error goes to the web server's own error output.
- **O3.** A pod child's stderr in own-transcription mode is still logged as a byte count only.

## Affected users and systems

- Callers who start Meet, Teams or Zoom calls from the web UI on a web instance with a desktop runner.
- `web/vm-call.js`, `web/call.js` and their tests. The runner, the guest image and the bot do not change.

## Constraints

- Must not weaken the own-transcription log guard for pod children.
- Must not show runner `message` values: `boot-failed` and `cleanup-blocked` carry Kubernetes error text, `preflight-failed` lists probe hosts and CIDRs.
- No live call, deploy or image build by the team. The lead rolls out the web image.
- No new switch: the changed lines run only when a desktop call fails to start.

## Open questions

1. Should the caller also see the runner's `message` for `capacity` and `bad-request` (Codex's suggestion)? Recommended: no. `capacity` has one fixed message that adds nothing, and `bad-request` cannot come from the web UI's validated input. Add it later if a real case needs it.
