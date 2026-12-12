---
status: approved
issue: 80
spec: spec/2026-12-07-80-caption-turn-completion.md
tiers:
  1: "heavy — caption replay controls whether a privileged proposal can be queued twice"
  2: "heavy — automated browser input must stay within the unique post-admission dialog"
  3: "standard — existing suite coverage and generated repository graph"
reviewers:
  - "claude (plan) — independent check of move uniqueness, scope and dialog identity"
  - "claude (diff) — fresh check of the patch against approval and browser boundaries"
files:
  - core/src/call/hearing.js
  - core/test/hearing.test.js
  - web/call.js
  - web/test/call.test.js
  - bot/run.js
  - bot/test/run.test.js
  - graphify-out/**
  - plan/2026-12-07-80-caption-turn-completion.md
dependencies: []
---

# Plan: Recover complete commands and dismiss the captions dialog in Meet

Meet captions can deliver a truncated move, then complete the same addressed slot after the quiet window. Hold the incomplete move and dispatch the first complete move once. Keep the existing action parser, project binding, hash, approval and revalidation. Keep the CFactory investigation-card guard. After admission, dismiss only a uniquely identified visible Captions and translation dialog with one safe button. Apply the existing grace period to that same dialog and button.

## Steps

1. `core/src/call/hearing.js:14,54,61–95`, `core/test/hearing.test.js:196,271,538`, `web/call.js:771,814`, `web/test/call.test.js` (action routing fixtures): pass a switch for move recovery only when the platform is `meet` and the selected listen mode is `platform`. Keep the existing `captionsMode` behavior for all platforms. Classify the addressed slot before updating dispatch history. For move recovery, hold a direct move that ends at a card key or a dangling `to`. Recognise the existing move introducers and card-key spellings within that narrow condition. Leave the quiet window unchanged and keep the fragment out of the question path and dispatch history. Mark the slot as having dispatched a move before sending its first complete move to `onAddressed`. Suppress subsequent moves in that slot, including changed key or destination. Preserve ordinary replay semantics, separate wakes and new blocks, existing caption-tolerant complete forms such as `already` for `to ready`, no-self-wake and audio input. Keep the action parser and all writer paths unchanged. Add a same-block regression for `move card fct 16` → `move card fct 161 to ready`, advancing the existing quiet clock between deliveries. Add checks for a dangling `to`, repeats, punctuation edits, changed key and destination, a new wake and block, an untouched unrelated request, non-Meet captions and own transcription. Exercise the real action manager from the call test harness with an ordinary card and a fake scoped reader, proposer and writer. Assert one pending hash-bound proposal, zero writer calls before approval, and zero proposals and writes for unresolved or out-of-scope targets. Verify with `node --test core/test/hearing.test.js web/test/call.test.js web/test/actions.test.js`. Capture a failing same-block test before changing the implementation.
   Deps: none
   Traps: Slot bookkeeping currently uses wake order and prefix comparisons. Keep existing slot-alignment regression tests and avoid changing which snapshots or speakers can wake the bot. Never turn a partial or ambiguous key into a target. Do not approve the regression proposal.

2. `bot/run.js:195–214,359,601`, `bot/test/run.test.js:128–196`: keep the existing Meet captions-only watcher and its lifecycle. Use the union of visible dialogs matched by the normalized accessible name or visible title, deduplicated by DOM element. Require exactly one dialog, then exactly one visible, enabled, recognized close or dismiss control inside it. Keep the identity of the observed dialog and button during the 2.5-second grace period. Reset the observation on a missing, ambiguous, detached or replaced candidate. Re-resolve uniqueness and verify the same DOM elements immediately before clicking a pinned button, so the click cannot retarget a replacement. Check the call is still active after asynchronous observations. Release temporary DOM handles on reset or exit. Add Chromium coverage in the existing bot test file using its fake clock and the established `RF_TEST_CHROME` test convention. Exercise visible and accessible-only title variants, both identifying the same dialog, missing/hidden/disabled and competing controls, a short-lived dialog, replaced dialog and replaced button, a pending poll at call stop, the regression for pre-admission, and the audio and non-Meet exclusions. Assert that toggles and outside controls receive no clicks. Verify with `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/run.test.js` and capture the failing accessible-only fixture before the fix.
   Deps: none
   Traps: Do not broaden the button names, use a generic page close, send Escape, or change the provider's admission or caption toggle. Only the existing watcher may perform the dismiss click. No dependency change.

3. `graphify-out/**` and this plan: after both steps, run `graphify update .` on the changed checkout. In a disposable microVM, stage the same source revision and dependencies from the existing lockfiles and run the tests below with Chromium required. Record the red and green results and fixture limits in `## Evidence`. Obtain a fresh read-only diff review before opening the PR.
   Deps: 1, 2
   Traps: Keep VM scratch inputs separate from the repo, clean up the VM, and report fixture evidence separately from hosted acceptance. Preserve the existing issue's in-call approval boundary.

## Tests

- `node --test core/test/hearing.test.js core/test/actions.test.js core/test/claude-cli.test.js web/test/call.test.js web/test/actions.test.js web/test/investigations.test.js`
- `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/*.test.js`
- Confirm the focused red checks fail on the original code for their intended assertions, and the final microVM runs pass with no Chromium skips.

## Post-merge

1. With separate authorisation for the hosted release and acceptance run, use a project-bound Meet captions call. Check a spoken repository alias, a move of an ordinary disposable card through to one pending proposal, and the board-share request. Leave all proposals unapproved. Observe the captions dialog after admission if it appears, otherwise mark it unobserved. Do not count a fixture result as that live check.

## Rollback

Revert the implementation commits together. No schemas, dependencies or external action contracts change. A hosted rollback requires separate authorisation under #80.

## Deviations

None yet.

## Evidence

- 1 red: `node --test --test-name-pattern='Meet captions recover|Chromium dismisses' core/test/hearing.test.js bot/test/run.test.js` → the original hearing path dispatched `move card fct 16` before the complete caption.
- 1: `node --test core/test/hearing.test.js web/test/call.test.js web/test/actions.test.js` → included in the passing microVM suite. The complete caption made one pending proposal, and the simulated writer saw zero calls.
- 2 red: `node --test --test-name-pattern='Meet captions recover|Chromium dismisses' core/test/hearing.test.js bot/test/run.test.js` → with Chromium required, the original watcher left the accessible-name-only dialog visible.
- 2: `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/*.test.js` → included in the passing microVM suite, including dialog and control replacement, ambiguity, and stop behavior.
- 3: `graphify update .` → rebuilt the tracked graph. The combined hearing, actions, call, investigations, and bot suites in `rf-80-build-dec07` passed 364 checks with zero failures or skips. No hosted call was used.

## Review triage

- claude-plan r1: not obtained (timed_out)

Manager check: `web/call.js:771,814` has the platform at hearing initialisation and uses the existing captions flag for all providers. Step 1 now gates recovery separately and requires a non-Meet regression.

- claude-diff r1: 4 findings
- claude-diff r1 F1 Chromium fixture is skipped unless RF_TEST_CHROME is set => rejected: the approved check requires real Chromium in the microVM and follows the existing bot suite convention. A CI workflow change is outside this plan.
- claude-diff r1 F2 Other incomplete phrasings can still dispatch => rejected: the exception is deliberately limited to the move forms covered by this spec. The parser and prior behavior still apply to other phrases.
- claude-diff r1 F3 Stop does not await disposal of the retained browser handles => rejected: stop initiates disposal synchronously and closes the browser host. Waiting for a page RPC could delay call termination. The in-flight regression checks that the watcher cannot restart after stop.
- claude-diff r1 F4 Predecessor intent and spec are outside the implementation file list => rejected: they are the linked workflow artifacts, with their separate approval commits. All implementation files are listed.

Claude Opus (medium) returned READY and independently reran the red regressions and all 364 focused checks locally. The reviewer did not verify the microVM, generated graph, or hosted Meet. The microVM result and graph rebuild are recorded above. Hosted Meet acceptance remains pending.
