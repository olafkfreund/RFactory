---
status: approved
issue: 153
coders:
  1: codex # Independent: test-only, passes its own check alone; small tricky logic goes to Codex by team routing.
tiers:
  1: "standard — new test-helper logic in two test files, with a red and a green regression run; no production change"
reviewers:
  - codex (plan) # Plan reviewer by team policy; its r1 findings are carried below.
  - agy (diff) # Did not implement; checks that every timeout test still proves the child is gone and reaches its named stage.
files:
  - core/test/github-web.test.js
  - core/test/fake-github-mcp.js
  - graphify-out/**
  - plan/2026-12-23-153-github-web-timeout-race.md
dependencies: []
---

# Plan: Make the github-web timeout tests independent of child start-up time

## Why

Four tests in `core/test/github-web.test.js` fail in about half of the full core+web runs with `ENOENT … <name>.pid` (issue #153): `version probe timeout leaves no child; next snapshot succeeds` and the `handshake`, `listTools` and `list_issues` cases of `… timeout stops child; next snapshot succeeds`.

Root cause, in the tests, not in the sources:

- The tests learn the child's pid from a file the child writes. The fake (`core/test/fake-github-mcp.js:9`) writes it inside `run()`, after node has started and three MCP SDK modules are loaded.
- The tests' time budget runs out before the child has necessarily run any JavaScript: `probeMs: 200` (`github-web.test.js:118`) is armed right after the probe is spawned, and `timeoutMs: 400` (`:77`) starts before the probe and covers both the probe and the server child.
- On a loaded machine the child is killed before it writes the file, so `gone()` (`:65-72`) throws `ENOENT` at `:66`.

Reproduced without load: delaying node start-up by 300 ms makes exactly these four tests fail (red command under Tests). With no delay the file passes 9 of 9.

Two weaker spots in the same tests, found on the way:

- In the three stage cases the probe child and the server child write the same pid file. `gone()` can read the pid of the probe, which has already exited, and pass without checking the server child.
- Under load the 400 ms can run out before the child reaches the stage the test is named after, so the test checks an earlier stage.

The sources behaved correctly in every run: each spawned child ended with exit 0 or `SIGTERM`. Codex and agy both read `connect()` (`core/src/sources/github.js:12-42`) and `read()` (`core/src/sources/github-web.js:6-32`) and found no leak.

## Proposed outcome

- **O1.** `core/test/github-web.test.js` passes when both fake children (the probe and the server) start 300 ms and 1000 ms late, and with no delay.
- **O2.** The github-web timeout tests pass in 10 full-suite runs in a row (`node --test core/test/*.test.js web/test/*.test.js`) on a machine under CPU load, with no test retried.
- **O3.** Each stage case proves that the fake reached the named stage before the deadline fired, and that both children (the `--version` probe, then `stdio`) have exited.

## Design

Test-only, two files. No file under `core/src/` changes. If a test cannot pass against the current sources, that is a bug report for the lead, not a reason to change the sources in this plan.

1. **Learn the children from the parent, not from a file.** A helper `trackChildren(t)` wraps `ChildProcess.prototype.spawn` with `t.mock.method` for one test. Both `execFile` (the probe) and the SDK's `StdioClientTransport` (the server) go through it. For each child it records `spawnargs.slice(1)` and a promise that settles on `'exit'` or `'error'`, registered inside the wrapper so an early exit is not missed. `gone(pidFile)` is replaced by a wait for every tracked child's exit.
2. **Fire the deadline when the stage is reached.** The fake writes a marker file (`config.hangFile`) when it enters the hang in `handshake`, `listTools` or a tool call. The stage test captures the one `setTimeout` that `read()` arms synchronously (`github-web.js:8`), restores the real `setTimeout`, waits for the marker, then calls the captured callback. The deadline path in the sources is unchanged; only its clock is the test's. The real clock stays covered by `failed read and deadline close the connection` (`github-web.test.js:44-55`).
3. **The marker must win, and the child is always cleaned up.** The test races the marker against the snapshot promise and fails if the snapshot settles first. Firing the deadline and waiting for the children's exit happen in `finally`, so a failed wait leaves no fake running.
4. **The version test keeps its real 200 ms probe timeout.** It has one child and no stage, so parent-side tracking is enough.
5. **Waits are guards, not sleeps.** Each wait ends on an event (child exit, marker file, rejected close) and has an upper bound that fails the test with a clear message. The exit guard is 10 s: the SDK's `close()` waits 2 s after ending stdin before `SIGTERM` and 2 s more before `SIGKILL` (`core/node_modules/@modelcontextprotocol/sdk/dist/cjs/client/stdio.js`), and the handshake case took 2013 ms in the prototype. The old guard was 3 s.
6. **A start-up delay knob for the regression check.** `NODE_OPTIONS` reaches only the probe: the SDK starts the server child with an allow-listed environment. So `fakeBin()` reads `RF_TEST_CHILD_DELAY_MS` in the test process and, when it is set, writes an `Atomics.wait` of that length as the first statement of the generated script. Both children then start late. Unset, the generated script is as today.

A prototype of 1 and 2 passed with 0 ms and 500 ms probe delay, with the spawn sequence `['--version', 'stdio']` in all three stage cases.

Alternatives rejected:

- Longer `probeMs` and `timeoutMs`: the issue rules it out, and the race stays.
- Writing the pid file earlier in the fake: the window shrinks to node start-up but stays.
- Treating a missing pid file as "no child": the test would then prove nothing when the child was slow.
- `t.mock.timers` for the deadline: it would also fake the SDK's 2 s shutdown timers, and the hung child would never be killed.
- A `signal` or clock option on `createGithubSource`: a production change for a test.
- Parent-side tracking only, with the real 400 ms (agy's choice): it removes the `ENOENT`, but under load all three stage cases can pass after killing only the probe.

Risks:

- `ChildProcess.prototype.spawn` is not a documented contract. If a Node or SDK change bypasses it, the spawn-sequence assertions fail visibly instead of passing empty.
- The stage test relies on `read()` arming its deadline synchronously with the global `setTimeout`. The test asserts that exactly one timer with `ms === 400` was captured, so a change there fails with that message.
- `web/test/server.test.js:1600-1606` uses the fake's `pidFile`. The fake keeps `pidFile` unchanged.
- The O2 run loads the shared host and slows the sibling teams while it runs.

Suggestions asked on 2026-12-23 (agent-mcp runs `8cbbe057` Codex, `73fe9705` agy):

- **Codex:** root cause confirmed, no leak in the sources. Track children from the parent; keep the stage coverage by letting the fake signal the hang and firing the deadline from the test; keep the real 200 ms in the version test; scope the hook with `t.mock.method`; assert the spawn sequence; in the rejecting-close test wait for the rejection itself, because child `'close'` can follow `'exit'`; give the exit guard room for the SDK's two 2 s waits. All taken.
- **agy:** root cause confirmed, no leak in the sources; noted the old 3 s guard had about 1 s of headroom over the SDK's 2 s grace. Recommended the test-only slice without a deterministic stage. Taken: listeners registered inside the spawn wrapper, an `'error'` listener, a cleared guard timer, restore on failure, spawn-count assertions. Not taken: leaving the stage to chance (Codex's point above), and dropping `pidFile` from the fake (the web test uses it).

Open questions, each with the answer this plan uses:

- **How much load, and who runs the O2 check?** One busy loop per core for the length of the 10 runs, started by the manager in phase 2 after a note on the agent bus. The lead may move the run to a quiet moment of the wave; it stays a pre-merge check either way.
- **Another test fails under that load. Does it block?** No. The issue's acceptance is about the github-web timeout tests. Other failures are reported by name for a new issue.
- **Should the fake lose `pidFile`?** No: `web/test/server.test.js` uses it without a timeout race.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 `core/test/github-web.test.js` passes when both fake children start 300 ms and 1000 ms late, and with no delay | the three green commands under Tests, each `# fail 0` | pre-merge |
| O2 the github-web timeout tests pass in 10 full-suite runs in a row on a machine under CPU load, with no test retried | the load loop under Tests prints `green 10/10` with the load average of each run | pre-merge |
| O3 each stage case proves that the fake reached the named stage before the deadline fired, and that both children have exited | the stage cases assert that the marker won, the spawn sequence `['--version', 'stdio']` and every child's exit; shown by the green commands | pre-merge |

## Steps

1. `core/test/fake-github-mcp.js:8-23` and `core/test/github-web.test.js:57-122`: make the timeout tests independent of child start-up time → verify by the three green commands under Tests, after the red command has failed on the unchanged files.
   - `fake-github-mcp.js`: when `config.hangFile` is set, write it (empty) just before each of the three server hangs: `handshake` (`:16`), `listTools` (`:19`) and the tool call (`:23`). Leave `pidFile` (`:9`) and the `version` hang (`:11`) as they are.
   - `github-web.test.js`, `fakeBin()` (`:60-64`): when `RF_TEST_CHILD_DELAY_MS` is a positive number, put `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, <ms>);` before the `require(…).run(…)` line of the generated script.
   - `github-web.test.js`, helpers (replace `gone()`, `:65-72`):
     - `trackChildren(t)`: wrap `ChildProcess.prototype.spawn` with `t.mock.method`; call the original with the same `this` and arguments and return its result; push `{ args: this.spawnargs.slice(1), exited }`, where `exited` settles on `'exit'` or `'error'` and is created inside the wrapper.
     - `within(ms, message, promise)`: race the promise against a timer that rejects with `message`; clear the timer in `finally`.
     - `allExited(children)`: `within(10000, 'child still running', Promise.all(children.map((c) => c.exited)))`.
   - Stage cases (`:74-83`): pass `hangFile` instead of `pidFile`.
     - Capture the deadline with `t.mock.method(globalThis, 'setTimeout', …)` around the synchronous `bad.snapshot()` call and restore it at once. Assert one captured timer with `ms === 400`.
     - Turn the snapshot promise into its outcome (`.then(() => 'resolved', (e) => e)`), so it never rejects unhandled.
     - In `try`: race the marker file (a poll that stops when the test ends) against that outcome, within 20 s, and assert that the marker won.
     - In `finally`: call the captured callback, await the outcome, await `allExited`.
     - After it: assert the outcome is an error matching `/source-timeout/` and `children.map((c) => c.args[0])` equals `['--version', 'stdio']`. Keep the follow-up `good.snapshot()`.
   - `already aborted signal starts no child` (`:85-91`): assert that no child was tracked, in place of the pid-file check.
   - `abort swallows a rejecting transport close` (`:93-113`): track children; let the patched `close` resolve a promise when it throws; after `controller.abort()` await `allExited` and that promise (within 10 s) in place of `gone()` plus one `setImmediate`. Assert two tracked children.
   - `version probe timeout …` (`:115-122`): keep `probeMs: 200` and the `e.killed && e.signal === 'SIGTERM'` check; await `allExited`; assert the spawn sequence is `['--version']`. Keep the follow-up snapshot.
   - No `pidFile` is left in `github-web.test.js`.

   Deps: none
   Traps: run `npm ci` in `core/` first (git-ignored; do not use `NODE_PATH`). Nothing is committed between steps, so take the red run on a scratch copy or before editing. Do not change `core/src/`. Do not raise `probeMs` or `timeoutMs`. Tests in one file run in sequence, so one spawn wrapper is live at a time; keep it per test. The tests need a writable `os.tmpdir()`. `graphify-out/graph.json` exists: run `graphify query "<question>"` before grepping or reading sources, and `graphify update .` after the edit. Do not stage, commit or push.
   Skills: none

## Post-merge

1. Lead: none needed beyond the merge. `Closes #153` in the PR is right once O1 to O3 are in `## Evidence`; with O2 open the PR says `Refs #153`.

## Tests

Run in `core/` after `npm ci`.

- Red, on the unchanged files (here `NODE_OPTIONS` is enough: a late probe already fails all four): `NODE_OPTIONS='--import=data:text/javascript,Atomics.wait(new%20Int32Array(new%20SharedArrayBuffer(4)),0,0,300)' node --test --test-reporter=tap test/github-web.test.js` → `# pass 5`, `# fail 4` (tests 4, 5, 6 and 9, `ENOENT … .pid`). Seen on `ecd3ea6` on this host; record the count seen in the phase 2 run.
- Green: `node --test --test-reporter=tap test/github-web.test.js` → `# fail 0`.
- Green: `RF_TEST_CHILD_DELAY_MS=300 node --test --test-reporter=tap test/github-web.test.js` → `# fail 0`.
- Green: `RF_TEST_CHILD_DELAY_MS=1000 node --test --test-reporter=tap test/github-web.test.js` → `# fail 0`.
- `git diff --stat origin/main -- core/src` → empty.

O2, from the repo root after `npm ci` in `core/` and `web/`, after a note on the agent bus. It runs in a subshell, keeps each run's output, stops at the first failed run, and counts a run only when the four timeout tests ran and passed:

```sh
(
  export RF_TEST_CHROME=$(readlink -f "$(command -v chromium)")
  out=$(mktemp -d); names='timeout stops child|version probe timeout'
  for c in $(seq "$(nproc)"); do node -e 'for(;;);' & done
  trap 'kill $(jobs -p) 2>/dev/null' EXIT
  for i in $(seq 10); do
    node --test --test-reporter=tap core/test/*.test.js web/test/*.test.js > "$out/run-$i.tap" 2>&1
    [ "$(grep -cE "^ok .*($names)" "$out/run-$i.tap")" = 4 ] && ! grep -qE "^not ok .*($names)" "$out/run-$i.tap" \
      || { echo "run $i failed: $out/run-$i.tap"; exit 1; }
    echo "run $i ok, load $(cut -d' ' -f1 /proc/loadavg), other failures: $(grep -cE '^not ok' "$out/run-$i.tap")"
  done
  echo "green 10/10"
)
```

→ `green 10/10`, each run's load average above the core count. Other tests that fail under the load are reported by name; they are not this plan's to fix.

## Rollback

Revert the commit. Only two test files change, so nothing in production moves.

## Deviations

- The check `git diff --stat origin/main -- core/src` is no longer empty, because `origin/main` moved to `0c2b79c` (#160) after the branch was cut. The check was run against the merge base `ecd3ea6` and against `HEAD` instead.
- After the agy diff review the manager added one guard to the stage cases: the wait for the snapshot outcome in `finally` is wrapped in `within(10000, …)` (agy-diff r1 F2).

## Evidence

- 1 red: `NODE_OPTIONS='--import=data:text/javascript,Atomics.wait(new%20Int32Array(new%20SharedArrayBuffer(4)),0,0,300)' node --test --test-reporter=tap test/github-web.test.js` → `# pass 5`, `# fail 4` on the unchanged files at `adfdac8` (tests 4, 5, 6 and 9)
- 1: `node --test --test-reporter=tap test/github-web.test.js` → `# pass 9`, `# fail 0`
- 1: `RF_TEST_CHILD_DELAY_MS=300 node --test --test-reporter=tap test/github-web.test.js` → `# pass 9`, `# fail 0`
- 1: `RF_TEST_CHILD_DELAY_MS=1000 node --test --test-reporter=tap test/github-web.test.js` → `# pass 9`, `# fail 0`
- 1: `git diff --stat ecd3ea6 -- core/src` → empty
- 1: `node --test --test-reporter=tap core/test/*.test.js web/test/*.test.js` → `# tests 1545`, `# pass 1544`, `# fail 0`, `# skipped 1`, once, without added load (load average 21), before the F2 guard was added
- O1: `RF_TEST_CHILD_DELAY_MS=1000 node --test --test-reporter=tap test/github-web.test.js` → `# pass 9`, `# fail 0` (and the 0 ms and 300 ms runs above)
- O3: `RF_TEST_CHILD_DELAY_MS=300 node --test --test-reporter=tap test/github-web.test.js` → `# pass 9`, `# fail 0`; the stage cases assert the marker, the exits and `['--version', 'stdio']` at `core/test/github-web.test.js`
- 1: `node --test --test-reporter=tap core/test/*.test.js web/test/*.test.js` → `# tests 1545`, `# pass 1544`, `# fail 0`, `# skipped 1`, once, without added load (load average 14), after the F2 guard was added
- O2: `bash o2.sh` (the O2 loop under Tests, with a 2 h timeout on each busy loop) → `green 10/10` on p620 with 128 busy loops; the four timeout tests passed in every run; 1-minute load average per run 72, 125, 137, 144, 149, 152, 154, 157, 161, 183 (runs 1 and 2 are below 128 only because the average was still rising; the loops ran from the start)
- O2: other failures under that load, all in `core/test/redact.test.js` and none without load: `hostile windows finish within 200 ms` (10 of 10 runs), `review round 4` (9), `review round 2` (7), `review round 5` (4)

## Review triage

- codex-plan r1: 4 findings
- codex-plan r1 F1 [blocker] O2 replaced the issue's loaded machine with a 300 ms start-up delay and left real load optional after merge => fixed (plan/2026-12-23-153-github-web-timeout-race.md)
- codex-plan r1 F2 [blocker] The O1 commands did not delay the stdio child, because the SDK does not pass NODE_OPTIONS to it => fixed (plan/2026-12-23-153-github-web-timeout-race.md)
- codex-plan r1 F3 A failed marker wait left the fake running, and racing assert.rejects did not prove the marker won => fixed (plan/2026-12-23-153-github-web-timeout-race.md)
- codex-plan r1 F4 The full-suite loop inherited n, threw away the output, and could skip the browser test => fixed (plan/2026-12-23-153-github-web-timeout-race.md)
- agy-diff r1: 2 findings
- agy-diff r1 F1 [blocker] The plan's Evidence was empty, so the red, green and O2 runs were unverified in a review without a shell => fixed (plan/2026-12-23-153-github-web-timeout-race.md)
- agy-diff r1 F2 In the stage cases' finally, the wait for the snapshot outcome had no guard and could hang if no deadline was captured => fixed (core/test/github-web.test.js)
