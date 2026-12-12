---
status: approved
issue: 2
spec: spec/2026-12-12-2-next-source.md
coders:
  1: codex   # scope validation, non-blocking 0600 token-file read, and glpat- redaction: small, security-sensitive logic
  2: codex   # mapGitlab precedence rules, MR links, and pipeline failures: small, tricky mapping logic
  3: codex   # read-only GitLab REST v4 adapter with URL binding, paging/MR bounds, and safe error boundary: security-sensitive
  4: codex   # web server GitLab branch, strict route allowlist, refuseGitlabEnv, and standalone main(): security-sensitive
  5: agy     # standalone GitLab page mode and safe link rendering in app.js with DOM tests: independent UI slice after step 4
  6: agy     # README, operator guide, and README scope-block test: mechanical documentation update
tiers:
  1: "heavy — credential file handling (O_NONBLOCK + fstat 0600), inline-secret rejection, and glpat- redaction"
  2: "standard — local new state-mapping logic in core/src/items.js with full precedence unit tests"
  3: "heavy — network/security boundary (GET-only pinned host, redirect:error, body/paging/MR bounds, project_id filter, safe errors)"
  4: "heavy — web server route allowlist, env-var credential refusal, redaction boundary, and Factory-independent startup"
  5: "standard — browser standalone mode and strict GitLab URL link validation with textContent-only DOM tests"
  6: "light — README and operator-guide documentation plus one README JSON-block loader test"
  7: "standard — lead-run independent reviews, full offline suites, innerHTML check, and graphify update"
reviewers:
  - codex    # independent read-only review of scope validation, URL binding, token handling, and route isolation
  - agy      # second independent read-only review of state mapping, UI rendering, and test coverage
files:
  - intent/2026-12-12-2-next-source.md
  - spec/2026-12-12-2-next-source.md
  - plan/2026-12-12-2-next-source.md
  - core/src/redact.js
  - core/src/scope.js
  - core/src/items.js
  - core/src/sources/gitlab.js
  - core/test/redact.test.js
  - core/test/scope.test.js
  - core/test/items.test.js
  - core/test/gitlab.test.js
  - web/server.js
  - web/public/app.js
  - web/test/server.test.js
  - web/test/app.test.js
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Standalone GitLab standup on the web page (slice S3 of #2)

Self-contained implementation plan for slice `S3` of #2 (GitLab standalone read-only web standup). Mirrors `web-github` (PR #77) and standalone `jira` (PR #81): one `gitlab.com` project per deployment, a `0600` `read_api` token file, `GET`-only REST API v4 calls, no Factory services, no LLM/brain calls, and off by default unless `source.kind` is `"gitlab"`.

## Approved decisions (carried over from intent and spec)

- **Host:** pinned to `https://gitlab.com` only in this slice (no arbitrary `base_url`; self-hosted GitLab deferred).
- **Project binding:** `source.project` is a GitLab full path (`group/project` or nested subgroups, 2–20 segments, each `^(?!\.{1,2}$)[\w.-]+$`, not ending in `.git`/`.atom`, max 255 chars). Every request URL is built from `https://gitlab.com/api/v4/projects/${encodeURIComponent(project)}` and normalised-path checked; every returned issue and MR is filtered against the project's canonical numeric `project_id`.
- **Token & redaction:** `source.token_file` is an absolute path to a regular `0600` file opened with `O_RDONLY | O_NONBLOCK` and checked with `fstatSync` (`(mode & 0o7777) === 0o600`), trimmed content matching `^\S{8,}$`. Registered in `secrets` and `extras.gitlabToken`. `/glpat-[A-Za-z0-9._-]{20,}/g` added to `PATTERNS` in `core/src/redact.js`. GitLab token env vars refused at web start-up (`refuseGitlabEnv`).
- **Fail closed:** refuse `writes_enabled`, `lookups_enabled`, `shares_enabled`, `investigations_enabled`, `notes_enabled`, `projects`, `agents`, `meeting_workspaces`, `RFACTORY_CALLS=1`, and `RFACTORY_DESKTOP=1`. Strict route allowlist in `web/server.js` permits only `GET` of `STATIC` or `/api/config`, and `POST /api/standup`.
- **Transport & bounds:** `GET` only, `PRIVATE-TOKEN` header, `redirect: 'error'`, 2 MB `boundedJson` cap, shared 55 s `AbortController` deadline, no start-up network call. Issues and MRs each capped at 5 pages / 500 rows (`x-next-page` validated strictly as `page + 1`, never following `Link` URLs); open-MR detail reads (`GET /merge_requests/:iid` for `head_pipeline`) capped at 30 open MRs (concurrency 4); reaching any cap sets `truncated: true`.
- **State precedence (`mapGitlab`):** `1-unmapped` (label with `status_label_prefix` not in `mapping.labels` → `unknown`), `1-conflict` (conflicting mapped labels → `unknown`), `1` (mapped label in `mapping.labels`), `closed-unmerged` (closed MR → `unknown`), `2` (closed issue or merged MR → `done`), `3a` (exact `'blocked'` label → `blocked`), `3b` (failing `head_pipeline` `failed`/`canceled` on open MR or linked open MR → `blocked`, `inferred`), `4` (open MR or linked open MR → `in_progress`, `inferred`), `5` (open issue → `left`), `unknown-state` (anything else → `unknown`). MR-to-issue links parsed from MR descriptions via `CLOSES`.
- **Web reply & UI:** server-built summary redacted via `redactor.toModel`; `gitlab-http-401`/`403` map to `502 source-auth`; `/api/config` reports `source: 'gitlab'`; `app.js` hides `#call`, skips review/call/approval panels, writes text via `textContent` only, and links only strict `https://gitlab.com/.../-/(issues|merge_requests)/<iid>` URLs when `source === 'gitlab'`.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Admin configures one GitLab project with a 0600 token file and invalid config, inline/env secrets, loose modes, or unsupported switches fail closed | `node --test core/test/scope.test.js core/test/redact.test.js web/test/server.test.js` | pre-merge |
| O2 Issues and MRs map onto done, in_progress, blocked, left, and unknown by the standalone precedence rules without dropping unknown states | `node --test core/test/items.test.js` | pre-merge |
| O3 Adapter performs bounded GET-only reads pinned to gitlab.com with redirect refusal, 2 MB cap, 55 s timeout, project_id filtering, and fixed error codes | `node --test core/test/gitlab.test.js` | pre-merge |
| O4 Web page hides call/review/approval panels, returns redacted standup with data age and summary, and returns 404 on non-allowlisted routes | `node --test web/test/server.test.js web/test/app.test.js` and `! grep -rn innerHTML web/public` | pre-merge |
| O5 Existing CFactory, GitHub, and Jira modes stay unchanged and docs include a validated GitLab scope block | `node --test core/test/scope.test.js core/test/readme.test.js web/test/containerfile.test.js` and full offline suites | pre-merge |
| O6 Lead live check against a real gitlab.com project with a read_api 0600 token file and Factory hostnames blocked succeeds | Lead live check on branch/main posted on #2 | post-merge |

## Steps

1. `core/src/redact.js:3-10`, `core/src/scope.js:41-78,104-119,199-275`, `core/test/redact.test.js`, `core/test/scope.test.js`: add `/glpat-[A-Za-z0-9._-]{20,}/g` to `PATTERNS` in `core/src/redact.js` (so `toModel`, `logSafe`, `logSafeWindow`, and `loadScope`'s `scope-credential` check cover GitLab PATs including wrapped lines). In `core/src/scope.js`, add `validGitlabProject`, `validateGitlab`, and `readGitlabToken` (using `fs.openSync(file, O_RDONLY | O_NONBLOCK)` + `fs.fstatSync(fd)` checking `isFile() && (mode & 0o7777) === 0o600`, errors `gitlab-token-file`, `gitlab-token-file-mode`, `invalid-gitlab-token`, content `^\S{8,}$`). Extend the standalone switch refusal at `:75-78` to cover `gitlab` (and refuse `meeting_workspaces` on `gitlab`), add the `else if (scope.source?.kind === 'gitlab')` branch at `:249`, push `gitlabToken` into `secrets`, and assign `extras.gitlabToken`. Write tests in `core/test/redact.test.js` (plain and line-wrapped `glpat-` tokens) and `core/test/scope.test.js` (valid project & nested subgroup, optional `status_label_prefix` & `mapping.labels`, inline `glpat-` rejected as `scope-credential`, unexpected source/mapping keys, bad project segments including `..`/`.git`/single segment, relative path, missing file, FIFO/directory/mode `0640`/`0644`/`4600`, short or whitespace token, every forbidden switch `true` vs `false`).
   Red test: `node --test core/test/scope.test.js core/test/redact.test.js` fails before the edit because `loadScope` rejects `source.kind: "gitlab"` with `invalid-scope` and `makeRedactor([])` leaves `glpat-` tokens unredacted.
   Verify by: `node --test core/test/scope.test.js core/test/redact.test.js`
   Deps: none
   Traps: never read the file before the `fstatSync` mode check; always close `fd` in `finally`; never put the token or file contents in any thrown error or returned `scope`; preserve `secrets[0]` order for CFactory and all existing GitHub/Jira/CFactory scope tests.

2. `core/src/items.js:1-108`, `core/test/items.test.js`: add and export `mapGitlab(raw, scope)` in `core/src/items.js`. Map issues (`${project}#${iid}`, `kind: 'issue'`) and MRs (`${project}!${iid}`, `kind: 'merge_request'`) without cross-type `iid` collisions; parse MR descriptions with `CLOSES` (`:5`) to attach `linked MR !${mr.iid} via description "${m[0]}"` evidence to referenced issues; record `pipeline ${status} on !${mr.iid}` evidence when `head_pipeline?.status` is in `GITLAB_FAIL = new Set(['failed', 'canceled'])`; apply the exact precedence table (`1-unmapped`, `1-conflict`, `1`, `closed-unmerged`, `2`, `3a`, `3b`, `4`, `5`, `unknown-state`) using `Object.hasOwn` on `mapping.labels`; keep only `username` strings in `assignees`; normalise `updated_at` via `Date.parse`→`toISOString()` or `null`; keep `url` only when it strictly matches `^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$` for `raw.project` (case-insensitive on project path), else `''`. Add comprehensive tests in `core/test/items.test.js` covering every rule, prototype keys (`constructor`, `toString`), conflicting mapped labels, unmapped prefixed label over closed issue (no fall-through), closed issue with failing linked MR pipeline (`done` with failure in evidence), closed-unmerged MR (`unknown`), assigned-but-idle open issue (`left`), multiple linked open MRs where only the second fails CI (`blocked`), hostile/foreign URLs stripped to `''`, email-free assignees, and malformed timestamps.
   Verify by: `node --test core/test/items.test.js`
   Deps: none
   Traps: GitLab API spells cancelled pipelines `'canceled'` (one `l`); issues and MRs share `iid` numbers independently (`#1` and `!1` are two different items); never mutate input objects; leave `mapGithub`, `mapJira`, and `summarise` untouched.

3. `core/src/sources/gitlab.js` (new), `core/test/gitlab.test.js` (new): build `createGitlabSource({ scope, token, fetch = globalThis.fetch, timeoutMs = 55000, now = () => new Date() })` returning `{ kind: 'gitlab', snapshot }`. Validate `scope.source.project` upfront (`gitlab-binding`). Build every URL from `https://gitlab.com/api/v4/projects/${encodeURIComponent(project)}` and assert `url.origin === 'https://gitlab.com'` and normalised path containment before sending `GET` with `redirect: 'error'`, `PRIVATE-TOKEN: token`, `Accept: application/json`, and a single shared `AbortController` deadline (`timeoutMs`, cleared in `finally`). Parse replies with `boundedJson(response, 'gitlab')` from `./github-read.js`. Fetch: (a) project metadata (`GET <base>`) verifying positive integer `id` and case-insensitive `path_with_namespace === project`; (b) paginated `issues` and `merge_requests` (`state=all`, `scope=all`, `per_page=100`, `order_by=updated_at`, `sort=desc`), validating `x-next-page` as empty or `String(page + 1)` (`gitlab-paging`), capping at 5 pages / 500 raw rows per feed, and filtering strictly by `item.project_id === projectId` and valid positive integer `iid`; (c) `GET <base>/merge_requests/<iid>` for up to 30 kept open MRs (concurrency 4) to attach `head_pipeline`, setting `truncated = true` if any cap is exceeded. Map via `mapGitlab`, compute `newest_update` from kept items only, and return `{ items, fetched_at, newest_update, truncated }`. Map errors strictly to fixed codes (`gitlab-http-\d{3}`, `gitlab-body-too-large`, `source-timeout`, `gitlab-paging`, `gitlab-bad-reply`, `gitlab-binding`, `gitlab-network`) with zero token/body leakage. Write tests in `core/test/gitlab.test.js` covering happy path (including nested subgroup encoding), `GET`-only and `redirect: 'error'` assertions, `x-next-page` validation (non-numeric, skipped/repeated page), 5-page / 500-row / 30-open-MR truncation bounds, `project_id` and `path_with_namespace` mismatch filtering/rejection, timeout cancellation (`source-timeout`), HTTP 401/403/429/500, >2 MB reply (`gitlab-body-too-large`), invalid JSON (`gitlab-bad-reply`), network stream error whose cause contains the token (asserting token absent from thrown error), and fresh reads across two `snapshot()` calls.
   Red test: `node --test core/test/gitlab.test.js` fails before creating `core/src/sources/gitlab.js` (`MODULE_NOT_FOUND`).
   Verify by: `node --test core/test/gitlab.test.js`
   Deps: 2
   Traps: never follow `Link` header URLs; clear the deadline timer on every path or `node --test` hangs; ensure concurrent open-MR detail calls share the same `AbortSignal` and do not leave unhandled rejections when aborted.

4. `web/server.js:38-42,91-96,214-289,539-552,675-706,779`, `web/test/server.test.js`: wire GitLab into the web server mirroring Jira:
   - `sourceCode` (`:38-42`): map `gitlab-http-401` and `gitlab-http-403` to `'source-auth'`.
   - `createApp` (`:93-95,247-248,277-278,540`): generalise the strict allowlist from `jira` to `const restricted = source.kind === 'jira' || source.kind === 'gitlab'` (so `STATIC` only, no live-view websocket, only `GET` of `STATIC`/`/api/config` and `POST /api/standup`, 404 on everything else without touching source/call/action/share/investigation/note/desktop dependencies, `/api/config` returns `{ commit, projects: false, source: 'gitlab' }`).
   - `standaloneStandup` (`:215-236`): handle `view.kind === 'gitlab'` with the GitLab summary sentence (complete, truncated, and empty-project wording) passed through `redactor.toModel`.
   - Add and export `refuseGitlabEnv(env)` beside `refuseJiraEnv` (`:548-552,779`), throwing `key-in-environment` on env names matching `/gitlab/i` + `/token|key|secret|password/i` or `/^gl_token$/i`.
   - Update `composeStandalone` (`:675-687`) and `main` (`:689-706`) for `source.kind === 'gitlab'`: run `refuseGitlabEnv`, refuse CFactory switches (`unsupported-scope`), refuse empty token (`gitlab-token-missing`), build `createGitlabSource({ scope, token })`, and start `createApp` on `127.0.0.1` without touching CFactory or Claude CLI.
   - Add tests in `web/test/server.test.js` mirroring the Jira suite (`:1568-1670`): exact standup reply shape, redaction of planted secret in title/source_state/evidence, ignored query/body params, complete/truncated/empty summaries, 502 mapping (`gitlab-http-401`/`403` → `source-auth`, `source-timeout`, `gitlab-http-429`/`gitlab-paging` → `source-error`), strict 404 allowlist with throwing proxy dependencies, 401/403 role checks, `refuseGitlabEnv` matrix, `composeStandalone` refusals, and one real `main()` start with a GitLab scope + `0600` token file answering `/api/config` and refusing outsiders.
   Red test: `node --test web/test/server.test.js` fails before the edit because `refuseGitlabEnv` is undefined and `createApp`/`composeStandalone`/`main` reject `source.kind: "gitlab"`.
   Verify by: `node --test web/test/server.test.js`
   Deps: 1, 3
   Traps: leave all existing CFactory, GitHub, and Jira tests passing unchanged; never let `gitlab` touch `createReads` with a non-null `scope` or attach `live-view.js`.

5. `web/public/app.js:3-6,46-58,1364-1371`, `web/test/app.test.js`: in `web/public/app.js`, add `GITLAB_ITEM_URL = /^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$/`, allow `renderItem` (`:50`) to link `GITLAB_ITEM_URL` only when `sourceKinds.get(doc) === 'gitlab'` (keeping GitHub/CFactory restricted to `ISSUE_URL` and Jira unlinked), and add `loaded?.source === 'gitlab'` to `openPage` (`:1366`). Add tests in `web/test/app.test.js` proving `openPage` with `{ source: 'gitlab' }` hides `#call`, calls only `/api/config` and `POST /api/standup` (on load and on Run click, no `EventSource`, no review/call/approval fetches), renders the 5 state lists with hostile titles kept as text, links valid `gitlab.com` issue and MR URLs (including nested subgroups) only in GitLab mode, and keeps `javascript:`, `http://`, query-string, and non-`gitlab.com` URLs inert.
   Verify by: `node --test web/test/app.test.js && ! grep -rn innerHTML web/public`
   Deps: 4
   Traps: zero `innerHTML`; existing test `href only for https://github.com/ urls` (`web/test/app.test.js:57`) must pass unchanged (GitLab URLs must NOT become links when `sourceKinds` is not `'gitlab'`).

6. `README.md:25,128-130`, `docs/operator-guide.md:27-36`, `core/test/scope.test.js:637-654`: update the `Standalone mode and roles` row in `README.md`, add a `### GitLab` subsection under `## Without the Factories` with the complete scope JSON block, startup env vars, `read_api` `0600` token-file setup, label/precedence summary, and disabled features; add the GitLab row to `docs/operator-guide.md` (`## Scopes`); add a test in `core/test/scope.test.js` that extracts the `source.kind === 'gitlab'` JSON block from `README.md`, points `token_file` at a temporary `0600` file, and asserts `loadScope` accepts it and populates `extras.gitlabToken`.
   Verify by: `node --test core/test/scope.test.js core/test/readme.test.js web/test/containerfile.test.js`
   Deps: 1, 5
   Traps: `core/test/readme.test.js` fails if `README.md` contains any unallowlisted email address, forbidden platform/host string, or nonexistent inline repo path.

7. **Lead review, full offline verification, and graph update (lead):** run independent read-only diff reviews (`codex` and `agy`) against this plan and `git diff main`, fix any findings and record them in `## Review triage`, run the full offline test suites under `## Tests`, verify `! grep -rn innerHTML web/public`, and run `graphify update .`.
   Verify by: `cd core && npm test && cd ../web && NODE_PATH=$PWD/../bot/node_modules npm test && cd ../bot && npm test && cd ../desktop && npm test && cd .. && ! grep -rn innerHTML web/public`
   Deps: 1, 2, 3, 4, 5, 6
   Traps: never commit or merge with unaddressed blockers or skipped tests; regenerate `graphify-out/` once after all code edits.

## Post-merge

1. **Live check against a real `gitlab.com` project (lead; owner's OK first):** on the lead's machine from the merged branch (no cluster change), create a dedicated `read_api` token file (`0600`) for a test/fixture GitLab project, start `node web/server.js` in a transient systemd scope with all Factory hostnames blocked for that cgroup, verify `POST /api/standup` returns expected counts, `fetched_at`, and summary (including verifying `PRIVATE-TOKEN` auth and `head_pipeline` status on an open MR), open the page behind a header proxy to verify the five lists show while Call and Review stay hidden, and post the results on #2.
2. **Production enablement (lead; owner's OK first):** the cluster deployment remains on its existing CFactory scope (`source.kind: "gitlab"` is off by default). Any production switch to a GitLab scope requires explicit owner authorisation, a `0600` `read_api` token Secret mount, and (if an egress allowlist proxy is active) allowlisting `gitlab.com:443`.

## Tests

- `node --test core/test/redact.test.js core/test/scope.test.js core/test/items.test.js core/test/gitlab.test.js core/test/readme.test.js`
- `cd core && npm test`
- `cd web && NODE_PATH=$PWD/../bot/node_modules npm test`
- `cd bot && npm test`
- `cd desktop && npm test`
- `! grep -rn innerHTML web/public`

All suites pass with no new skipped tests.

## Rollback

Revert the merge commit. Existing CFactory, GitHub, and Jira deployments never enter the `source.kind: "gitlab"` path, and GitLab standalone mode stores nothing on disk, so rollback is complete with no state cleanup.

## Deviations

- Codex diff review found four issues (wrapped token on the standup response, a super-linear closing-reference regex, duplicate rows across offset pages, the page not failing closed on a config error). All were fixed with red tests. The regex fix also changes the matcher shared with the GitHub source.
- Steps 5 and 6 were done together by agy in one run.

## Evidence

- 1: redact+scope 54 passed, 0 failed (lead rerun). 2: items 22 passed. 3: gitlab+items+scope 59 passed. 4–6: both full suites 909 passed.
- Review fixes: `node --test web/test/*.test.js core/test/*.test.js` → 913 passed, 0 failed (lead rerun, with real npm ci installs).
- Live check against a real gitlab.com project: not run (post-merge lead step, owner's OK).
(Populated per step during implementation.)

## Review triage

(Populated after independent `codex` and `agy` reviews.)
