---
status: approved
issue: 208
spec: spec/2026-12-25-208-standalone-writes.md
tiers:
  1: "heavy — loads a write credential and opens a scope gate"
  2: "heavy — the only code that changes GitHub or GitLab"
  3: "heavy — approval and send-once path, shared with CFactory writes"
  4: "heavy — authentication, cross-origin checks and route gates"
  5: "standard — page form and card text, with tests"
  6: "light — documentation with an existing check"
  7: "light — graph rebuild and test run"
files:
  - plan/2026-12-25-208-standalone-writes.md
  - core/src/scope.js
  - core/src/sinks/source-write.js
  - web/actions.js
  - web/server.js
  - web/public/app.js
  - web/public/index.html
  - README.md
  - docs/operator-guide.md
  - core/test/scope.test.js
  - core/test/source-write.test.js
  - web/test/actions.test.js
  - web/test/server.test.js
  - web/test/app.test.js
  - graphify-out/**        # rebuilt after the code change
dependencies: []
reviewers:
  - agy-plan   # heavy plan needs an outside review; Codex is out of quota until 2026-12-27
  - agy-diff   # a provider other than the implementer
---

# Plan: approved writes to the source in standalone mode

No `coders:`: the steps are sequential and stay with the manager.

## Approved decisions

(Effective when this plan is approved.)

- GitHub and GitLab only. Jira, Linear, local git stay read-only (follow-up issue).
- Operations, exactly: `issue_create{title,body}`, `issue_comment{number,body}`,
  `issue_close{number}`, `issue_reopen{number}`. No labels, edits, assignees,
  board moves, merge or delete.
- On only with `writes_enabled: true`, `RFACTORY_WRITES=on` and
  `source.write_token_file`, `source.write_origin`, `source.write_identities`
  (approver email, lower case, to GitHub login or numeric GitLab user id).
- Authority: operator-declared identity map plus a live permission read at the
  source before each send (not OAuth linking).
- Proposals come from a page form, approvers only. No brain, no CLI.
- The writer reads and writes with the write token; read sources are untouched.
- `number` is a positive safe integer; anything else is refused before any request.
- Text: trimmed first, and the trimmed text is what is frozen and sent. Title
  1-200, body and comment at most 4000 (comment not empty). Must pass
  `previewableText` and `redactor.logSafe(v) === v`. Refuse any `\p{Cf}`,
  `\p{Zl}`, `\p{Zp}` and any `\p{Cc}` except newline and tab in body and comment
  (none in a title), and any line matching `^\s*\/` (GitLab quick actions).
- Reuse `createActionManager`; `writes` never retried; unconfirmed is `uncertain`.
- Propose, approve, reject require `Origin === source.write_origin` as well as
  `sameOrigin` (DNS rebinding could otherwise set `X-Forwarded-Email`).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 writes off changes nothing | scope.test.js, server.test.js | pre-merge |
| O2 propose and approve on the page | server.test.js, app.test.js | pre-merge |
| O3 re-check, authority, send once | source-write.test.js, actions.test.js | pre-merge |
| O4 separate credential never exposed | scope.test.js, server.test.js | pre-merge |
| O5 documented | core/test/readme.test.js and diff review | pre-merge |
| O6 real comment appears once | owner's live check on a throwaway repository | post-merge |

## Steps

For every step: write the named test first, see it fail, then change the code.
Run tests from `core/` or `web/`. Never run `npm ci` or `npm install` in the
worktree (`node_modules` may be a link to the main checkout).

1. `core/src/scope.js` and `core/test/scope.test.js`.
   - Lines 224-227: let `gitlab` pass `writes_enabled` (keep refusing its other switches; `jira`, `linear`, `local-git` unchanged).
   - `validateGitlab` (line 100) allows the three new source keys; line 512 allows `writes_enabled` for `github`.
   - One function for both kinds, run only when `writes_enabled`: all three fields present and well formed, else `invalid-scope`; `write_origin` equals `new URL(x).origin` and is http(s); identities are non-empty, keys lower-case emails, GitHub values `^[A-Za-z0-9-]{1,39}$`, GitLab positive safe integers. GitHub also refuses `projects`, `agents`, `investigations_enabled`, `notes_enabled` when writes are on.
   - Read the token with `readTokenFile(file, 'github-write' | 'gitlab-write')`. Refuse `source-write-credential-reuse` when its inode equals the read `token_file`'s or its value equals the read token.
   - Near lines 532-548: push it to `secrets` after the read token and before `readSummaryKey`; set `extras.sourceWriteToken`.
   - Red test: a GitHub scope with writes on and the three fields loads (today `invalid-scope`); cases for each missing field, mode 0640, same file, same value, writes off with a missing write file (loads), and the token redacted by `makeRedactor(secrets)`.
   - Check: `node --test test/scope.test.js`.
   Deps: none
   Traps: the existing tests that expect `invalid-scope` for standalone `writes_enabled` without the fields must still pass.
   Skills: none
2. New `core/src/sinks/source-write.js` and `core/test/source-write.test.js`. Model on `core/src/sinks/jira-write.js`.
   - `validateSourceOp(input, redactor)` returns `{ action, args }` frozen or null, by the rules above; refuse unknown keys. `number` must satisfy `Number.isSafeInteger(n) && n > 0`.
   - `createSourceWriter({ kind, owner, repo, project, token, fetch, timeoutMs })` returns `read(number)` and `apply(action, args, { updated_at, identity }, isLive)`.
   - Fixed origins `https://api.github.com` and `https://gitlab.com/api/v4/projects/<encodeURIComponent(project)>`; `redirect: 'error'`; `AbortSignal.timeout`; bounded reply via `boundedJson` from `../sources/github-read.js`. GitHub headers `Authorization: Bearer`, `Accept: application/vnd.github+json`; GitLab `PRIVATE-TOKEN`.
   - `read` repeats the `number` check before building the URL (fetch would normalise `..` into another repository) and requires the reply's `number`/`iid` to equal it.
   - `read`: `GET issues/{n}` returns `{ number, title, state: 'open'|'closed', updated_at }`; GitHub reply with `pull_request` throws `source-write-not-issue`. GitLab state `opened` maps to `open`, number is `iid`.
   - `apply`, in order: permission (GitHub `GET collaborators/{login}/permission`, `permission` `admin` or `write`; GitLab `GET members/all/{id}`, `state: 'active'`, `access_level >= 20`) else `refused`; except for create, `read` again and `expired` if `updated_at` or required state differs; `isLive()` else `expired`; then one request: GitHub `POST issues`, `POST issues/{n}/comments`, `PATCH issues/{n} {state}`; GitLab `POST issues {title, description}`, `POST issues/{iid}/notes {body}`, `PUT issues/{iid} {state_event}`.
   - Result `{ outcome, detail, url? }`. Failures before the send are `refused` or `expired`. After it: `done` only on a matching reply (201 with number and title, or id and body; 200 with the new state); 400, 401, 403, 404, 410, 422, 429 give `failed`; anything else, including a throw, `uncertain`. `detail` is fixed text plus the status, never the reply body or token.
   - Check the two permission endpoints and the reply fields against current GitHub and GitLab docs while writing the fake; record any difference under Deviations.
   - Red test: with a fake `fetch`, each operation on both kinds sends exactly one write; no permission, changed `updated_at`, pull request and dead `isLive` send none; timeout gives `uncertain` with one write; quick-action and credential-shaped text are refused, as are U+200B and U+E0041; a multi-line body passes and surrounding spaces are trimmed; a `number` that is a string, a path, 0, negative or a float sends no request; a reply for another issue number throws.
   - Check: `node --test test/source-write.test.js`.
   Deps: none
   Traps: GitLab `body` and `description` treat `/...` lines as commands.
   Skills: none
3. `web/actions.js` and `web/test/actions.test.js`.
   - `createActionManager` (line 100) takes `sourceWriter = null`.
   - `submitSource(input, email)`: needs `enabled`, `scope.writes_enabled`, approver role; `validateSourceOp`; for a numbered op `sourceWriter.read`, refusing close of closed and reopen of open (409). `issue_title` is source text: replace `[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]` with U+FFFD before freezing. Payload: `{ id, action, origin: 'page', source_kind, repository_path, args, issue_title, issue_updated_at, effects: { stages: [], startsWork: false, text }, proposed_by, proposed_at, expires_at }`, frozen; end with `enqueue(payload, generation, {})`. Export it only when `sourceWriter` is set.
   - `description` (line 336): `payload.source_kind ? effects.text : ...`.
   - `approve` (line 619): before the claim, if `source_kind` and `scope.source.write_identities[email.toLowerCase()]` is missing, return 403 and leave it pending. After the `jiraOperation` block inside the `try`, a `source_kind` branch: if not already `state`, call `sourceWriter.apply(action, args, { updated_at, identity }, () => live(entry) && roles.has(email, 'approver'))`, map a throw to `uncertain`, accept only `done|failed|refused|expired|uncertain`, `finish`, and return (409 for refused and expired).
   - Red test: approve sends once, a second approve sends nothing; wrong hash, non-approver, unmapped approver, expired, and a failing `record.append` send nothing; `recover()` turns an `executing` source row into `uncertain`; a bidi override in the read title is replaced in the payload; CFactory tests unchanged.
   - Check: `node --test test/actions.test.js`.
   Deps: 2
   Traps: the payload must have no `kind` field (`record.unfinished()` skips it) and no `operation` field (treated as Jira by `preview`, `visible`, `isJira`).
   Skills: none
4. `web/server.js` and `web/test/server.test.js`.
   - `composeStandalone` (lines 899-911): allow `writes_enabled` for `gitlab`; other refusals unchanged.
   - `standaloneApp` (line 931) takes new parameters `sourceWriteToken` and `sourceFetch` (both passed to `createSourceWriter`; `main()` passes `extras.sourceWriteToken`) and becomes async: when `scope.writes_enabled`, build `createRecord({ dir: env.RFACTORY_ACTIONS_DIR || ACTIONS_DIR, redactor })`, `createSourceWriter`, `createActionManager({ sourceWriter, record, redactor, scope, roles, enabled: true })`, `await actions.recover()`, and pass `actions` to `createApp`. Update the caller at lines 960-964 and the three calls in `server.test.js` (about lines 2989-3027).
   - Restricted gate (lines 282-283): also allow `GET /api/actions`, `POST /api/actions` and `POST /api/actions/<id>/(approve|reject)` when `actions?.submitSource`.
   - New route before the decision route: `POST /api/actions` when `actions?.submitSource`; require no `Authorization`, `sameOrigin`, `Origin === scope.source.write_origin`, approver; `readJson(req, 32768)`.
   - Decision route (line 470): when `actions?.submitSource`, require the same Origin equality.
   - `/api/config` (line 313): add `writes: true` when `actions?.submitSource`.
   - Red test: standalone GitLab and GitHub with writes on: propose 202, list, approve sends one fake write through `sourceFetch` carrying the write token, not the read token; wrong or absent Origin, a foreign Origin whose Host matches it (rebinding), member, and CLI-style request are 403; writes off gives 404 and no record directory; the write token appears in no reply or record file.
   - Check: `node --test test/server.test.js`.
   Deps: 1, 3
   Traps: the server listens on 127.0.0.1 only; keep it so. CFactory mode must not require `write_origin`.
   Skills: none
5. `web/public/index.html`, `web/public/app.js`, `web/test/app.test.js`.
   - In `#actions`, a hidden labelled form `#propose`: operation select, issue number, title, body textarea, submit; show only the fields the operation uses.
   - `openPage` source branch: when `loaded.writes`, set `storeOf(doc).writes = true`, then `loadActions(doc)` and `setInterval(() => loadActions(doc), 30000)` (no `postCallOnly`, which drops source actions). Nothing else from `loadPanels`.
   - `renderActions` (line 579): `#actions` stays visible when `store.writes`, even with no actions; `#propose` is shown when `store.writes && store.canApprove`.
   - `decide` (line 603): when `a.source_kind`, `await loadActions(doc)` so the card moves to history; source pages have no event stream.
   - Submit: `fetch('/api/actions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-rfactory-action': '1' }, body })`, show the reply text in `#actions-status`, reload.
   - `renderAction` (line 515): for `a.source_kind` show `#<number>` or `new issue`, the issue title, the exact args in the `pre`, the repository, and `Proposed by <email>`. Use `el`/`textContent` only.
   - Red test: source config with `writes: true` and an awaited `{ pending: [], history: [], can_approve: true }` reply leaves the form and its section visible, and it posts; a source proposal renders its text; after approve the card is in `#actions-history` with its result; a timer tick picks up a new proposal; `can_approve: false` hides the form; without `writes` nothing new is fetched.
   - Check: `node --test test/app.test.js`.
   Deps: 4
   Traps: CSP forbids inline script and style.
   Skills: none
6. `README.md` (the GitHub "Without the Factories" section from line 62, the GitLab section from line 190, the status table row at line 25) and `docs/operator-guide.md` (near line 55): the three fields, token permissions, the four operations, what is left out, the identity map's meaning, how to turn writes off (both switches together, as under Rollback), that format characters (including emoji joiners) are refused, `RFACTORY_ACTIONS_DIR`, "check the source before re-proposing after uncertain", and that any local process on the host can forge the identity header.
   - Red test: none (documentation). Check: `node --test test/readme.test.js` in `core/`.
   Deps: 4
   Traps: keep the read token described as read-only.
   Skills: none
7. `graphify update .`, then `node --test` in `core/` and in `web/`.
   - Red test: none. Check: both runs pass (compare any failure with `origin/main` before blaming this change).
   Deps: 1, 2, 3, 4, 5, 6
   Traps: a large `graph.json` diff is expected.
   Skills: none

## Post-merge

1. No cluster change: the deployed CFactory mode is unaffected (writes there use `write_key_file`).
2. O6, owner: run a standalone server against a throwaway repository, approve one comment, confirm it appears once.
3. File the follow-up issue for Jira, Linear, labels and board moves; reference it from #208.

## Tests

`cd core && node --test` and `cd web && node --test`: all pass.

## Rollback

Set `writes_enabled: false` and unset `RFACTORY_WRITES` (or set it to `off`),
both together (one without the other fails at start), and restart; then revert
the merge commit. Writes already made at the source stay and are undone there.

## Deviations

- Step 1: a GitLab scope with `writes_enabled` but without all three write fields is still refused with
  `invalid-scope` before the environment switch is read (an existing test expects it). A GitHub scope
  with writes on also needs `owner` and `repo` to be plain names, since they become URL segments.
- Step 2: the quick-action rule covers the title too. The write body is a stream, as in `jira-write.js`,
  so it cannot be sent twice. "Matching reply" means an equal title (create) or body (comment), and the
  same number and new state (close, reopen); anything else is `uncertain`.
- Step 2: tests and module were written together; the red run was made by removing the module afterwards.
- Step 2, provider docs (read 2026-12-25): GitHub `permission` is `admin`, `write`, `read` or `none`
  (maintain maps to write), as planned. GitLab `members/all/{id}` documents `state` and `access_level`;
  it documents no `membership_state`, which is not read. The GitLab issue page states no success codes:
  201 (create) and 200 (update) are assumed, and 201 is documented for notes. A wrong assumption shows
  as `uncertain`. The fine-grained "Metadata read" permission in the docs was not confirmed there.
- Step 4: the route checks go through `sourceWrites()` (scope first, then `actions.submitSource`), so
  read-only apps never touch `actions`. `standaloneApp` also prunes the record daily, as CFactory mode
  does. The existing GitLab `composeStandalone` test no longer expects `writes_enabled` to be refused.
- Step 5: the test page shim in `app.test.js` gained the form element ids.
- Diff review, step 2: text also refuses every `\p{Default_Ignorable_Code_Point}` character except the emoji
  selector U+FE0F (variation selectors and Hangul fillers could carry a hidden message).
- Diff review, step 1: the GitHub `projects`/`agents` refusal in `loadSourceWrite` is removed as unreachable.
  Both stay refused, by `invalid-projects` and `invalid-agents`; a test covers that.
- Diff review, step 5: each full reload drops stored source cards first, so a proposal the server lost on
  restart disappears; a write in progress is absent until its result arrives.

## Evidence

Host load was about 120, so single files took minutes.

- Step 1: `node --test test/scope.test.js`. Red (`scope.js` at HEAD): 68 pass, 5 fail. Green: 73 pass, 0 fail.
- Step 2: `node --test test/source-write.test.js`. Red (module removed): 0 pass, 1 fail (module not found).
  Green: 16 pass, 0 fail.
- Step 3: `node --test test/actions.test.js`. Red: 195 pass, 4 fail (no `submitSource`; the recovery test
  passed already, as `recover()` covers these rows). Green: 199 pass, 0 fail.
- Step 4: `node --test --test-name-pattern="standalone writes|highlight|composeStandalone" test/server.test.js`.
  Red: 11 pass, 4 fail. First full-file run after the change: 127 pass, 3 fail (restricted apps read
  `actions`); fixed, then `node --test test/server.test.js`: 130 pass, 0 fail.
- Step 5: `node --test --test-name-pattern="source writes" test/app.test.js`. Red: 0 pass, 3 fail.
  Green: `node --test test/app.test.js`: 78 pass, 0 fail.
- Step 6: `node --test test/readme.test.js test/scope.test.js`. Red: 79 pass, 1 fail (email addresses in
  the README example). Green: 80 pass, 0 fail.
- Step 7: `cd core && node --test`: 816 tests, 815 pass, 0 fail, 1 skipped. `cd web && node --test`:
  1011 tests, 1009 pass, 0 fail, 2 skipped. Then `graphify update .`.

- Diff review fixes: red at first run were `test/source-write.test.js` (19 pass, 1 fail), the app restart test
  (3 pass, 1 fail) and, on the unreachable `projects` key, `test/scope.test.js`. Then `cd core && node --test`:
  820 tests, 819 pass, 0 fail, 1 skipped. `cd web && node --test`: 1014 tests, 1012 pass, 0 fail, 2 skipped.
  Then `graphify update .`.

## Review triage

Checked against the code on 2026-12-25; no tests run, nothing checked against
GitHub or GitLab docs.

### claude-correct r1

1. high, form hidden on a fresh server: confirmed (`app.js:579`). Fixed in step 5.
2. high, decided source cards never reload: confirmed (`app.js:603`, `1797-1800`). Fixed in step 5.
3. low, untrimmed title reports `uncertain`: accepted (provider trimming not verified). Text is trimmed before freezing.
4. low, spec bans all control characters, so newlines too: confirmed. Text rule restated in plan and spec.

### claude-secure r1

1. high, unchecked `number` reaches the URL: confirmed (the draft had no rule). Fixed in step 2.
2. medium, zero-width and tag characters pass: confirmed (`previewableText` allows them). All `\p{Cf}` refused.
3. low, `issue_title` shown unfiltered: confirmed. Replaced in step 3.
4. low, rollback by variable alone fails at start: confirmed (`scope.js:242-243`). Rollback and step 6 fixed.

### claude-lean r1

1. high, form hidden: same as claude-correct 1. Fixed, with the awaited empty-list test.
2. high, no reload after decide or on the timer: same as claude-correct 2. Fixed.
3. medium, `standaloneApp` has no way to take the token or a fake fetch: confirmed (`server.js:931`). Parameters named in step 4.

Diff review, checked on 2026-12-25.

### claude-correct r1 (diff)

1. low, a proposal lost on restart stays on the page: confirmed. Fixed in `loadActions`; test red, then green.

### claude-secure r1 (diff)

1. low, invisible non-Cf characters pass: confirmed. Fixed more widely than proposed (all default-ignorable
   characters except U+FE0F, so no list to maintain); test red, then green.

### claude-proof r1 (diff)

Coverage gaps were checked by breaking each line: the new test goes red, and the line is restored.

1. medium, `done` only on a matching reply unproven: confirmed. Four `uncertain` cases added.
2. medium, GitLab member `state` untested: confirmed. `awaiting` case added.
3. medium, write `Content-Type` untested: confirmed. The fake provider asserts it.
4. medium, GitHub feature refusals untested: confirmed for `investigations_enabled` and `notes_enabled`.
   Rejected for `projects` and `agents`: earlier CFactory-only checks already refuse them, so the two keys in
   `loadSourceWrite` were unreachable and are removed.
5. low, `isLive` callback untested: confirmed. Expiry and revoked-role test added.
6. low, result URL untested: confirmed. Kept (the plan names `url?`) and tested in the writer and on history.
7. low, submit reload and field clearing untested: confirmed. Assertions added.
8. low, unreadable issue path untested: confirmed. 409 test added.
9. low, `logSafe` clause and inode comparison are unneeded: rejected. Both are redundant with the other
   checks today, but the approved spec names each one; they are small and fail closed.

- agy-diff r1: 1 finding (READY)
- agy-diff r1 F1 low, `createSourceWriter` does not itself check owner, repo or project before building the URL => rejected: its only caller passes `scope.source`, and `loadScope` already refuses `.` and `..` for owner, repo and every GitLab project segment.
