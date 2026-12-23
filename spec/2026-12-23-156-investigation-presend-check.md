---
status: approved
issue: 156
intent: intent/2026-12-23-156-investigation-presend-check.md
---

# Spec: Send no investigation request after the call ended

## Design

**1. The writer takes a pre-send check** (`core/src/sinks/cfactory-write.js`).
`invoke(name, args, checkBeforeSend)` runs the check inside the existing `getClient().then(...)` callback, after the `expired` timeout test and directly before `c.callTool(...)`, with no `await` between them. This is where `apply()` already runs its own `checkBeforeSend` for card actions (lines 151-157, from #125). If the check throws or returns anything but `true`, `invoke` returns `{ error: 'not-sent' }`: no `callTool`, no connection reset, no reply parsing. `createInvestigationCard(request, repositoryId, checkBeforeSend)` and `investigate(cardKey, fields, checkBeforeSend)` pass it through. `renewLease` and `stopInvestigation` take no check.

**2. The manager supplies the check, and "dispatching" starts at the send** (`web/investigations.js`, `start()`).
For each of the two writer calls, `start()` builds a closure that returns `valid(entry, token) && (!entry.isLive || entry.isLive() === true)` and catches its own errors as `false`. It keeps two local flags: `refused` (the closure answered false) and `began` (it answered true, so the writer sends in the same turn). The manager decides from these flags, never from the reply, so a CFactory reply cannot fake a refusal.

The run-request closure also does, when it passes, what `start()` does today before calling the writer (lines 425-427): `entry.dispatching = true`, `entry.dispatchedAt = now()` and `note(entry, 'starting')`. So `dispatching` is true only from the moment the request really goes out. While the writer is still connecting, `stopEntry()` sees an entry that is not dispatching and finishes it at once (decision 3); the check then fails on `valid()` and nothing is sent.

After each writer call, whether it returned or threw:

- card request, `refused`: `finish(entry, 'expired', 'call ended before sending')` and return, before the existing stale-token return. A throw keeps today's path (the outer `catch`: `failed`, `start failed`, or nothing when the entry is already finished or stopping).
- run request, `began`: today's paths unchanged (a throw or a missing run id is `unconfirmed()`, a late run of a stopped entry is stopped and polled).
- run request, not `began`: nothing was sent, so there is no uncertainty. `finish(entry, 'expired', 'call ended before sending')` when `refused`, otherwise `finish(entry, 'failed', 'start failed')` (the connection failed or timed out while the call was live). `unconfirmed()` must not run here: `dispatchedAt` is not set.

`finish()` already frees the slot, clears the timers and ignores a second call, so an entry that `stopEntry()` finished first is not recorded twice.

**3. A call end before the run request is `expired` everywhere** (`stopEntry()`).
In the branch for an entry with no run id, no unconfirmed start and no dispatch in flight, a stop with the reason `call-ended` finishes the entry as `expired` with the reason `call ended before sending`, not as `stopped`. A card may already exist at that point; the reason speaks of the run request, which was not sent. Other stop reasons (manual, lifetime) keep `stopped` with their reason. The `stopping` row written just before it stays as it is: it is not a final row. With decision 2 this branch now also covers the connection wait of the run request, so the slot is free at once and a manual Stop answers `Investigation stopped.` without waiting for the writer.

**4. Spoken proposals carry the call's liveness** (`web/investigations.js`, `web/call.js`).
`request()` stores `isLive: target?.isLive` on the entry, as `requestAgent()` already stores its predicate. `approve()` already refuses an entry whose `isLive()` is false (line 486). `web/call.js:1060` passes `{ ...target, isLive: () => isLive(c) }` to `investigations.startCall` for every call, with or without a project target. The manager reads `target?.view` and `target?.binding` with optional chaining already, so a target that holds only `isLive` is safe. A manager started without a target (unit tests, `startCall(1)`) has no predicate and falls back to the generation and token check.

No change is needed in `web/actions-record.js:97-98` (`expired` is not an unfinished state), `web/public/app.js` (the panel shows state and reason and hides Stop for `expired`), or `web/call.js:89-92` (speech is suppressed while the call is stopping).

**Advice taken (2026-12-23).** Codex and agy both confirmed the slice: one PR, no switch, the check directly before `callTool`, lease and Stop unchecked, `isLive` on spoken entries and passed for unbound calls. Taken from Codex: `expired` decided in `stopEntry`'s existing branch, the reason worded for the run request because a card may exist, only a call end becomes `expired`, and a manual-Stop-before-send test. Taken from agy: the check wrapped so a throwing check fails closed without resetting the connection, and a call-level test that an unbound call supplies the predicate. Not taken: an exported `NOT_SENT` sentinel (both; see below), agy's extra check before connecting, agy's `dispatching` flag around card creation, and a reason-specific Stop answer (after the plan review no Stop can reach an `expired` slot entry: `finish()` removes it from the slots first, and `stop()` answers 409 at line 515).

**Plan review (Codex, 2026-12-23).** The first draft kept `dispatching` true during the connection wait. Codex showed that a connection that fails or times out before the check runs then ends as `uncertain` and holds the slot. Decision 2 is the answer: the manager tells "waiting to send" from "send began" at the check.

## Alternatives rejected

- **An exported `NOT_SENT` sentinel compared by identity.** `web/investigations.js` would have to load `cfactory-write.js`, which `web/server.js:737` loads lazily because it pulls in the MCP client. The manager's own flag needs no import and cannot be forged either.
- **Checking only in the manager, before calling the writer.** That is today's code. It cannot see a call that ends during the connection wait.
- **Setting `dispatching` around card creation so `stopEntry` waits for it.** It makes every Stop during card creation wait up to 10 seconds for the writer and adds a new "card returned while stopping" path. Deciding `expired` in `stopEntry` gives the same record with one changed line.
- **A second check before connecting.** It only saves a connection attempt. The manager already checks `valid()` before each writer call.
- **A new switch.** The change removes requests; it adds no capability.

## Risks

- **The call ends during `callTool`, after the check passed.** Unavoidable at the wire. The existing path handles it: a returned run id is stopped and polled, a missing one is `uncertain` and polled.
- **An existing record state changes.** A call end before the run request was `stopped: call-ended` and becomes `expired: call ended before sending`. Readers of the record that count `stopped` rows see fewer. No stored row is rewritten.
- **A restart between the `starting` row and the `expired` row.** `dispatched_at` is written before the writer is called, so recovery cannot tell that nothing was sent. It behaves as today: it asks the card and frees the slot when CFactory shows no run. Conservative, not wrong.
- **A connection failure at the run request changes its record.** Today it is `uncertain` until the card shows no run. Now the manager knows nothing was sent and records `failed: start failed` at once. A failure after the send began is still `uncertain`.
- **`dispatched_at` is written later**, at the send and not before the writer is called. It is more exact; the grace and the run limit count from it as before, and recovery already falls back to the row's own time when it is missing.
- **A fake writer that never calls the check** would leave `began` false and end a successful start as `failed`. Every test writer that reaches `start()` must call its last argument as the real writer does.
- **A check that wrongly refuses** would block every investigation. It is built from `valid()` and the call's `isLive`, both already used at approval; the tests cover the passing path for spoken, agent and target-less managers.
- **Test fixtures that compare the writer's full argument list** (`web/test/investigations.test.js:164`, `:205`, `web/test/agents.test.js:537`) change with the new last argument.

## Verification

- O1: writer test, red on today's code: hold `connectClient`, start `createInvestigationCard` and `investigate` with a check that turns false, release the connection before the timeout, assert zero `callTool` calls and `{ error: 'not-sent' }`; a throwing check gives the same; the next request with a passing check sends once on the same connection. Manager tests: liveness turns false while the fake writer waits, for card and run request, spoken and agent-proposed: no send is counted.
- O2: manager tests for both orders (liveness false before `endCall()`, and `endCall()` first), at the card gate and at the run gate: one final row `expired` with the reason, no `uncertain` row, no `record`, `state` or `lease` call after it. In the `endCall()` order, `list().running === null` is asserted while the writer gate is still closed; the gate is then released, rejected or timed out, and no further row or poll follows.
- O3: manager test: manual Stop while the fake writer waits at each gate: nothing sent, final row `stopped` with reason `manual`, asserted while the gate is still closed, and unchanged after the gate rejects. The same for the lifetime timer at the run gate. A connection failure at the run gate in a live call ends `failed: start failed` with no poll.
- O4: the existing after-send tests pass unedited (`a rejected investigate is uncertain…`, `a Stop on an unconfirmed start…`, the late-run Stop tests); the writer test shows `renewLease` and `stopInvestigation` sending with no check.
- O5: manager test: a spoken proposal whose target `isLive()` turned false is refused at approval with 409 and expires. Call test: `investigations.startCall` receives an `isLive` predicate on a call without a project, true in the call and false as soon as `stop()` begins.
