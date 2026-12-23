---
status: approved
issue: 156
spec: spec/2026-12-23-156-investigation-presend-check.md
coders:
  1: codex  # Named by the owner's wave brief; heavy, independent (Deps: none), with its own red-to-green check in one core test file.
  2: codex  # Named by the owner's wave brief; the same coder keeps its context of the writer contract from step 1, and agy stays free as the diff reviewer that did not implement.
tiers:
  1: "heavy — concurrency: a send guard in the shared CFactory writer, with a red writer test"
  2: "heavy — concurrency: stop, call-end and dispatch races in the investigation manager, with red manager tests"
reviewers:
  - codex (plan)  # Checks the plan against the #125 pre-send check it copies and the manager's stop paths before coding.
  - agy (diff)  # Did not implement; checks the race orders, the record states and the unchanged after-send paths in the diff.
files:
  - core/src/sinks/cfactory-write.js
  - core/test/cfactory-write.test.js
  - web/investigations.js
  - web/call.js  # one line: pass isLive to investigations.startCall for every call
  - web/test/investigations.test.js
  - web/test/call.test.js  # the unbound-call test compares the startCall arguments
  - web/test/agents.test.js  # only the fixture that compares the writer's full argument list
  - docs/user-guide.md  # only if it states what happens to an investigation when the call ends
  - intent/2026-12-23-156-investigation-presend-check.md
  - spec/2026-12-23-156-investigation-presend-check.md
  - plan/2026-12-23-156-investigation-presend-check.md
  - graphify-out/**  # generated index refresh after code changes
dependencies: []
---

# Plan: Send no investigation request after the call ended

An approved investigation sends a card request and then a run request to CFactory's writer. Today the manager checks validity before calling the writer, but the writer waits up to 10 s for its connection and then sends unchecked, so a call that ends during the wait still gets a request. This plan adds a synchronous check directly before each of the two sends, for spoken and agent-proposed investigations, and records a call end before the run request as `expired`. No new switch, route, scope or dependency.

Decisions carried from the spec:

- **Writer check:** `invoke(name, args, checkBeforeSend)` in `core/src/sinks/cfactory-write.js` runs the check inside the existing `getClient().then(...)` callback, after the `expired` test and directly before `c.callTool(...)`, with no `await` between check and send. A check that throws or returns anything but `true` makes `invoke` return `{ error: 'not-sent' }`: no `callTool`, no connection reset (`connected` stays), no reply parsing. `createInvestigationCard(request, repositoryId, checkBeforeSend)` and `investigate(cardKey, fields, checkBeforeSend)` pass it on. `renewLease` and `stopInvestigation` take no check. Without a check, `invoke` behaves as today.
- **Manager check:** in `start()`, each of the two writer calls gets a closure returning `valid(entry, token) && (!entry.isLive || entry.isLive() === true)`, which catches its own errors as `false`. Two local flags per call: `refused` (it answered false) and `began` (it answered true, so the send follows in the same turn). The manager decides from the flags and never reads `not-sent` from the reply.
- **Dispatching starts at the send:** the run-request closure, when it passes, does what `start()` does today at `:425-427` before calling the writer: `entry.dispatching = true`, `entry.dispatchedAt = now()`, `note(entry, 'starting')`. Those three lines move into the closure. While the writer connects, the entry is not dispatching.
- **After the card request:** if `refused`, `finish(entry, 'expired', 'call ended before sending')` and return, before the existing stale-token return. A throw keeps today's outer `catch`.
- **After the run request, returned or thrown:** if `began`, today's paths unchanged (`unconfirmed()` on a throw or a missing run id; a late run of a stopped entry is stopped and polled). If not `began`, nothing was sent: `finish(entry, 'expired', 'call ended before sending')` when `refused`, otherwise `finish(entry, 'failed', 'start failed')`. Never `unconfirmed()` here: `dispatchedAt` is not set. `finish()` ignores a second call, so an entry that `stopEntry()` already finished is left alone.
- **`stopEntry`:** in its last branch (no unconfirmed start, no run id), when `!entry.dispatching` and the reason is `call-ended`, finish as `expired` with reason `call ended before sending`, not `stopped`. Other reasons keep `stopped` with their reason. The `stopping` row before it stays. Because dispatching now starts at the send, this branch also covers the run request's connection wait: the slot is free at once.
- **Spoken liveness:** `request()` stores `isLive: target?.isLive` on the entry. `web/call.js:1060` passes `{ ...target, isLive: () => isLive(c) }` for every call, also with no project target. No predicate (a manager started with `startCall(n)` alone) means the generation and token check only.
- **Unchanged:** every path after a request was sent (late-run Stop, `unconfirmed()`, polling, lease), recovery, `web/actions-record.js`, `web/public/app.js`.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 If the call is no longer live when the writer would send the card request or the run request, the request is not sent, for spoken and agent-proposed investigations | `node --test --test-name-pattern='pre-send check' core/test/cfactory-write.test.js` and `node --test --test-name-pattern='call ended before sending' web/test/investigations.test.js` | pre-merge |
| O2 Such an investigation has exactly one final record row `expired` with reason `call ended before sending`, and its slot is free at once with no uncertain state, poll or lease | `node --test --test-name-pattern='call ended before sending' web/test/investigations.test.js` | pre-merge |
| O3 A Stop or the 30-minute limit during the connection wait sends nothing and is recorded `stopped` with its own reason | `node --test --test-name-pattern='stop before sending' web/test/investigations.test.js` | pre-merge |
| O4 After a request was sent, behaviour is unchanged, and lease and Stop requests are never held back | `node --test web/test/investigations.test.js core/test/cfactory-write.test.js` with the existing after-send tests unedited | pre-merge |
| O5 A spoken proposal carries the call's isLive predicate, cannot be approved once its call is stopping, and a call without a project supplies the predicate | `node --test --test-name-pattern='spoken investigation follows the live call' web/test/investigations.test.js web/test/call.test.js` | pre-merge |

## Steps

1. `core/src/sinks/cfactory-write.js:63-71` (`invoke`) and `:108-110` (the two investigation methods), `core/test/cfactory-write.test.js` (after the timeout test that ends at `:332`): add the `checkBeforeSend` parameter as decided above. Tests, all named with `pre-send check`: (a) red: hold `connectClient` unresolved, call `createInvestigationCard` and `investigate` with a check that is true at the call and false when the connection is released before the timeout; assert zero `callTool` calls and the result `{ error: 'not-sent' }`; (b) a throwing check gives the same; (c) the next request with a passing check sends once and `connectClient` was called once in total; (d) `renewLease` and `stopInvestigation` send with no check; (e) the existing `investigation writes` tests pass unedited → verify by `cd core && node --test test/cfactory-write.test.js`
   Red test: `cd core && node --test --test-name-pattern='pre-send check' test/cfactory-write.test.js` against the pre-step source fails at (a) with one `callTool` call.
   Deps: none
   Traps: run `(cd core && npm ci) && (cd web && npm ci)` first and never set `NODE_PATH`; nothing is committed between steps, so keep a scratch copy of the pre-step `cfactory-write.js` for the red run; do not touch `apply()` or its own `checkBeforeSend`; the check must be synchronous and the last statement before `callTool`; do not route the refusal through the `catch` that clears `connected`; `graphify-out/graph.json` exists, so run `graphify query "<question>"` before grepping or reading source.
   Skills: none

2. `web/investigations.js` (`request()` entry at `:334`, `start()` at `:419-433`, `stopEntry()` at `:287-290`), `web/call.js:1060`, `web/test/investigations.test.js`, `web/test/call.test.js` (`:1372` and the `isLive` test near `:2328`), `web/test/agents.test.js:537`: apply the manager decisions above. The test fake writer in `setup()` gets a gate option per method and calls its last argument the way the real writer does (after the gate, directly before counting the send; a refusal returns `{ error: 'not-sent' }` and counts nothing). Tests:
   - `call ended before sending` (red): a matrix over spoken and agent-proposed entries, the card gate and the run gate, and both orders (the target's `isLive()` turns false with no `endCall()`; `endCall()` runs while the writer waits). Assert the exact sends (none at the card gate, only the card at the run gate), one final row `expired` with reason `call ended before sending`, and no `uncertain` row and no `record`, `state` or `lease` call afterwards. In the `endCall()` order, assert `list().running === null` while the writer gate is still closed; then finish the gate three ways (release it, reject it, advance past the writer's timeout) and assert no later row and no poll. Include the pre-dispatch case with no writer call in flight (call end right after approval).
   - `stop before sending`: manual Stop while the writer waits at each gate, and the lifetime timer at the run gate: nothing more is sent, final row `stopped` with its reason, never `expired`, asserted while the gate is still closed and unchanged after the gate rejects; the manual Stop answers `Investigation stopped.`. A gate that rejects in a live call with no stop (a failed connection) ends `failed: start failed` with no `uncertain` row and no poll.
   - `spoken investigation follows the live call`: a spoken proposal whose target `isLive()` turned false answers 409 at approval and expires; a manager started without a target still proposes, approves and runs; in `call.test.js`, a call without a project passes a target whose `isLive()` is true in the call and false once `stop()` begins.
   - Existing after-send tests stay unedited. The existing tests whose fake writer rejects or returns no run id (`:236`, `:428-470`) must stay `uncertain`: their fake calls the check first, so the send began. If an existing test asserts `stopped` / `call-ended` for a call end before the run request, change it to `expired` and list each such edit in the hand-back (the `ending === 'call end'` case at `:220` asserts only publication and the Stop count, so it should need none).
   → verify by `cd web && node --test test/investigations.test.js test/call.test.js test/agents.test.js test/agent-tools.test.js`
   Red test: `cd web && node --test --test-name-pattern='call ended before sending' test/investigations.test.js` against the pre-step `web/investigations.js` (with the new test file) fails: the card or run request is counted and the final row is `stopped` (Codex's plan-review probe saw one forbidden send and `stopped call-ended` at each gate).
   Deps: 1
   Traps: the same install and red-run rules as step 1; set `RF_TEST_CHROME=$(readlink -f $(command -v chromium))` if a browser test runs; the timeout tests in `core/test/github-web.test.js` are flaky on main and are not this task; do not import `cfactory-write.js` into `web/investigations.js` (`web/server.js:737` loads it lazily); `finish()` must stay the only place that frees the slot; do not set `dispatching` around card creation; every fake writer that reaches `start()` (also in `web/test/call.test.js` and `web/test/agents.test.js`) must call its last argument as the real writer does, or a good start ends as `failed`; check `docs/user-guide.md` for a sentence on investigations and call end and correct it only if it now reads wrong; `graphify-out/graph.json` exists, so run `graphify query "<question>"` before grepping or reading source.
   Skills: none

## Post-merge

1. Lead: release the web image and bump factory-gitops (merges only push images). No setting changes.
2. Lead: no live check is planned. The race needs a call to end inside a 10-second connection wait, which a live call cannot hit on purpose. The next live investigation that is stopped by a call end should show `expired: call ended before sending` or today's `stopped` after a sent run; either is correct.

## Tests

A fresh worktree has no dependencies: run `(cd core && npm ci) && (cd web && npm ci)` first and see `node --test web/test/investigations.test.js` pass on the unchanged code before collecting red evidence.

| Command | Expected |
|---|---|
| `cd core && node --test --test-name-pattern='pre-send check' test/cfactory-write.test.js` | Red before step 1 (one `callTool`), then green. |
| `cd web && node --test --test-name-pattern='call ended before sending' test/investigations.test.js` | Red before step 2, then green. |
| `cd web && node --test --test-name-pattern='stop before sending' test/investigations.test.js` | Green after step 2. |
| `cd web && node --test --test-name-pattern='spoken investigation follows the live call' test/investigations.test.js test/call.test.js` | Green after step 2. |
| `node --test core/test/*.test.js web/test/*.test.js` | Full suites pass, apart from the known flaky `github-web` timeout tests. |
| `graphify update .` | The manager refreshes the generated index after code changes. |

## Rollback

Revert the PR and release the previous web image. Nothing is migrated. Record rows written meanwhile use the existing state `expired` with a new reason text, which older code shows as it is.

## Open questions

1. A call end before the run request is `expired` in every case, also when `endCall()` noticed it: yes (the issue asks for it; one rule to audit).
2. A manual Stop during the connection wait also sends nothing and stays `stopped`: yes.
3. A switch: no. The change only removes requests.
4. A connection that fails at the run request in a live call is recorded `failed: start failed` at once, no longer `uncertain`: yes. Nothing was sent, so there is nothing to wait for; a failure after the send began stays `uncertain`.
5. An exported `NOT_SENT` sentinel, as Codex and agy both suggested: no. The manager's own flag needs no import of the lazily loaded writer module and cannot be forged by a reply.

## Deviations

- Step 2, after the agy diff review (F1): the run request's check tests validity and liveness a second time after it has written the dispatch row, because a listener of that row can stop the investigation or end the call before the send. When the send did not begin and a Stop other than a call end is waiting on the entry, it finishes `stopped` with that Stop's reason (the decision "After the run request" named only `expired` and `failed`). Done by the manager, with two tests named `stop before sending: … from a listener of the dispatch row`.
- Step 1: the coder used the unchanged source at HEAD for its red run, not a scratch copy. The manager repeated the red runs of both steps against scratch copies of the pre-step sources.

## Evidence

- 1: `cd core && node --test test/cfactory-write.test.js` → tests 36, pass 36, fail 0
- 1 red: `cd core && node --test --test-name-pattern='pre-send check' test/cfactory-write.test.js` → tests 4, pass 1, fail 3 on the pre-step `cfactory-write.js` (both delayed requests and the throwing check sent once)
- 2: `cd web && node --test test/investigations.test.js test/call.test.js test/agents.test.js test/agent-tools.test.js` → tests 316, pass 316, fail 0 (before the review fix; 318 with its two tests)
- 2 red: `cd web && node --test --test-name-pattern='call ended before sending' test/investigations.test.js` → tests 17, pass 0, fail 17 on the pre-step `investigations.js` and `call.js`
- 2 red: `cd web && node --test --test-name-pattern='from a listener of the dispatch row' test/investigations.test.js` → tests 2, pass 0, fail 2 before the review fix
- 2: `node --test core/test/*.test.js web/test/*.test.js` → tests 1575, pass 1574, fail 0, skipped 1
- O1: `cd core && node --test --test-name-pattern='pre-send check' test/cfactory-write.test.js` → tests 4, pass 4, fail 0
- O1: `cd web && node --test --test-name-pattern='call ended before sending' test/investigations.test.js test/call.test.js` → tests 18, pass 18, fail 0
- O2: `cd web && node --test --test-name-pattern='call ended before sending' test/investigations.test.js test/call.test.js` → tests 18, pass 18, fail 0
- O3: `cd web && node --test --test-name-pattern='stop before sending' test/investigations.test.js` → tests 6, pass 6, fail 0
- O4: `node --test core/test/*.test.js web/test/*.test.js` → tests 1575, pass 1574, fail 0, skipped 1 (existing after-send tests unedited)
- O5: `cd web && node --test --test-name-pattern='spoken investigation follows the live call' test/investigations.test.js test/call.test.js` → tests 3, pass 3, fail 0

## Review triage

- codex-plan r1: 3 findings
- codex-plan r1 F1 [blocker] A run-request connection that times out or rejects before the check runs ends `uncertain` and holds the slot, and loses a manual or lifetime stop reason, because `dispatching` was set before the writer call => fixed (plan/2026-12-23-156-investigation-presend-check.md)
- codex-plan r1 F2 The reason-specific Stop answer cannot be reached: `finish()` removes the slot before `stop()` reaches line 517 => fixed (plan/2026-12-23-156-investigation-presend-check.md)
- codex-plan r1 F3 Two test anchors were wrong: `investigations.test.js:220` has no `stopped` assertion to change, and the new writer tests go after `cfactory-write.test.js:332` => fixed (plan/2026-12-23-156-investigation-presend-check.md)
- agy-diff r1: 2 findings
- agy-diff r1 F1 A listener of the dispatch row that stops the investigation or ends the call runs inside the pre-send check, after its liveness test, so the run request was still sent => fixed (web/investigations.js)
- agy-diff r1 F2 `## Evidence` was empty and the reviewer could not run the tests => fixed (plan/2026-12-23-156-investigation-presend-check.md)
