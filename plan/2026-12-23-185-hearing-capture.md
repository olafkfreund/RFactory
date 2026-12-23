---
status: approved
issue: 185
spec: spec/2026-12-23-185-hearing-capture.md
tiers:
  1: "standard — new scope-entry validation in core/src/scope.js, with regression tests in core/test/scope.test.js"
  2: "heavy — a new output path for spoken text: the privacy gate and credential redaction are security invariants (tests in web/test/call.test.js)"
  3: "light — two fields in callevents.js timings filter plus docs, with the existing verify.test.js"
reviewers:
  - agy (plan) # agent-team mode: step 2 is heavy, so the plan gets a review; Codex is out of quota until 2026-12-27 (lead's instruction)
  - agy (diff) # agent-team mode: diff review by the provider that did not implement (the manager, Claude, implements)
files:
  - core/src/scope.js
  - core/test/scope.test.js
  - web/call.js
  - web/test/call.test.js
  - desktop/verify/callevents.js
  - desktop/verify/verify.test.js
  - docs/hearing.md
  - graphify-out/**
  - intent/2026-12-23-185-hearing-capture.md
  - spec/2026-12-23-185-hearing-capture.md
  - plan/2026-12-23-185-hearing-capture.md
dependencies: []
---

# Plan: show what the bot heard in an audio call, for test projects only

In audio-mode standups the follow-up "Hey Factory, and which of those is the oldest?" becomes one STT turn but never a question, and audio mode logs no text, so nobody can see what was transcribed. This adds a per-project, default-off scope switch `hearing_capture`. With it on, an audio call emits one `heard` event per settled STT turn on the call event stream: turn id, redacted text cut to 300 characters, and whether the hearing addressed it. No audio is stored, nothing is logged, nothing is replayed. The fix itself is deferred: the next live run decides it.

Approved decisions (from the spec):

- **D1 Switch.** Optional boolean `hearing_capture` on a `projects.allow` entry. Non-boolean → `invalid-projects`. Absent = off. No environment variable.
- **D2 Where.** `c.capture = selected === 'audio' && !!binding && scope?.projects?.allow?.find((p) => p.id === binding.projectId)?.hearing_capture === true`, set in `start()`. Platform-caption calls and calls with no project never capture.
- **D3 Addressed flag.** The `onAddressed` lambda sets `c.lastAddressed = item.id` before `addressed(c, item)`. `settle()` clears it, calls `heard(..., settled: true)` (dispatches synchronously, `hearing.js:149`), then `addressed = c.lastAddressed === id`.
- **D4 Event.** After `heard()`, when `c.capture`: `emit({ type: 'heard', id, text, addressed })`, `text` = `'[redacted]'` if `containsSpokenCredential(text, redactor)`, else `redactor.toModel(text).slice(0, 300)` (cut after redaction).
- **D5 Not kept.** `heard` stays out of the `current` replay list (`web/call.js:78`) and is not logged. The page ignores it (unchanged).
- **D6 Reader.** `callevents.js` timings keep `id` and boolean `addressed`, never `text`.
- **D7 Docs.** A short section in `docs/hearing.md`.
- **D8 Fix deferred.** No hearing rule change. Recommended follow-up if the live text starts "factory and …": an audio-only wake for a turn starting "factory" + "and"/question word, with a false-wake guard. Option (b), a harness lead-in, is not recommended: it hides a problem a real person hits.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 With `hearing_capture: true` on the call's project, an audio call emits one `heard` event per settled STT turn with id, redacted text of at most 300 characters and `addressed` | `web/test/call.test.js` tests `hearing capture …` | pre-merge |
| O2 With the switch absent or false, in platform calls and in calls with no project, no `heard` event; no audio stored | `web/test/call.test.js` test `hearing capture is off …`; the rest of `web/test/call.test.js` unchanged | pre-merge |
| O3 A non-boolean `hearing_capture` fails the scope load with `invalid-projects` | `core/test/scope.test.js` test `hearing_capture …` | pre-merge |
| O4 `callevents.js` timings keep a `heard` event's id and `addressed`, never its text; `--full` keeps the text | `desktop/verify/verify.test.js` test `callevents keeps heard …` | pre-merge |
| O5 On the next live audio standup on the synthetic test project, the lead reads the follow-up's text and `addressed` flag | lead: `callevents.js <project> --full` during the run | post-merge |

## Steps

1. `core/src/scope.js:282-286`: add `'hearing_capture'` to the allowed `projects.allow` keys, and throw `invalid-projects` when an entry has the key with a non-boolean value (inside the same `allow.every` check, or one line after it). `core/test/scope.test.js`: new test `hearing_capture is an optional boolean on a project entry`: `'true'` and `1` → `invalid-projects`; `true` and `false` load and keep the value. → verify by `cd core && node --test --test-name-pattern='hearing_capture' test/scope.test.js`
   Deps: none
   Traps: run `npm ci` in `core/` and `web/` first, no `NODE_PATH`; the id regex at `scope.js:285` means test ids must be `repo:<n>` or a UUID; copy an existing projects fixture (around `scope.test.js:1227`).
   Skills: none

2. `web/call.js`: (a) in the `c = { … }` object of `start()` (`web/call.js:1013-1026`) add `capture` per D2 and `lastAddressed: null`; (b) the `onAddressed` lambda at `web/call.js:1042` becomes `(item) => { c.lastAddressed = item.id; addressed(c, item); }`; (c) `settle()` (`web/call.js:842-846`): inside `if (text)`, set `c.lastAddressed = null` before `c.hearing.heard(…)`, keep the id in a `const id = \`audio-${turn.segments[0].seg}\``, and after `heard` emit per D4 when `c.capture`. Do not add `heard` to the `current` list at `web/call.js:78`. Red tests first in `web/test/call.test.js`, next to the audio tests near line 612, using `setup({ stt, extra: { scope: { projects: { allow: [{ id: 'project', hearing_capture: true }] } }, redactor: makeRedactor(['<synthetic secret>']) } })` and `manager.start(link, { listen: 'audio', binding: { projectId: 'project', name: 'Project', repositories: [] }, view: { snapshot: async () => f.snapshot } })` (the `view` avoids a `source failed` log from the answer path):
   - `hearing capture reports each audio turn and whether it was addressed`: turns "Hey Factory, what changed?" → `{ type: 'heard', id: 'audio-0', text, addressed: true }` and "factory and which of those is the oldest?" → `addressed: false`, no question; `heard` absent from `manager.current()`.
   - `hearing capture redacts and bounds the text`: a 400-character turn → `text.length === 300`; a short turn containing the synthetic secret → `text === '[redacted]'`; a turn whose secret starts at character 295 (straddling the cut) → `text === '[redacted]'`, which pins redaction before the cut.
   - `hearing capture is off without the project switch`: switch absent, `hearing_capture: false`, no binding, and platform mode with `hearing_capture: true` on the bound project and a `heard` caption → zero `heard` events, and the question for "Hey Factory, what changed?" still arrives.
   Record the red run (the first two fail: no `heard` event) before the production edit, from a scratch copy of the pre-step `web/call.js` if needed. → verify by `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js`
   Deps: 1 (the scope key is valid; the call test does not load the scope file, so it can run alone)
   Traps: other wave-9 teams edit `web/call.js` (#165, #166): touch only `settle()`, the `onAddressed` lambda and the `c` object; `heard()` dispatches synchronously only for `settled: true` blocks; a credential check must happen before cutting to 300; the audio helper is `audio(seg, …)` in the test file and `flush()` settles STT promises; `f.clock.tick(1000)` ends a turn's quiet window.
   Skills: none

3. `desktop/verify/callevents.js` `filter()` (lines 18-43): add `else if (event.type === 'heard') { out.id = event.id; if (typeof event.addressed === 'boolean') out.addressed = event.addressed; }`. `desktop/verify/verify.test.js`: new test `callevents keeps heard id and addressed but never text` (timings: `{received_at, type, id, addressed}`, no `text`; `full: true` keeps `text`). `docs/hearing.md`: section "Seeing what the bot heard (test projects only)": the switch, audio mode only, the event fields, redaction and 300-character cut, not replayed or logged, no audio kept, read with `node desktop/verify/callevents.js <project> --full`, and never enable it on a project with real people. → verify by `cd desktop/verify && node --test --test-name-pattern='callevents' verify.test.js`
   Deps: none
   Traps: timings mode must stay text-free (header comment line 2-3 of `callevents.js`).
   Skills: none

## Post-merge

1. The lead gets the owner's deployment approval, announces on the agent bus, adds `"hearing_capture": true` to the synthetic test project's `projects.allow` entry in the scope file only (factory-gitops bump), deploys, and checks the service starts (a bad value fails the scope load with `invalid-projects`).
2. The lead runs the next live audio standup on that project with `callevents.js <project> --full` and records the follow-up's `heard` text and `addressed` flag on #185 (O5). If the text starts "factory and …", open the follow-up for the D8 wake rule; otherwise report what the text shows.
3. When the evidence is in, the lead removes `hearing_capture` from the scope file again.

## Tests

- `cd core && node --test --test-name-pattern='hearing_capture' test/scope.test.js` → pass.
- `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → 3 pass.
- `cd desktop/verify && node --test --test-name-pattern='callevents' verify.test.js` → pass.
- Final: `cd web && node --test`, `cd core && node --test` → no new failures (the `core/test/github-web.test.js` timeout tests are known flaky).

## Rollback

Remove `hearing_capture` from the scope file and redeploy: no event is emitted. Or revert the merge; the scope key is then rejected again, so remove it from the scope file first.

## Deviations

- Step 2 test fixture: the plan's "400-character turn" is 414 characters of words (`'the build is fine '.repeat(23)`), and the straddling secret follows 294 characters of words. A single 300+ character letter run is itself flagged by `containsSpokenCredential` (`BASE64_WINDOW`, `core/src/redact.js:33`), which is the correct, conservative behaviour, but it would hide the cut and the ordering under test. No production change.
- Diff review input: `origin/main` moved during the task (wave 10), so `.review/diff.patch` is `git diff $(git merge-base origin/main HEAD)` of the working tree (branch point 02d403d), not `git diff origin/main`, which would show wave 10's changes reversed.

## Evidence

- 1 red: `cd core && node --test --test-name-pattern='hearing_capture' test/scope.test.js` → ✖ hearing_capture is an optional boolean on a project entry (Error: invalid-projects); pass 0, fail 1
- 1: `cd core && node --test --test-name-pattern='hearing_capture' test/scope.test.js` → pass 1, fail 0
- 2 red: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 1, fail 2 (reports … addressed, redacts and bounds: actual `[]`, no heard event; the switch-off test passes before and after)
- 2: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 3, fail 0
- 2 mutation: cutting to 300 before the credential check in `web/call.js` → `--test-name-pattern='redacts and bounds'` pass 0, fail 1; restored code → pass 3, fail 0
- 3: `cd desktop/verify && node --test --test-name-pattern='callevents' verify.test.js` → pass 11, fail 0
- 3: `cd desktop/verify && node --test verify.test.js` → tests 91, pass 91, fail 0
- O1: `cd web && node --test --test-name-pattern='hearing capture' test/call.test.js` → pass 3, fail 0 (reports each turn and addressed; redacts and bounds)
- O2: `cd web && node --test test/call.test.js` → tests 180, pass 180, fail 0 (includes `hearing capture is off without the project switch, without a project, and in platform mode`)
- O3: `cd core && node --test --test-name-pattern='hearing_capture' test/scope.test.js` → pass 1, fail 0
- O4: `cd desktop/verify && node --test --test-name-pattern='callevents' verify.test.js` → pass 11, fail 0
- final: `cd core && node --test` → tests 749, pass 748, fail 0, skipped 1
- final: `cd web && node --test` → tests 940, pass 938, fail 0, skipped 2
- graphify: `graphify update .` → Code graph updated

## Review triage

- agy-plan r1: 3 findings
- agy-plan r1 F1 the redaction test does not pin "redact before the 300-character cut" unless a secret straddles character 300 => fixed (step 2 test adds a secret starting at character 295)
- agy-plan r1 F2 the platform-mode off case should have `hearing_capture: true` on the bound project, to prove platform mode alone suppresses `heard` => fixed (step 2 test)
- agy-plan r1 F3 the test start omits `view`, so the answer path logs `source failed` => fixed (step 2 test passes `view: { snapshot }`)
- agy-diff r1: 2 findings
- agy-diff r1 F1 [blocker] the straddling-secret case used `'b'.repeat(295)`, which is flagged as a credential by itself, so a cut-before-redact mutation would still pass => fixed (fixture now uses 294 characters of words; the mutation run fails the test, see Evidence "2 mutation")
- agy-diff r1 F2 `## Evidence` is empty => fixed (Evidence filled)
