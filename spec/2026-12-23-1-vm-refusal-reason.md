---
status: approved
issue: 1
intent: intent/2026-12-23-1-vm-refusal-reason.md
---

# Spec: show why a desktop call was refused when the bot transcribes the call itself

## Design

Two small changes in `web/`, made safe at the source before the guard is opened.

1. `web/vm-call.js` writes only fixed text to its child's stderr.
   - A refusal (`made.status !== 200`, `:65`) becomes `runner refused: <code>` only when `made.body.error` is one of the codes `create` returns in `desktop/runner/lifecycle.js:344-372`: `capacity`, `bad-request`, `cleanup-blocked`, `preflight-failed`, `boot-failed`. Any other value becomes `runner refused` with no code, and the raw value goes to `errorLog`. `made.body.message` is never used.
   - `unsupported call link` (`:59`) stays: it is a fixed string.
   - Any other error (a rejected `runner.create`, the last failed `runner.openCall` at `:72`) becomes `runner unreachable`. Its raw `error.message` goes to `errorLog`, a new option (default `console.error`), so the operator still finds it in the web pod's log.
   - The child carries `safeStderr = true`, next to the existing `desktop_id` property (`:66`).
2. `web/call.js:999` logs stderr as text when the child has `safeStderr`, and keeps `child stderr: N bytes` for any other child in own-transcription mode. The text still passes `logFor`, which masks the meeting link and runs `redactor.logSafe`.

The flag sits on the child, not on the `runner` option, so the guard opens only for the writer that makes the promise.

## Alternatives rejected

- Log stderr as text whenever `runner` is set, change nothing in `vm-call.js` (agy's smallest fix). Rejected: it would carry raw transport errors and the runner's unknown error text into own-transcription logs. Both suggestions agree those can hold cluster addresses.
- Forward `made.body.message` for an allowlist of codes (the 2026-11-26 plan's wording, and Codex's variant with exact code and message pairs). Rejected for now: `preflight-failed` and `cleanup-blocked` messages hold internals, and the two safe ones add little. See the intent's open question 1.
- A new JSON message type on stdout for refusals. Rejected: more code in `incoming()` for the same result.
- A switch. Rejected: the path runs only when a call fails to start, and rollback is a web image re-pin.

## Risks

- Captions-mode calls lose the raw transport error in the call log (they show `runner unreachable`). The operator reads it in the web pod's log instead. This is intended (O2).
- If the runner adds a refusal code later, the caller sees `runner refused` without it until the list in `web/vm-call.js` is extended. A test pins the list to the five codes.
- A future writer to a `safeStderr` child's stderr would bypass the byte-count guard. The flag is set in one place and a comment there says what it promises.

## Verification

- O1: a `web/test/call.test.js` test wires the real `createVmSpawn` to a fake runner that answers `capacity`, starts a call with `listen: 'audio'`, and finds `desktop call failed: runner refused: capacity` in the log events and no `child stderr:` line. Red on today's code.
- O2: `web/test/vm-call.test.js` tests give a refusal with an unknown code and a `message`, a rejected `create` and a failing `openCall`, each holding a canary host name (a different one in `message`); stderr equals the fixed text, the `error` and exception canaries appear only in `errorLog`, exactly once, and the `message` canary nowhere. Red on today's code.
- O3: the existing test `audio log events contain counts and timing but no child or STT canary text` (`web/test/call.test.js:619`) also asserts the exact `child stderr: N bytes` line for its pod child.
