---
status: approved
issue: 207
spec: spec/2026-12-25-207-standalone-calls.md
tiers:
  1: "heavy — security: widens which model destinations can be approved"
  2: "standard — new spoken text path, with a call-manager test"
  3: "heavy — security: startup refusals, approver gate, token isolation"
  4: "standard — page behaviour with an existing test harness"
  5: "light — documentation"
reviewers:
  - agy (diff) # independent provider for the diff; Codex is out of quota until 2026-12-27
files:
  - core/bin/rfactory-standup.js
  - core/test/cli.test.js
  - core/src/brains/claude-cli.js
  - core/test/claude-cli.test.js
  - core/src/standup.js
  - core/test/standup.test.js
  - web/call.js
  - web/test/call.test.js
  - web/server.js
  - web/test/server.test.js
  - web/public/app.js
  - web/test/app.test.js
  - README.md
  - docs/operator-guide.md
  - docs/user-guide.md
  - graphify-out/** # rebuilt by `graphify update .`
  - intent/2026-12-25-207-standalone-calls.md
  - spec/2026-12-25-207-standalone-calls.md
  - plan/2026-12-25-207-standalone-calls.md
dependencies: []
---

# Plan: calls in standalone mode (first slice)

A GitHub standalone scope with a `claude-cli` brain can hold a call. It reuses
`createCallManager` with every optional manager left `null`. Calls are started by
an approver only (standalone); the only platform change is the `unknown` prompt
field in step 3f. Out of this
slice: Codex brain, Jira/GitLab/Linear/local-git calls, desktop, shares, lookups,
writes, notes, meeting workspaces, OpenAI/Gemini providers, and any deployment or
container change. The PR says `Refs #207`, not `Closes`.

No new dependency, scope key or environment variable. Line numbers are at
2bbbf6f. Do not run `npm install` or `npm ci` in the worktree (`node_modules` is a
symlink to the main checkout). Run only the named test files.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 GitHub + claude-cli can be approved and starts with calls on | cli.test.js; server.test.js main() test | pre-merge |
| O2 only an approver from the page's origin starts a standalone call | server.test.js route test | pre-merge |
| O3 standup, next and questions answer from the snapshot, redacted | call.test.js, standup.test.js, claude-cli.test.js | pre-merge |
| O4 GitHub page shows the call panel only when calls are on | app.test.js | pre-merge |
| O5 everything else stays refused | server.test.js rejection tests | pre-merge |
| O6 a live standalone call joins and answers | live call on a real host | post-merge |

## Steps

1. `core/bin/rfactory-standup.js:35-43` (`setup`): also accept
   `!needSource && scope.source.kind === 'github' && scope.brain.kind === 'claude-cli'`.
   `standup` and `ask` stay refused for that pair. Line 58 already returns before
   any token is needed.
   Red test: `core/test/cli.test.js`, next to the `claudeScope` helper (line 122):
   `approve-destination` on a github + claude-cli scope with the fake spawn exits 0
   and prints `approved_hash:` (today exit 4, `unsupported-scope`); `standup` on
   the same scope still exits 4.
   → verify by `node --test core/test/cli.test.js`
   Deps: none
   Traps: never spawn the real `claude` in tests.
   Skills: none

2. `core/src/standup.js`: add and export `speakSnapshot(kind, snap, redactor)`.
   `kind === 'standup'`: "Repository: N done, N in progress, N blocked, N left,
   N unknown." from `snap.counts`, plus " The repository has more items than were
   read." when `snap.truncated`. `kind === 'next'`: "Next: id: title; ..." for the
   first three `snap.items` with `state === 'left'`, else "Nothing is waiting to
   start." Pass every id and title through `redactor.toModel`.
   `web/call.js`: at lines 328-329 keep `truncated: raw.truncated` in the call
   snapshot; at lines 576-592 take the `standupView`/`speakNextCards` branch only
   when `typeof c.view.standupData === 'function'`, otherwise await `snapshot(c)`,
   speak `speakSnapshot(question.kind, snap, redactor)` and emit
   `{ type: 'answer', text, snapshot: snap }`. No brain call. The existing
   `source failed` handling covers both branches.
   Red tests: `core/test/standup.test.js` (both kinds, empty `left`, truncated, a
   title holding a secret comes out redacted). `web/test/call.test.js`: give
   `setup` (line 42) an option that omits `standupData`; a spoken standup and
   "what's next" speak the counts and items and never call `brain.turn` (today:
   the SORRY line). In that case the source snapshot returns `truncated: true` and
   the spoken standup has the "more items than were read" sentence.
   → verify by `node --test core/test/standup.test.js web/test/call.test.js`
   Deps: none
   Traps: the CFactory path (with `standupData`) must be byte-for-byte the same.
   Skills: none

3. Server wiring, all in `web/server.js` unless said.
   a. `composeStandalone` (899-900): `RFACTORY_CALLS=1` is allowed only when
      `scope.source?.kind === 'github' && scope.brain?.kind === 'claude-cli'`; then
      also throw `unsupported-scope` for `writes_enabled`,
      `investigations_enabled`, `notes_enabled`, `agents` or `meeting_workspaces`.
      `shares_enabled`, `lookups_enabled`, `RFACTORY_DESKTOP=1` and every other
      source stay refused.
   b. Move the three TTS lines (1033-1036) into a small helper used by both paths.
   c. `main()` standalone branch (960-964): build `redactor = makeRedactor(secrets)`
      once; when `RFACTORY_CALLS === '1'`, build `createClaudeBrain(scope, redactor)`
      and `createCallManager({ source, brain, tts, maleTts, avatar: scope.avatar,
      listen: scope.listen, language: scope.language, redactor, scope })`. Pass
      nothing else. Pass `call` through `standaloneApp` (931-938) to `createApp`.
      Keep the `127.0.0.1` listen.
   d. `POST /api/call` (579-581): when `source.kind === 'github'` and not
      (`roles.has(email, 'approver') && sameOriginStrict(req)`), `req.resume()` and
      answer 403 `{ error: 'forbidden' }` before reading the body. DELETE and the
      platform path are unchanged.
   e. `web/call.js` (1010-1012): when `source.kind === 'github'` and
      `scope?.source?.token_env` is set, delete that variable from the bot child's
      `env`. (`bot/*.js` does not read it.) The server's own token comes from
      `source.token_file`; this only drops a CLI token exported in the same shell.
   f. `core/src/brains/claude-cli.js` (127-129, 150-152, 182-184): `...safe`
      carries `unknown`, full item objects with titles outside the untrusted
      wrapper. In all three prompts send `unknown` as ids only when present
      (the same items are already wrapped in `items`); one shared helper for the
      items/unknown mapping.
   Red tests: `web/test/server.test.js`: `composeStandalone` returns a source for
   github + claude-cli with `RFACTORY_CALLS: '1'` and rejects each of the five
   switches and `RFACTORY_DESKTOP`; with `RFACTORY_CALLS: '1'` it also throws
   `unsupported-scope` for jira, gitlab, linear and local-git with a `claude-cli`
   brain, and for github with an `ollama`, `openai-compat` or no brain; with a github source and `fakeCall()` (line
   193), member → 403, approver without `x-rfactory-action` → 403, cross-origin →
   403, approver same-origin → 202, and `start` ran once; extend the fake-MCP
   `main()` test (line 1757) with a claude-cli scope and `RFACTORY_CALLS=1`:
   `GET /api/config` shows `listen` and `source: "github"`, a member's
   `POST /api/call` is 403 (no bot or `claude` is spawned).
   `web/test/call.test.js`: the spawn env lacks the `token_env` variable for a
   github source.
   `core/test/claude-cli.test.js`: an `unknown` item with a marker title; in the
   captured stdin the marker appears only inside `content.untrusted` text.
   → verify by `node --test web/test/server.test.js web/test/call.test.js core/test/claude-cli.test.js`
   Deps: 2
   Traps: the existing refusal tests (server.test.js 1747, 1915, 2437, 2597) must
   still pass unchanged; `secrets` must be complete before `makeRedactor`; restore
   every `process.env` key a test sets (see line 1781).
   Skills: none

4. `web/public/app.js`: in `openPage` (1814-1819) keep the call panel and call
   `wireCall(doc)` when `loaded.source === 'github' && loaded.listen`; otherwise
   hide it as today. Still no `loadPanels`, review or approval lists. In
   `wireCall` (1578) add the header `'X-RFactory-Action': '1'` to the POST. A
   member who presses Join sees the existing `Failed: forbidden`.
   Red test: `web/test/app.test.js`, beside line 1032: config
   `{ source: 'github', projects: false, listen: 'auto' }` leaves the panel
   visible, Join posts `/api/call` with the header, and one events stream opens.
   The existing test without `listen` passes unchanged.
   → verify by `node --test web/test/app.test.js`
   Deps: 3
   Traps: `wireElevation` asks `/api/call/grant`, which 404s here and must leave
   `call-elevation` hidden; assert it.
   Skills: none

5. `README.md` "Without the Factories" (from line 62, including the "refuses to
   start" sentence) and the feature row at line 25; `docs/operator-guide.md`
   standalone section; `docs/user-guide.md` one short paragraph. Say: GitHub +
   `claude-cli` only; the web server reads the GitHub token from
`source.token_file` (mode 0600), not `token_env`; the `brain` block (`home`, `approved_hash`, `destination`);
   the approve-destination command; `RFACTORY_CALLS=1`; approvers start calls;
   requires `claude`, `xvfb-run`, a browser and a voice on the host; no page
   highlights with this brain; live check pending.
   → verify by `node --test core/test/readme.test.js`
   Deps: 1, 3, 4
   Traps: none
   Skills: none

Then run `graphify update .`.

## Post-merge

1. On a dev host with a GitHub scope (not p510, no cluster change): approve the
   destination, start with `RFACTORY_CALLS=1` behind the usual identity header,
   join a test meeting, ask for the standup and one question, leave. Record it in
   `README.md`'s feature row. Needs a GitHub read token the owner provides,
   in `source.token_file` (mode 0600).

## Tests

`node --test core/test/cli.test.js core/test/standup.test.js core/test/readme.test.js core/test/claude-cli.test.js web/test/call.test.js web/test/server.test.js web/test/app.test.js`
→ all pass.

## Rollback

Revert the PR. An install turns it off by unsetting `RFACTORY_CALLS`. No data or
schema change.

## Deviations

- None in outcome or design. Test-only: the step 3 route test passes the
  caller to the `listen` helper's email argument, which overrides an
  `X-Forwarded-Email` header.

## Evidence

All commands from the worktree root; each with a `timeout`.

1. Red `node --test core/test/cli.test.js`: the new test failed with
   `error: unsupported-scope`. Green: 17 pass, 0 fail.
2. Red `node --test core/test/standup.test.js web/test/call.test.js`: 197 pass,
   2 fail (`speakSnapshot is not a function`; no `answer` event). Green: 199/0.
3. Red `node --test web/test/server.test.js web/test/call.test.js
   core/test/claude-cli.test.js`: 333 pass, 7 fail; five are the new or extended
   tests (`unknown` sent as whole items; token variable present;
   `unsupported-scope` for github calls; 202 for a member), two are unrelated
   timeouts under host load (local Git listener, highlights `main()`). First
   green run: 338/2 (the test helper bug above; local Git 502 again, load
   average 117). `--test-name-pattern="standalone github|local Git listener"`
   on server.test.js: 2/0. The full web suite below passes all of them.
4. Red `node --test web/test/app.test.js`: 75 pass, 1 fail (panel hidden).
   Green: 76/0.
5. `node --test core/test/readme.test.js`: 7/0.

Full suites: `cd core && node --test` 797 tests, 796 pass, 0 fail, 1 skipped;
`cd web && node --test` 1002 tests, 1000 pass, 0 fail, 2 skipped. Then
`graphify update .`. O6 (live call) is post-merge and was not run.

## Review triage

### claude-correct r1 (NOT READY)

- medium, step 3a lacks `?.` on `source`: confirmed (server.test.js:1747 passes
  `scope: {}` with `RFACTORY_CALLS: '1'`); fixed.

### claude-secure r1 (NOT READY)

- medium, `unknown` items reach the Claude prompt unwrapped: confirmed
  (claude-cli.js:127-129, call.js:328); fixed as step 3f, also for the action
  and note prompts, which have the same spread.
- low, web server does not read `token_env`: confirmed (scope.js:512-519);
  docs, post-merge and spec now name `token_file`. Step 3e is kept as defence.

### claude-lean r1 (NOT READY)

- medium, no test proves the source and brain pair: confirmed; rejection cases
  added to step 3.
- low, `truncated` in call.js is untested: confirmed; assertion added to step 2.

### claude-correct r1 (diff review)

- low, a call answer's snapshot on a standalone page said the call chose
  highlights: confirmed (app.js `render`, reached from `handleCall`); fixed, it
  now says "Answer given in the call." CFactory text unchanged. Red
  `node --test test/app.test.js`: 70 pass, 6 fail; green 76/0.

### claude-secure r1 (diff review)

The secure review returned READY with no findings (confirmed by the lead).


- No finding was passed to this fix step.

### claude-proof r1 (diff review)

- medium, no test checks what `main()` passes to the standalone call manager:
  confirmed; the `main()` GitHub test now captures the arguments. Red with
  `scope`, `redactor` or `listen` removed from a temporary edit of server.js
  (0 pass, 1 fail each); green 1/0 with server.js restored. No code change.

- agy-diff r1: READY, 0 findings.
