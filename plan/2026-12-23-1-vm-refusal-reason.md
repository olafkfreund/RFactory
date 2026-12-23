---
status: approved
issue: 1
spec: spec/2026-12-23-1-vm-refusal-reason.md
coders:
  1: codex # independent (Deps: none, passes its own check alone); heavy privacy guard at the source, and Codex proposed this shape
  2: codex # needs only step 1; same provider keeps one coder per worktree, so agy stays free to review the diff
tiers:
  1: "heavy — privacy: decides which failure text may leave web/vm-call.js for the caller's call log"
  2: "heavy — privacy: opens the own-transcription stderr guard in web/call.js for flagged children"
  3: "light — one Deviations line in the 2026-11-26 plan and a graph refresh, checked by the web suite"
reviewers:
  - codex # plan review (agent-team on): checks the guard and the red tests before any code
  - agy (diff) # diff review, fresh read-only: Codex implements, so another provider reviews
files:
  - intent/2026-12-23-1-vm-refusal-reason.md
  - spec/2026-12-23-1-vm-refusal-reason.md
  - plan/2026-12-23-1-vm-refusal-reason.md
  - web/vm-call.js
  - web/call.js
  - web/test/vm-call.test.js
  - web/test/call.test.js
  - plan/2026-11-26-1-zoom-guest-calls.md # one line under its Deviations
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: show why a desktop call was refused when the bot transcribes the call itself

When the runner refuses a desktop-VM call, `web/vm-call.js:65,79` writes the reason to its child's stderr, and `web/call.js:999` turns that into `child stderr: N bytes` for an own-transcription call (`listen: 'audio'`). The caller sees no reason. This plan takes step 7, third bullet, out of `plan/2026-11-26-1-zoom-guest-calls.md`: it is the only part of that plan that needs no live Zoom result.

Spec decisions, carried over (the owner pre-approved this wave's intent, spec and plan on 2026-12-23; all three files stay `status: draft` until the lead records each approval as its own commit, and no code is written before that):

1. `web/vm-call.js` writes only fixed text to its child's stderr:
   - a refusal is `desktop call failed: runner refused: <code>` only for the five codes `create` returns (`desktop/runner/lifecycle.js:344-372`): `capacity`, `bad-request`, `cleanup-blocked`, `preflight-failed`, `boot-failed`; any other `made.body.error` gives `desktop call failed: runner refused`, and that raw value goes to `errorLog` (the runner answers an unexpected exception with its text as `error`, `desktop/runner/runner.js:72`);
   - `made.body.message` is never used (`boot-failed` and `cleanup-blocked` carry Kubernetes error text, `preflight-failed` lists probe hosts and CIDRs);
   - `desktop call failed: unsupported call link` stays;
   - every other error (rejected `runner.create`, last failed `runner.openCall`) gives `desktop call failed: runner unreachable`, and its raw `error.message` goes to a new `errorLog` option (default `console.error`).
2. The child from `createVmSpawn` carries `safeStderr = true`. `web/call.js:999` logs stderr as text for such a child and keeps `child stderr: N bytes` for any other child in own-transcription mode.
3. No switch, no runner, guest or bot change. Each stderr line ends with `\n` as today.

Suggestions taken (2026-12-23 asks):

- Codex: make every stderr write caller-safe at its source before opening the guard, with a fixed transport-failure text; grade it heavy; no new switch; test names and red cases. Taken. Its allowlisted `(code, message)` pairs for `capacity` and `bad-request`: not taken (intent open question 1).
- agy: code only, no messages, because `cleanup-blocked` and `preflight-failed` messages hold internals; keep the pod child byte count and test it. Taken. Its smallest fix (text whenever `runner` is set, `vm-call.js` unchanged) and its `standard` grade: not taken, because raw transport errors would then reach own-transcription logs. agy's first run in the batch failed with `denied_actions` (`call_mcp_tool`, `server_not_allowed`); the answer came from a second run in plan mode.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 a refused own-transcription desktop call logs `desktop call failed: runner refused: <code>`, not a byte count | `node --test --test-name-pattern "VM refusal reaches the call log" web/test/call.test.js` | pre-merge |
| O2 no runner message, unknown error text or transport error text reaches the call log from a desktop call's failure | `node --test --test-name-pattern "vm spawn: failure text" web/test/vm-call.test.js` | pre-merge |
| O3 a pod child's stderr in own-transcription mode is still a byte count only | `node --test --test-name-pattern "audio log events contain counts" web/test/call.test.js` | pre-merge |

## Steps

1. `web/vm-call.js:29,43-66,79`, `web/test/vm-call.test.js`: fixed failure text at the source.
   - Add `errorLog = console.error` to `createVmSpawn`'s options (`:29`). Set `safeStderr: true` on the child object (`:33`) with a one-line comment: only fixed text is written to this stderr.
   - `:65`: throw `runner refused: <code>` when `made.body?.error` is one of the five codes, else `runner refused` after calling `errorLog` with `desktop call failed: runner refused: <the raw value>`. Mark errors that `vm-call.js` words itself (this one and `unsupported call link` at `:59`) so the catch at `:79` can tell them apart, for example with a small local helper that sets a property on the `Error`.
   - `:79`: for a marked error write `desktop call failed: <its message>\n`; for any other error call `errorLog` with `desktop call failed: <error.message>` and write `desktop call failed: runner unreachable\n`.
   - Tests in `web/test/vm-call.test.js`, names starting `vm spawn: failure text`:
     - `vm spawn: failure text names only known refusal codes`: for each of the five codes with `message: 'canary.internal'`, stderr equals `desktop call failed: runner refused: <code>\n` and exit code is 1; for `{ error: 'connect ECONNREFUSED code-canary.internal:8443', message: 'message-canary.internal' }` stderr equals `desktop call failed: runner refused\n`, the injected `errorLog` got exactly one line, it holds `code-canary.internal`, and `message-canary.internal` appears nowhere. For the five known codes `errorLog` is not called.
     - `vm spawn: failure text hides transport errors`: `create` rejects with `new Error('connect ECONNREFUSED canary.internal:8443')`; and, separately, `openCall` rejects with the same error with `tries: 1`. Stderr equals `desktop call failed: runner unreachable\n`, the injected `errorLog` got one line holding `canary.internal`, and in the `openCall` case the created desktop was destroyed.
     - The child has `safeStderr === true`.
   - Red test: `node --test --test-name-pattern "vm spawn: failure text" web/test/vm-call.test.js` fails on the pre-fix code (unknown code and transport text are copied to stderr).
   - Verify by `node --test web/test/vm-call.test.js`.
   Deps: none
   Traps: keep `close()` (`:43-54`) as it is: it must still destroy a VM that is being created and emit `close` with code 1. The existing test `vm spawn: a refused desktop is a failed child with the reason on stderr; kill ends the VM` (`web/test/vm-call.test.js:47`) must stay green. Use synthetic host names only. Run `graphify query "<question>"` before you grep or read source files.
   Skills: none

2. `web/call.js:999`, `web/test/call.test.js`: let fixed text through the own-transcription guard.
   - `:999`: log `data.toString()` when `child.safeStderr` is true or the call is not in own-transcription mode; otherwise keep `child stderr: ${data.length} bytes`.
   - Tests in `web/test/call.test.js`:
     - `VM refusal reaches the call log in audio and platform modes`: build the call manager with the real `createVmSpawn` and a fake runner whose `create` answers `{ status: 409, body: { error: 'capacity', message: 'canary.internal' } }`, with STT configured. For `listen: 'audio'` and for `listen: 'platform'`: one log event whose trimmed text is `desktop call failed: runner refused: capacity`, no event matching `/^child stderr: \d+ bytes$/`, no event holding `canary.internal`.
     - Extend `audio log events contain counts and timing but no child or STT canary text` (`:619`): the log holds exactly `child stderr: <byte length of the canary> bytes` for its pod child and still no canary text.
   - Red test: `node --test --test-name-pattern "VM refusal reaches the call log" web/test/call.test.js` fails on the pre-fix code (the audio case logs a byte count).
   - Verify by `npm --prefix web test`.
   Deps: 1
   Traps: `web/test/call.test.js` needs the workspace's node modules (`@rfactory/core`); if they are missing in the worktree, stop and report, do not record a module-load failure as the red result. Do not test `runner` instead of the child's flag: `web/server.js:970` sets `runner` and the VM spawn together, but tests pass their own spawn. Do not change the `log` branch at `web/call.js:947`: guest log lines stay byte counts in own-transcription mode. The text still goes through `logFor` (link mask and `redactor.logSafe`). Run `graphify query "<question>"` before you grep or read source files.
   Skills: none

3. `plan/2026-11-26-1-zoom-guest-calls.md` (its `## Deviations` only), graph: record the extraction (manager).
   - Add one line: step 7's third bullet was done early by `plan/2026-12-23-1-vm-refusal-reason.md`, forwarding refusal codes only and no `message` values; bullets 1 and 2 still wait for step 6.
   - Run `graphify update .`.
   - Verify by `npm --prefix web test && npm --prefix core test && npm --prefix bot test`.
   Deps: 2
   Traps: an approved plan may change only under `## Deviations`, `## Evidence` and `## Review triage`.
   Skills: none

## Post-merge

1. Lead: roll out the web image built from the merge with the next factory-gitops bump (owner OK and an agent-bus notice first). No live call is needed for this plan.
2. Lead: the 2026-11-26 Zoom plan is unchanged in what it still needs, in this order:
   - step 4: resolve `app.zoom.us` and `zoom.us`, verify two IPv4 addresses inside `zoom.cidrs` on TCP 443 from the cluster node, then the `zoom.probe` and NetworkPolicy edit;
   - step 5: rebuild and pin runner, guest and web images, then set `RFACTORY_ZOOM_CALLS=1`;
   - step 6: ONE live Zoom call with captions (owner hosts, waiting room, `?pwd=` link);
   - step 7 bullets 1 and 2: code, from the Zoom page text seen in step 6;
   - step 8: ONE live check each for own transcription, spoken "Factory, leave", host removal or meeting ended, and join-failure reasons; then the `resolveListen` default.

## Tests

- `node --test web/test/vm-call.test.js` → all pass.
- `npm --prefix web test` → all pass.
- `npm --prefix core test && npm --prefix bot test` → all pass (unchanged code, guards against drift).
- Red, on the pre-fix code: the two `--test-name-pattern` commands in steps 1 and 2 fail.

## Rollback

Revert the merge commit and re-pin the previous web image in factory-gitops. No data, runner or guest change to undo.

## Open questions

1. Show the runner's `message` for `capacity` and `bad-request`? Recommended and planned: no (intent open question 1).
2. `docs/hearing.md:49` still says the server accepts only Meet and Teams links (agy noticed). Recommended: leave it until Zoom is switched on; not part of this plan.

## Deviations

- The worktree had no `node_modules`. The coders and the red runs used `NODE_PATH` pointing at the main checkout's modules (the wave's coder brief). For the full suites the manager then ran `npm ci` in `core/`, `web/` and `bot/` inside the worktree (ignored by git).
- Step 3's check: `npm --prefix core test` passed in 1 of 3 runs. The other 2 failed one test, `version probe timeout leaves no child; next snapshot succeeds`, a timing test in `core/`, where this plan changes no file. Not fixed here.
- Step 1 marks its own errors with a small `CallFailure` class instead of a property on `Error`; the plan gave the property only as an example.

## Evidence

- 1: `node --test web/test/vm-call.test.js` → tests 11, pass 11, fail 0
- 1 red: `node --test --test-name-pattern "vm spawn: failure text" web/test/vm-call.test.js` → on the pre-fix `web/vm-call.js`: tests 2, pass 0, fail 2
- 2: `node --test web/test/call.test.js` → tests 158, pass 158, fail 0
- 2: `npm --prefix web test` → tests 760, pass 758, fail 0, skipped 2
- 2 red: `node --test --test-name-pattern "VM refusal reaches the call log" web/test/call.test.js` → on the pre-fix `web/call.js`: tests 1, pass 0, fail 1 (audio logs: `child stderr: 46 bytes`)
- 3: plan/2026-11-26-1-zoom-guest-calls.md
- 3: `graphify update .` → Code graph updated
- 3: `npm --prefix web test && npm --prefix core test && npm --prefix bot test` → web 758 of 760 pass, 0 fail; core 658 of 659 pass, 0 fail (third run; see Deviations); bot 94 of 99 pass, 0 fail, 5 skipped
- O1: `node --test --test-name-pattern "VM refusal reaches the call log" web/test/call.test.js` → tests 1, pass 1, fail 0
- O2: `node --test --test-name-pattern "vm spawn: failure text" web/test/vm-call.test.js` → tests 2, pass 2, fail 0
- O3: `node --test --test-name-pattern "audio log events contain counts" web/test/call.test.js` → tests 1, pass 1, fail 0

## Review triage

- codex r1: 2 findings
- codex r1 F1 [blocker] an unknown runner refusal (`body.error` holding exception text) was replaced by `runner refused` without the raw value reaching `errorLog`, so the operator lost the diagnostic O2 promises; the test could not tell `error` from `message` => fixed (plan/2026-12-23-1-vm-refusal-reason.md)
- codex r1 F2 the plan said "Approved spec decisions" while intent and spec are uncommitted drafts and the message policy is still listed as an open question => fixed (plan/2026-12-23-1-vm-refusal-reason.md)
- agy-diff r1: 1 finding
- agy-diff r1 F1 [blocker] the full `web`, `core` and `bot` suites that steps 2 and 3 name had not passed in the worktree (missing `node_modules`); no code, privacy or scope defect found in the diff => fixed (plan/2026-12-23-1-vm-refusal-reason.md)
