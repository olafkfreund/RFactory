---
status: approved
issue: 190
spec: spec/2026-12-23-190-captions-capture.md
tiers:
  1: "standard — a new optional callback in core/src/call/hearing.js dispatch, with a regression test in core/test/hearing.test.js; no rule change"
  2: "heavy — widens the #185 privacy gate to captions mode: a new output path for spoken text, with redaction and cap invariants (tests in web/test/call.test.js)"
  3: "light — one reader test in desktop/verify/verify.test.js plus docs/hearing.md"
reviewers:
  - agy (plan) # agent-team mode: step 2 is heavy, so the plan gets a review; Codex is out of quota until 2026-12-27 (lead's instruction)
  - agy (diff) # agent-team mode: diff review by the provider that did not implement (the manager, Claude, implements)
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - web/call.js
  - web/test/call.test.js
  - desktop/verify/verify.test.js
  - docs/hearing.md
  - graphify-out/**
  - intent/2026-12-23-190-captions-capture.md
  - spec/2026-12-23-190-captions-capture.md
  - plan/2026-12-23-190-captions-capture.md
dependencies: []
---

# Plan: show the raw caption text the hearing receives, for test projects only

Twice in captions mode, the first word after "Hey Factory," was lost: "action item for Dev…" was heard as "item for Dev…", and "share the board." as "the board.". No caption text is visible, so we cannot tell whether Meet or the hearing dropped the word. This extends #185's per-project, default-off `hearing_capture` to captions mode. A caption block that holds the wake emits one `heard` event each time it settles (the hearing's quiet-window scan), never per partial update. The event carries the block's full text and the remainder after each wake, both redacted and cut to 300 characters. Offline tests of the hearing found no code path that drops the first word, so no hearing rule changes.

Approved decisions (from the spec):

- **D1 Scan callback.** `createHearing({ …, onScan })`. The `dispatch` closure calls `onScan?.({ id, text: block.text, dispatched, remainders })` once at its end when `correctionsOnly` is false. `remainders` holds the `addressed` string of each accepted wake match, in order, empty strings included. `dispatched` is true if `onAddressed` ran in this scan.
- **D2 Gate.** `capture: !!binding && scope?.projects?.allow?.find((p) => p.id === binding.projectId)?.hearing_capture === true` (drop `selected === 'audio' &&`). `onScan` is passed only when `selected === 'platform'`.
- **D3 Redaction.** A helper `captured(text)` = `containsSpokenCredential(text, redactor) ? '[redacted]' : redactor.toModel(text).slice(0, 300)`, used by `settle()` too. If the block text is refused, every remainder is `'[redacted]'`. Otherwise each remainder is `captured(r)`.
- **D4 Event.** `{ type: 'heard', id: \`caption-${captured(String(id)).slice(0, 64)}\`, text, addressed: dispatched, remainders }`, only when `c.capture && !c.stopping && !c.closed` (a hearing quiet timer can fire after `stopCall`). The id is redacted because the bot's id is untrusted and callevents timings keep it. Not in the `current` replay list, not logged. Audio events are unchanged (no `remainders`).
- **D5 Reader.** `callevents.js` timings keep only `id` and `addressed` (already true). A test pins that `remainders` is dropped.
- **D6 Docs.** `docs/hearing.md`.
- **D7 No hearing fix.** The adjacent partial-dispatch defect ("Hey Factory, share" quiet > 1.5 s gives question "share", and the completed share is then deduped) goes to a separate issue, which the lead files.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 With the switch on, a captions call emits one `heard` event per settle of a woken caption block (not per partial), with id, redacted full text of at most 300 characters, `addressed` and redacted remainders | `web/test/call.test.js` test `hearing capture reports a settled caption block once with its remainders` | pre-merge |
| O2 With the switch absent or false, or no project, a captions call emits no `heard` event; audio `heard` events unchanged | `web/test/call.test.js` test `hearing capture is off …` and the two audio capture tests | pre-merge |
| O3 The hearing reports one scan per settle of a woken block with full text and remainders, and none for partials, own captions or unwoken blocks | `core/test/hearing.test.js` test `onScan reports one settled scan per woken caption block` | pre-merge |
| O4 `callevents.js` timings never keep a `heard` event's text or remainders; `--full` keeps them | `desktop/verify/verify.test.js` test `callevents keeps heard …` | pre-merge |
| O5 On the next live captions run on the synthetic test project, the lead reads the woken block's raw text and remainder | lead: `node desktop/verify/callevents.js <project> --full` during the run | post-merge |

## Steps

1. `core/src/call/hearing.js:54-55`: add `onScan` to the `createHearing` options. Then, in `dispatch` (`:94-148`):
   - before the `while`, add `const remainders = []; let dispatched = false;`;
   - after `addressed` is computed (`:103`), `if (accepted) remainders.push(addressed);`;
   - inside the dispatch `if` (`:124`), set `dispatched = true` just before `onAddressed(…)`;
   - after `block.slots.slice(i).forEach(invalidate);` (`:147`), `if (!correctionsOnly) onScan?.({ id, text: block.text, dispatched, remainders });`.

   Red test first in `core/test/hearing.test.js` (use its `fakeClock`): `onScan reports one settled scan per woken caption block`. With captionsMode and quiet 1500:
   - "Hey Factory," then "Hey Factory, share the board." 200 ms apart, then tick 1500 → exactly one scan `{ id, text: 'Hey Factory, share the board.', dispatched: true, remainders: ['share the board.'] }`;
   - a block "no wake here" → no scan;
   - speaker `Factory (AI)` with a wake → no scan;
   - a re-sent identical text → no new scan;
   - "Hey Factory. Hey Factory, what is next?" → remainders `['', 'what is next?']`;
   - a bare "Hey Factory," settling alone → one scan with `dispatched: false`, `remainders: ['']`;
   - a block that dispatched a card share ("Hey Factory, show FCT-12"), then a partial revision before the quiet window ends (the `correctionsOnly` path, `hearing.js:151`) → no scan until the window passes.

   → verify by `cd core && node --test --test-name-pattern='onScan' test/hearing.test.js`
   Deps: none
   Traps: run `npm ci` in `core/` and `web/` first, no `NODE_PATH`. Red run: the test fails on the unchanged hearing (no scan). Keep all current hearing tests green: `cd core && node --test test/hearing.test.js`.
   Skills: none

2. `web/call.js`:
   - (a) add `captured(text)` per D3 inside `createCallManager`, next to `settle()` (`:838`), and use it in `settle()`'s emit (`:848-849`), same output;
   - (b) at `:1029`, drop `selected === 'audio' && ` from `capture`, and fix the comment at `:1028` to "audio turns and settled caption blocks";
   - (c) in the `createHearing({ … })` call (`:1043-1048`), add `onScan: selected === 'platform' ? (scan) => { if (c.capture && !c.stopping && !c.closed) emit(…) } : undefined` per D4. The remainders are `'[redacted]'` each when `captured(scan.text) === '[redacted]'`, else `captured(r)`.

   Do not touch the `current` list at `:78` or the caption branch at `:956-958`. Red tests first in `web/test/call.test.js`, next to the #185 tests (`:3543-3598`), using `captureCall(…, { listen: 'platform' })` and `f.children[0].output({ type: 'heard', id: 'c1', speaker: 'Alice', text })`:
   - new `hearing capture reports a settled caption block once with its remainders`:
     - partial "Hey Factory," then "Hey Factory, share the board." with `f.clock.tick(200)` between, then `tick(2000)` → exactly one `{ type: 'heard', id: 'caption-c1', text: 'Hey Factory, share the board.', addressed: true, remainders: ['share the board.'] }`, and `heard` absent from `manager.current()`;
     - a block `Hey Factory, use ${SECRET} now` → `text: '[redacted]'`, `remainders: ['[redacted]']`, the secret's prefix absent from `JSON.stringify(f.events)`;
     - a long woken block → text and remainder each 300 characters;
     - a caption with id `${SECRET}` → the event id is `caption-[redacted]`.
   - new `hearing capture emits nothing for a caption that settles after the call stops`: a woken caption, then `endCall` before the quiet window ends, then `tick(2000)` → 0 `heard` events.
   - edit `hearing capture is off …`: drop the platform case from the "off" list, and add platform cases with the switch absent, false, and with no binding → 0 events. Rename it `hearing capture is off without the project switch or without a project`.

   → verify by `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js`
   Deps: 1
   Traps: the platform path needs `f.clock.tick(2000)` plus `await flush()` (the hearing timer); the question test may need a `view` so no `source failed` log appears (copy the #185 tests). Red run: the new test fails on the pre-step `web/call.js` (no event). Narrow edits only (#165/#166 touch nearby code).
   Skills: none

3. `desktop/verify/verify.test.js:71-77`: add `remainders: ['x']` to the event and assert timings mode drops it while `--full` keeps it. `docs/hearing.md:87-94`: say the switch now covers captions mode, one event per settled woken caption block, the `remainders` field, `id` `caption-…`, and unwoken caption blocks are never emitted; update the table row at `:114`. → verify by `node --test --test-name-pattern='callevents keeps heard' desktop/verify/verify.test.js`
   Deps: 2
   Traps: none
   Skills: none

## Post-merge

1. Lead: deploy as usual (gitops bump), then run a captions standup on the synthetic test project with `hearing_capture: true`, and read `node desktop/verify/callevents.js <project> --full` around the share and note turns. If the `text` lacks the word after the wake, Meet dropped it (a harness or wording workaround, separate issue). If the `text` has it and the `remainders` do not, reopen as a hearing bug. Remove the switch after.
2. Lead: file the partial-dispatch issue (D7) with the probe sequence from the spec.

## Tests

- `cd core && node --test test/hearing.test.js` → all pass
- `cd web && node --test test/call.test.js` → all pass
- `node --test desktop/verify/verify.test.js` → all pass
- final: `cd web && node --test` and `cd core && node --test` → pass (the known flaky timeout tests in `core/test/github-web.test.js` excepted)

## Rollback

Revert the PR. Projects without `hearing_capture` never saw a change. On a test project, removing the switch stops all capture.

## Deviations

- Step 2: the test `hearing capture emits nothing for a caption that settles after the call stops` passes on the pre-step code too, because that code emits no caption events at all. Its red run is a mutation instead: the `c.stopping || c.closed` guard removed from the step-2 code (see Evidence `2 red`). No plan content changed.

## Evidence

- 1 red: `cd core && node --test --test-name-pattern='onScan' test/hearing.test.js` (pre-step hearing.js) → fail 1 (`actual: []`, no scan)
- 1: `cd core && node --test --test-name-pattern='onScan' test/hearing.test.js` → pass 1, fail 0; `cd core && node --test test/hearing.test.js` → 50 pass, 0 fail
- 2 red: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` (pre-step web/call.js) → pass 4, fail 1 (`hearing capture reports a settled caption block once with its remainders`)
- 2 red: `cd web && node --test --test-name-pattern='settles after the call stops' test/call.test.js` (step-2 code with the stop guard removed) → pass 0, fail 1
- 2: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 5, fail 0
- 3: `node --test --test-name-pattern='callevents keeps heard' desktop/verify/verify.test.js` → pass 1, fail 0
- O1: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 5 (`hearing capture reports a settled caption block once with its remainders`)
- O2: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 5 (`hearing capture is off without the project switch or without a project`, both audio capture tests unchanged)
- O3: `cd core && node --test --test-name-pattern='onScan' test/hearing.test.js` → pass 1
- O4: `node --test --test-name-pattern='callevents keeps heard' desktop/verify/verify.test.js` → pass 1
- final: `cd web && node --test` → tests 971, pass 971, fail 0; `cd core && node --test` → tests 762, pass 761, fail 0, skipped 1; `node --test desktop/verify/verify.test.js` → tests 97, pass 97, fail 0

## Review triage

- agy-plan r1: 3 findings
- agy-plan r1 F1 [blocker] the `caption-<id>` id is not redacted; a credential in the bot's untrusted `msg.id` would leak, and callevents timings keep `id` => fixed (D4 and step 2: the id goes through `captured()`, plus a test with a secret id)
- agy-plan r1 F2 `onScan` emits without checking `c.stopping`/`c.closed`; a hearing quiet timer that fires after `stopCall` could emit a late event => fixed (D4 and step 2: the guard, plus a test that settles after the call stops)
- agy-plan r1 F3 test gaps: no `dispatched: false` scan, no `correctionsOnly` path, no platform case with the switch absent => fixed (step 1 and step 2 tests added)
- agy-diff r1: 0 findings (verdict READY; the test runs marked unverified because the review had no shell)
