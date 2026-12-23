---
status: approved
issue: 165
spec: spec/2026-12-23-165-call-generation.md
coders:
  1: codex   # small tricky logic in the server reply path; another provider (agy) reviews the diff
  2: codex   # heavy, same context as step 1 (the reply it reads); keeps agy free as the diff reviewer
tiers:
  1: "standard — one added reply field and one return value, with regression tests"
  2: "heavy — concurrency: changes which call the harness cleanup may stop"
  3: "standard — full test run of web and desktop and graph refresh (manager)"
reviewers:
  - codex (plan)   # heavy step: independent read of the fail-closed harness design before coding
  - agy (diff)     # did not implement; reads the diff against this plan
files:
  - intent/2026-12-23-165-call-generation.md
  - spec/2026-12-23-165-call-generation.md
  - plan/2026-12-23-165-call-generation.md
  - web/call.js
  - web/server.js
  - web/test/call.test.js
  - web/test/server.test.js
  - desktop/verify/standup.sh
  - desktop/verify/readiness.sh
  - desktop/verify/verify.test.js
  - graphify-out/**
dependencies: []
---

# Plan: POST /api/call returns the new call's generation

## Summary of the approved decisions

Today `POST /api/call` answers `202 { ok: true }`. A client learns the call's generation from `GET /api/call/status` afterwards, and that read can return another call's generation. `desktop/verify/standup.sh` and `desktop/verify/readiness.sh` both do this, then follow and stop the call they read.

- **D1.** `start()` in `web/call.js:972-1084` returns the `generation` it assigned at line 1048. The `return` is the last statement of the `try` block (after line 1078). A failed start still throws.
- **D2.** `web/server.js:578` answers `{ ok: true, generation }` with the value `started` resolved to. It never reads the `call.generation` getter there.
- **D3.** Both modes return the field (with and without a project allow-list). Events are unchanged: `outgoing()` at `web/call.js:90` still strips `generation` in unbound mode.
- **D4.** Both harnesses take the generation from the POST reply. Valid means `.ok == true` and `.generation` with `type == "number" and . > 0 and . <= 9007199254740991 and . == floor`. No exact key list.
- **D5.** Both harnesses keep the scoped status read after the POST as a confirmation: today's shape check, and its `generation` must equal the POST's. Only then is `gen` (standup) or `GEN` (readiness) set. Until then the POST value is in a separate local variable, because `gen`/`GEN` arm the reader and the exit-trap `DELETE`.
- **D6.** No fallback. A reply without a valid generation, a differing status, a foreign status or a 403 fail with `check the call page; a call may be running`, start no reader and send no `DELETE`. The check names `standup-generation` and `readiness-<mode>-generation` stay, and these failures are reported under them (`fail` then `exit 1`, not `die`).
- **D7.** Out of scope: `core/src/rfactory-client.js` (`rfactory join --json` stays `{ ok: true }`), `web/public/app.js`, `desktop/verify/e2e.sh`.
- No switch: the reply gains a field and no production behaviour changes.

## Design

Suggestions before drafting, and what was taken:

- **Codex:** return the local `generation` from `start()` and forward the resolved value (taken, D1, D2); return it in both modes (taken, D3); keep the scoped status read as a guard and set `GEN` only when it confirms the POST's generation, because an unbound `DELETE` ignores the generation and the exit trap uses `GEN` (taken, D5); fail without a fallback (taken, D6); leave the browser and CLI out, `rfactory join --json` is tested as `{ ok: true }` (taken, D7); grade the harness step heavy (taken); red test with scripted replies: POST 7, status 8 for the same project (taken, step 2); server test with a fake `start()` resolving to 7 while the getter reads 8 (taken, step 1).
- **agy:** the same server change and the same reason not to read the getter (taken); both modes (taken); fail closed, no fallback (taken); validate `ok` and the number, not the key list (taken, D4); keep the check names and keep `starting=true` around the POST in `standup.sh` (taken, step 2); `call.test.js`: first start resolves to 1, the next to 2 (taken, step 1); drop the status read after the POST (rejected: it also proves the call runs in this project before cleanup is armed, and the existing foreign-status and 403 tests keep their meaning).

Risk: a harness run against a web image from before this change fails at `…-generation` and leaves its call running. The lead deploys web first (Post-merge 1).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A successful `POST /api/call` answers 202 with the generation of the call this request started, also when another call started before the reply | `cd web && node --test --test-name-pattern "generation" test/server.test.js test/call.test.js` | pre-merge |
| O2 `standup.sh` and `readiness.sh` follow and stop only the call their own POST returned; on a differing status they start no reader and send no DELETE | `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` | pre-merge |
| O3 Against a web server that returns no generation both harnesses fail with the call-page message, no reader and no DELETE | `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` | pre-merge |
| O4 The deployed web returns the generation and a standup run on the cluster passes `standup-generation` | lead: standup run after the web deploy | post-merge |

## Steps

1. `web/call.js` (one `return generation;` as the last statement of the `try` block of `start()`, after line 1078), `web/server.js:578` (`started.then((generation) => json(res, 202, { ok: true, generation }), …)`; nothing else on that line changes), `web/test/call.test.js` (new test: `start()` resolves to 1, and after `stop()` the next `start()` resolves to 2, each equal to the manager's `generation`; a failing start rejects), `web/test/server.test.js` (`fakeCall()` at line 197: `start` resolves to a number the test sets; line 690 expects `[202, { ok: true, generation: <n> }]`; new test "POST /api/call returns the generation of the call it started": the fake's `start()` resolves to 7 while its `generation` getter reads 8, expect 7, once bound and once unbound) → verify by `cd web && node --test --test-name-pattern "generation" test/server.test.js test/call.test.js` (all pass) and `cd web && node --test test/server.test.js test/call.test.js` (no failure).
   Deps: none
   Traps: run `graphify query` before grep or reading sources. `npm ci` in `web/` first; do not use `NODE_PATH`. #166 edits the same two files in this wave: change only the lines named here. The new tests' names contain the word `generation`.
   Skills: none
2. `desktop/verify/standup.sh:201-214`, `desktop/verify/readiness.sh:226-250`, `desktop/verify/verify.test.js` (fake server near lines 171-190 and 274-279; tests near 376-490 and 536-552). In both scripts: read the POST reply's generation into a new local variable by D4; if it is missing or invalid, run `fail standup-generation 'check the call page; a call may be running'` (standup) or `fail "readiness-$mode-generation" 'check the call page; a call may be running'` (readiness), then `exit 1`, before any reader starts and with `gen`/`GEN` unset. Do not use `die` for these: `die` (`desktop/verify/lib.sh:32`) reports `FAIL readiness-setup`. Then do today's status read and shape check, and require its generation to equal the POST's; a failed read, a wrong shape or a differing generation ends the same way (the same `fail` line and `exit 1`, replacing today's `die` at `readiness.sh:247`). Only after that set `gen`/`GEN`. In `standup.sh` keep `starting=true` until `gen` is set. In the test fakes the POST replies `{"ok":true,"generation":7}` by default, with options for the POST generation and the status generation.
   Red tests (fail on the pre-step scripts), one test per script so one cannot hide the other: "standup takes the generation from its own POST" and "readiness takes the generation from its own POST". POST replies 7, scoped status replies generation 8 for the same project. Assert a non-zero exit, `FAIL standup-generation` or `FAIL readiness-platform-generation` with the call-page message, no `reader` line and no `DELETE` line in the log. The standup test runs with the fixture's `interrupt: 'note'` (it interrupts before the spoken leave, so cleanup runs while the fake call is still running). Today both scripts start a reader for 8, and cleanup sends `DELETE` 8.
   Value tests, one per script, names containing `generation`: POST and status both reply 23. Assert the reader gets 23 and the cleanup `DELETE` body is `{"generation":23}` (standup with `interrupt: 'note'`). This stops an implementation that passes with a fixed 7.
   Refusal tests, names containing `generation`: POST reply `{"ok":true}`, and generation `0`, `"7"` and `9007199254740992`, for both scripts: the named `FAIL …-generation` line with the message above, no reader, no `DELETE`. The existing pass, foreign-status, 403, refused-start and interrupt tests stay and pass; where they matched `FAIL readiness-setup` for a status failure after the POST, they now match `FAIL readiness-platform-generation`.
   → verify by `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` (all pass) and `cd desktop && node --test verify/verify.test.js` (no failure). Red: the manager runs the first command with the new `verify.test.js` against a scratch copy of the pre-step `standup.sh` and `readiness.sh`; both "takes the generation from its own POST" tests fail.
   Deps: 1
   Traps: run `graphify query` before grep or reading sources. `GEN` and `gen` arm the exit-trap `DELETE` (`readiness.sh:28-33`); never assign them before the status confirms. Do not check an exact key list on the POST reply. No live calls; the tests use the fake `curl` and `node` shims in `verify.test.js`. Nothing is committed between steps, so keep the pre-step scripts for the red run.
   Skills: none
3. Manager: `cd web && npm test`, `cd desktop && npm test`, `cd core && node --test test/rfactory.test.js` (unchanged CLI contract), then `graphify update .` → verify by all three exiting 0 (the known flaky timeout tests in `core/test/github-web.test.js` are not in these runs).
   Deps: 1, 2
   Traps: `npm ci` in `core/` and `web/` first. Set `RF_TEST_CHROME=$(readlink -f $(command -v chromium))` for the web browser tests. `desktop/` browser tests skip when `playwright-core` is not installed in `desktop/` (`desktop/guest/agent/agent.test.js:12`); they do not touch this change, so do not install it, and report the skip count with the result.
   Skills: none

## Post-merge

1. Lead: deploy the new web image (factory-gitops bump), before any harness run with the changed scripts.
2. Lead: O4. Run the standup harness against the cluster and confirm `PASS standup-generation`; the POST reply on the cluster shows `generation`.

## Tests

- `cd web && npm test` → 0 failures.
- `cd desktop && npm test` → 0 failures.
- `cd core && node --test test/rfactory.test.js` → 0 failures, `rfactory join --json` still prints `{ ok: true }`.

## Rollback

Revert the PR. The reply loses the added field; the reverted harnesses read the status again. Deploy web and use the harness scripts from the same commit: the changed harnesses fail closed against a web without the field.

## Deviations

None yet.

## Evidence

- 1: `cd web && node --test --test-name-pattern "generation" test/server.test.js test/call.test.js` → tests 9, pass 9, fail 0
- 1: `cd web && node --test test/server.test.js test/call.test.js` → tests 291, pass 291, fail 0
- 2: `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` → tests 17, pass 17, fail 0
- 2: `cd desktop && node --test verify/verify.test.js` → tests 89, pass 89, fail 0
- 2 red: `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` (scratch copy: new verify.test.js, pre-step standup.sh and readiness.sh) → tests 17, pass 7, fail 10; both "takes the generation from its own POST" tests and the eight "refuses POST generation" tests fail
- 3: `cd web && npm test` → tests 932, pass 932, fail 0, skipped 0
- 3: `cd desktop && npm test` → tests 399, pass 374, fail 0, skipped 25 (browser tests, `playwright-core` not installed in desktop/)
- 3: `cd core && node --test test/rfactory.test.js` → tests 18, pass 18, fail 0
- 3: `graphify update .` → Code graph updated
- O1: `cd web && node --test --test-name-pattern "generation" test/server.test.js test/call.test.js` → tests 9, pass 9, fail 0
- O2: `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` → tests 17, pass 17, fail 0
- O3: `cd desktop && node --test --test-name-pattern "generation" verify/verify.test.js` → tests 17, pass 17, fail 0

## Review triage

- agy-diff r1: 0 findings

- codex-plan r1: 4 findings
- codex-plan r1 F1 [blocker] step 2's tests pass with a hard-coded generation 7 => fixed (plan/2026-12-23-165-call-generation.md)
- codex-plan r1 F2 [blocker] step 2 names the `…-generation` check but tells readiness to `die`, which reports `readiness-setup` => fixed (plan/2026-12-23-165-call-generation.md)
- codex-plan r1 F3 the red fixture shows the wrong reader but not the wrong DELETE for standup, and one test covers both scripts => fixed (plan/2026-12-23-165-call-generation.md)
- codex-plan r1 F4 step 3 can report a green desktop suite with browser tests skipped => fixed (plan/2026-12-23-165-call-generation.md)
