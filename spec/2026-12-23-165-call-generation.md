---
status: approved
issue: 165
intent: intent/2026-12-23-165-call-generation.md
---

# Spec: POST /api/call returns the new call's generation

## Design

- **D1.** `start()` in `web/call.js:972-1084` returns the `generation` it assigned at line 1048 (`const generation = ++callCount;`). The `return` is the last statement of the `try` block, after `child.stdin.write` and the meeting-workspace `send` (line 1078). A start that fails still throws.
- **D2.** `web/server.js:578` answers `json(res, 202, { ok: true, generation })` with the value `started` resolved to. It never reads the `call.generation` getter there: the getter is the newest call's counter, which is the race. `.finally()` at line 576 passes the resolved value through unchanged.
- **D3.** Both modes return the field (with and without a project allow-list). The unbound event format stays as it is: `outgoing()` at `web/call.js:90` still strips `generation` from events.
- **D4.** `desktop/verify/standup.sh:202-214` and `desktop/verify/readiness.sh:226-250` take the generation from the POST reply. It must be a positive safe integer: `type == "number" and . > 0 and . <= 9007199254740991 and . == floor`. The reply is checked for `.ok == true` and this field, not for an exact key list, so a later added field does not break them.
- **D5.** Both harnesses keep the scoped status read after the POST, as a confirmation only. The status must have the shape checked today and its `generation` must equal the POST's. Only then is `gen` (standup) or `GEN` (readiness) set, which arms the reader and the exit-trap `DELETE`. Until then the POST value lives in a separate local variable.
- **D6.** No fallback. A reply without a valid generation (an older web), a status that differs, a foreign status or a 403 all end the same way: fail with `check the call page; a call may be running`, no reader, no `DELETE`. The check names `standup-generation` and `readiness-<mode>-generation` stay.
- **D7.** Out of scope: `core/src/rfactory-client.js`, `web/public/app.js`, `desktop/verify/e2e.sh`.

## Alternatives rejected

- **Read `call.generation` in the 202 handler.** Smaller, but it is the same race moved into the server: a stop and a new start between `start()` resolving and the reply give the wrong number.
- **Drop the status read in the harnesses (agy).** One request fewer, and the POST value alone names the call. Rejected: the status read is also what proves the call runs in this project before cleanup is armed (the foreign-status and 403 guards in `verify.test.js:545-552`), and an unbound server's `DELETE` ignores the generation, so the POST value alone does not make a stop safe there.
- **Fall back to the status generation when the reply has none.** Keeps the harness working against an older web, and keeps the race exactly there.
- **Return the generation from the `rfactory join` CLI.** No reader; changes a tested output.

## Risks

- A harness run against a web image from before this change fails at `…-generation` and leaves its call running (it cannot name it). Mitigation: the lead deploys web first (Post-merge 1), and the failure message says to check the call page.
- `web/server.js` and `web/call.js` are also changed by #166 in this wave. This change touches only `web/server.js:578` and one added line before `web/call.js:1079`.
- A consumer that compares the whole 202 body. Found: `web/test/server.test.js:690` only (updated in this change).

## Verification

- O1: `cd web && node --test --test-name-pattern "generation" test/server.test.js test/call.test.js`. The server test uses a fake call whose `start()` resolves to 7 while its `generation` getter reads 8, and expects 7 in the reply, bound and unbound.
- O2: `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js`. The fake server answers the POST with generation 7 and the scoped status with generation 8 for the same project; neither harness starts a reader or sends a `DELETE`.
- O3: the same command: a POST reply of `{"ok":true}`, and of generation `0`, `"7"` and `9007199254740992`, gives the failure message, no reader and no `DELETE`, for both harnesses.
- O4: after the deploy, `POST /api/call` on the cluster shows `generation`, and a standup run passes `standup-generation` (lead, post-merge).
