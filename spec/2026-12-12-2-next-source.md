---
status: approved
issue: 2
intent: intent/2026-12-12-2-next-source.md
---

# Spec: Standalone GitLab standup on the web page (slice S3 of #2)

This spec confirms the provisional GitLab (`S3`) row in [`spec/2026-11-17-2-standalone-mode.md`](2026-11-17-2-standalone-mode.md) for a read-only web standup of one GitLab project, mirroring the established standalone GitHub (`plan/2026-11-26-2-web-github-standup.md`) and standalone Jira (`spec/2026-11-27-59-jira-confluence.md`) architecture. All shared rules in `spec/2026-11-17-2-standalone-mode.md` stay unchanged.

## Design

### What is true today (checked in this worktree)

- `core/src/scope.js:71-275`: `loadScope` accepts `cfactory`, `jira`, and `github` sources. It checks inline credentials via `makeRedactor([]).toModel(text) !== text` (`:73`), refuses feature switches on `jira` (`:75-78`), validates Jira fields (`:41-54`), and loads Jira tokens with a single non-blocking `openSync` + `fstatSync` `0o600` check (`:56-69`).
- `core/src/redact.js:3-10,28-34`: `PATTERNS` covers GitHub, OpenAI/Anthropic, Slack, AWS, and RFactory/CFactory prefixes, and feeds `JOINED_RULES` for wrapped-line redaction. GitLab `glpat-` tokens are not yet listed.
- `core/src/items.js:1-108`: `STATES` is `['done', 'in_progress', 'blocked', 'left', 'unknown']`. `mapGithub` (`:12-68`) implements the 5-rule precedence table and `CLOSES` body link regex (`:5`). `mapJira` (`:70-100`) sanitises assignees and timestamps. `summarise` (`:102-106`) counts items per state.
- `core/src/sources/github-read.js:25-45`: exports `boundedJson(response, prefix)` with a 2 MB (`BODY_LIMIT`) body cap and fixed `<prefix>-http-<status>` / `<prefix>-body-too-large` errors.
- `core/src/sources/jira.js:8-87`: demonstrates the direct REST standalone adapter pattern (`GET`-only, `redirect: 'error'`, shared `AbortController` 55 s timeout, bounded paging, project-ownership filter, fixed error codes).
- `web/server.js`:
  - `sourceCode` (`:38-42`) maps `source-timeout` and `jira-http-401`/`403` (`source-auth`).
  - `createApp` (`:91-96,214-289,539-541`) enforces a strict route allowlist for `jira` (`STATIC`, `/api/config`, `POST /api/standup`) and builds standalone redacted standups in `standaloneStandup` (`:215-232`).
  - `refuseJiraEnv` (`:548-552`) refuses credential env vars at start-up.
  - `composeStandalone` (`:675-687`) and `main` (`:689-706`) start standalone sources without touching CFactory, Claude CLI, writers, lookups, calls, or desktop.
- `web/public/app.js`: `openPage` (`:1364-1371`) enables standalone mode for `github` and `jira` (hiding `#call` and skipping review/call/approval loaders); `renderItem` (`:46-58`) links only `ISSUE_URL` (GitHub issues) using `textContent`.
- `web/Containerfile:55`: `COPY --chown=node:node core/src core/src` already copies all files under `core/src/`.

### 1. Scope file and credentials (`core/src/scope.js`, `core/src/redact.js`)

A complete GitLab scope file:

```json
{
  "name": "my-gitlab-project",
  "source": {
    "kind": "gitlab",
    "project": "my-group/my-project",
    "token_file": "/run/rfactory/gitlab-token",
    "status_label_prefix": "status::"
  },
  "mapping": {
    "labels": {
      "status::in-progress": "in_progress",
      "status::blocked": "blocked",
      "status::done": "done"
    }
  },
  "brain": { "destination": "rfactory-host" },
  "writes_enabled": false
}
```

- `brain.destination` and `writes_enabled: false` remain required for every scope, though no brain is built or invoked in this slice.
- `validateGitlab(source, mapping)` checks (throwing `invalid-scope` on any violation):
  - `source` is a plain object containing only keys from `['kind', 'project', 'token_file', 'status_label_prefix']` (rejects inline `token`, `base_url`, or other unexpected fields).
  - `project`: string of length `<= 255` split on `/` into 2 to 20 segments (supports nested GitLab subgroups), where every segment matches `^(?!\.{1,2}$)[\w.-]+$` and does not end in `.git` or `.atom`.
  - `token_file`: string with `path.isAbsolute(token_file)`.
  - `status_label_prefix` (optional): string of length 1 to 40 with no control characters (`!/[\p{C}]/u.test(v)`).
  - `mapping` (optional): plain object whose only allowed key is `labels`; when present, `mapping.labels` is a plain object whose values are all in `STATES`.
- `readGitlabToken(token_file)` mirrors `readJiraToken` (`core/src/scope.js:56-69`):
  - Opens with `fs.openSync(token_file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK)` (prevents blocking on FIFOs and removes stat-then-read TOCTOU).
  - Checks `stat.isFile() && (stat.mode & 0o7777) === 0o600` (else `gitlab-token-file-mode`; open/fstat failure throws `gitlab-token-file`).
  - Trims content and checks `/^\S{8,}$/` (else `invalid-gitlab-token`).
  - Never includes the token or file content in any error or in the returned `scope` object.
- Refused on a `gitlab` scope:
  - `writes_enabled: true`, `lookups_enabled: true`, `shares_enabled: true`, `investigations_enabled: true`, `notes_enabled: true` (`invalid-scope`), plus `projects` (`invalid-projects`), `agents` (`invalid-agents`), and `meeting_workspaces` (`invalid-scope` / `invalid-meeting-workspaces`). The same boolean switches explicitly set to `false` are accepted.
- Redaction:
  - `loadScope` pushes `gitlabToken` into `secrets` and sets `extras.gitlabToken = gitlabToken`.
  - `core/src/redact.js` adds `/glpat-[A-Za-z0-9._-]{20,}/g` to `PATTERNS` (which automatically flows into `JOINED_RULES` at line 29 for wrapped lines and causes `loadScope` line 73 to reject a literal `glpat-` token pasted in a scope file with `scope-credential`).

### 2. GitLab REST API v4 adapter (`core/src/sources/gitlab.js`)

Exports `createGitlabSource({ scope, token, fetch = globalThis.fetch, timeoutMs = 55000, now = () => new Date() })`, returning `{ kind: 'gitlab', snapshot }`.

- **Host and URL binding:**
  - Validates `scope.source.project` with the same `validGitlabProject` rule before making any request (else throws `gitlab-binding`).
  - Fixed origin and base path: `const encoded = encodeURIComponent(project); const base = 'https://gitlab.com/api/v4/projects/' + encoded;`.
  - Every request URL is constructed as `new URL(base + suffix)` and checked that `url.origin === 'https://gitlab.com'` and (`url.pathname === '/api/v4/projects/' + encoded` or `url.pathname.startsWith('/api/v4/projects/' + encoded + '/')`) before adding query params; otherwise throws `gitlab-binding`.
- **Transport safety (`GET` only):**
  - Sends `{ method: 'GET', redirect: 'error', signal: controller.signal, headers: { 'PRIVATE-TOKEN': token, Accept: 'application/json' } }`.
  - One `AbortController` and `timeoutMs` timer (default 55 s) covers the entire `snapshot()` call; timer is always cleared in `finally`.
  - Reads JSON with `boundedJson(response, 'gitlab')` (2 MB cap, `gitlab-http-<status>`, `gitlab-body-too-large`).
  - Fixed error boundary: maps `gitlab-http-\d{3}` and `gitlab-body-too-large` directly, abort to `source-timeout`, `SyntaxError` to `gitlab-bad-reply`, invalid paging to `gitlab-paging`, and any other error to `gitlab-network`. Raw causes, headers, tokens, and response bodies never escape.
- **Requests and bounds per `snapshot()`:**
  1. `GET <base>` (project metadata): validates numeric `id` (`Number.isSafeInteger(meta.id) && meta.id > 0`) and `path_with_namespace` (must match `project` case-insensitively, else `gitlab-binding`). This canonical `projectId` filters every subsequent item.
  2. `GET <base>/issues` with `state=all&scope=all&per_page=100&order_by=updated_at&sort=desc&page=<n>`:
     - Offset pagination using only the `x-next-page` response header (never following `Link` URLs).
     - `x-next-page` empty/absent stops paging; otherwise must match `/^[1-9]\d*$/` and equal `String(page + 1)` (else throws `gitlab-paging`).
     - Bounded to `MAX_PAGES = 5` and `MAX_ITEMS = 500` raw rows per collection; if a non-empty `x-next-page` remains or rows exceed `MAX_ITEMS`, sets `truncated = true` and stops.
     - Keeps only objects where `item.project_id === projectId` and `Number.isSafeInteger(item.iid) && item.iid > 0`.
  3. `GET <base>/merge_requests` with the same query params, paging checks, `MAX_PAGES = 5` / `MAX_ITEMS = 500` bounds, and `project_id === projectId` filter.
  4. **Open-MR pipeline status:** for kept MRs with `state === 'opened'`, takes up to `MAX_OPEN_MR_DETAILS = 30` (already ordered newest `updated_at` first; if more than 30 exist, sets `truncated = true`). For each, calls `GET <base>/merge_requests/<iid>` (bounded concurrency of 4, aborting immediately on timeout/error) and attaches `head_pipeline` (`{ status }` when present) to that MR's record.
  5. Calls `mapGitlab({ project, issues, mergeRequests }, scope)` and returns `{ items, fetched_at: now().toISOString(), newest_update, truncated }`, where `newest_update` is the latest ISO `updated_at` across kept items or `null`.
- **No caching, no start-up network call:** every `snapshot()` reads afresh; start-up succeeds even when GitLab is transiently unreachable.

### 3. State mapping (`core/src/items.js`, new `mapGitlab`)

`mapGitlab(raw, scope)` maps GitLab issues and merge requests onto the shared item shape `{ id, kind, title, url, state, source_state, rule, basis, assignees, updated_at, evidence }`.

- **Distinct IDs:** GitLab issues and MRs have independent `iid` counters, so issues get `id: "${raw.project}#${iid}"` (`kind: 'issue'`) and MRs get `id: "${raw.project}!${iid}"` (`kind: 'merge_request'`).
- **MR-to-issue links:** every MR's `description` is scanned with `CLOSES` (`core/src/items.js:5`, `Fixes/Closes/Resolves #N`). Each match links `!mr.iid` to issue `#n` and adds `linked MR !${mr.iid} via description "${m[0]}"` to that issue's `evidence`.
- **Pipeline failures:** `GITLAB_FAIL = new Set(['failed', 'canceled'])`. If an MR's `head_pipeline?.status` is in `GITLAB_FAIL`, adds `pipeline ${status} on !${mr.iid}` to that MR's `evidence` and to every issue linked to that MR.
- **Precedence (first match wins):**

| Rule | Condition | State | Basis |
|---|---|---|---|
| `1-unmapped` | `source.status_label_prefix` is set and any item label starts with that prefix and is not an own key of `mapping.labels` | `unknown` | `observed` |
| `1-conflict` | Two or more item labels are own keys of `mapping.labels` mapping to different valid states | `unknown` | `observed` |
| `1` | One or more item labels are own keys of `mapping.labels` mapping to the same valid state | mapped state | `observed` |
| `closed-unmerged` | `kind === 'merge_request'` and `state === 'closed'` | `unknown` | `observed` |
| `2` | (`kind === 'issue'` and `state === 'closed'`) or (`kind === 'merge_request'` and `state === 'merged'`) | `done` | `observed` |
| `3a` | Item has exact label `'blocked'` | `blocked` | `observed` |
| `3b` | Open MR (`state === 'opened'`) — the MR itself or any linked open MR on an issue — has `head_pipeline.status` in `GITLAB_FAIL` | `blocked` | `inferred` |
| `4` | Open MR (`state === 'opened'`) — the MR itself or any linked open MR on an issue | `in_progress` | `inferred` |
| `5` | `kind === 'issue'` and `state === 'opened'` (even if assigned) | `left` | `observed` |
| `unknown-state` | Any other or missing `state` (including `'locked'`) | `unknown` | `observed` |

- `source_state`: for rule `1` / `1-unmapped` / `1-conflict`, the matched label(s); otherwise `item.state` (or `''` if missing).
- `assignees`: `username` strings only (never email addresses or avatar URLs).
- `updated_at`: parsed with `Date.parse` and normalised with `toISOString()`, or `null` if missing/invalid.
- `url`: kept only if `web_url` strictly matches `^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$` and starts with `https://gitlab.com/${project}/-/` (case-insensitive on `project`); otherwise `''`.

### 4. Web server and page (`web/server.js`, `web/public/app.js`)

- **`sourceCode(error)` (`web/server.js:38-42`):** maps `gitlab-http-401` and `gitlab-http-403` to `'source-auth'`, `source-timeout` to `'source-timeout'`, and all other errors to `'source-error'`.
- **Route allowlist (`web/server.js:93-95,247-248,277-278,540`):** extend the strict standalone allowlist (`const standaloneStrict = source.kind === 'jira' || source.kind === 'gitlab'`) so a GitLab server serves only `GET` of `STATIC` or `/api/config`, and `POST /api/standup`, returning `404 { error: 'not-found' }` for everything else without touching source or Factory dependencies. `/api/config` returns `{ commit, projects: false, source: 'gitlab' }`.
- **`standaloneStandup` (`web/server.js:215-236`):** handles `view.kind === 'gitlab'`:
  - Summary: `` `GitLab project ${scope.source.project}: ${tally}.` ``
  - If `raw.truncated`: appends `' The project has more items than were read.'`
  - Else if `raw.items.length === 0`: appends `' No issues or merge requests were returned. If you expected items, check that the GitLab token has read_api access to the project.'`
  - Entire reply goes through `redactor.toModel(...)` before sending.
  - Request query strings and JSON bodies on `POST /api/standup` are ignored (bound strictly to the loaded scope).
- **`refuseGitlabEnv(env)` (`web/server.js` beside `refuseJiraEnv:548-552`):** throws `key-in-environment` if any environment variable name matches `/gitlab/i` and `/token|key|secret|password/i`, or `/^gl_token$/i`.
- **`composeStandalone` and `main` (`web/server.js:675-706`):**
  - `composeStandalone` accepts `scope.source.kind === 'gitlab'`, refuses `shares_enabled`, `lookups_enabled`, `investigations_enabled`, `notes_enabled`, `RFACTORY_CALLS=1`, `RFACTORY_DESKTOP=1` (`unsupported-scope`), refuses empty token (`gitlab-token-missing`), and returns `createSource({ scope, token })`.
  - `main()` runs `refuseGitlabEnv(process.env)` for a GitLab scope, builds the standalone source with `extras.gitlabToken`, starts `createApp` on `127.0.0.1`, and never touches CFactory, Claude CLI, writers, lookups, calls, or desktop.
- **Page (`web/public/app.js:3-6,46-58,1364-1371`):**
  - `openPage` adds `loaded?.source === 'gitlab'` to the standalone branch: sets `sourceKinds.set(doc, 'gitlab')`, hides `#call`, wires `#run`, calls `run(doc)`, and skips `wireCall`, `loadReview`, `loadShares`, `loadInvestigations`, `loadNotes`, and `loadActions`.
  - `renderItem` allows a clickable `<a href>` for `GITLAB_ITEM_URL = /^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$/` ONLY when `sourceKinds.get(doc) === 'gitlab'`. Every title and evidence line is written with `textContent` only.

### 5. Documentation (`README.md`, `docs/operator-guide.md`)

- Update the `Standalone mode and roles` row in `README.md` (`:25`) to record GitLab standalone web standup (`S3`, live check pending).
- Add a `### GitLab` subsection under `## Without the Factories` (`README.md:129`) with a complete scope JSON block, startup environment variables, `read_api` `0600` token-file requirements, label/precedence summary, and what is disabled. Avoid any string rejected by `core/test/readme.test.js`.
- Add a `GitLab (source.kind: "gitlab")` row to `## Scopes` in `docs/operator-guide.md`.

### Deviations from parent spec (`spec/2026-11-17-2-standalone-mode.md`)

Mirrors the already-approved deviations in `plan/2026-11-26-2-web-github-standup.md` (`V1`–`V4`) and `spec/2026-11-27-59-jira-confluence.md`:
- No brain is invoked on the page; server builds the summary directly.
- Token is read from a `0600` file rather than a database row; one scope per deployment; roles from environment variables.
- Self-hosted GitLab hosts and in-call/brain GitLab lookups are deferred to later slices.

## Alternatives rejected

- **Adding a GitLab MCP server child process (like `github-mcp-server`):** `spec/2026-11-17-2-standalone-mode.md` already chose direct REST `GET` for GitLab because only `GET` is needed, avoiding a binary dependency in the container image, child process lifecycle management, and tool-inventory maintenance.
- **Allowing arbitrary `base_url` for self-hosted GitLab in slice 1:** introduces SSRF into cluster-internal services (`127.0.0.1`, metadata endpoints, CFactory) and DNS-rebinding risk. Pinning `https://gitlab.com` keeps this slice small and safe, matching Jira Cloud slice 1.
- **Calling `/merge_requests/:iid/closes_issues` and `/pipelines` separately for every MR:** multiplies HTTP requests per standup and risks hitting the 55 s deadline or GitLab rate limits on active projects. Using MR description `CLOSES` matching plus bounded `GET /merge_requests/:iid` (max 30 open MRs, concurrency 4) stays fast and deterministic.
- **Passing the token via environment variable (`GITLAB_TOKEN`):** breaks RFactory's credential-file rule (`0600` file only, never in env) and increases accidental leakage to child processes or crash dumps.

## Risks

- **GitLab API shape drift or rate limiting (`429`):** mitigated by fixed bounds (`MAX_PAGES = 5`, `MAX_OPEN_MR_DETAILS = 30`), contract tests against recorded JSON shapes, and clean `502 source-error` reporting.
- **Token over-scoping by an operator:** mitigated by code having only `GET` requests (no write method exists) and documenting `read_api` scope with expiry.
- **Cross-project leakage (e.g., redirected/transferred project or subgroup mismatch):** mitigated by `redirect: 'error'`, canonical `path_with_namespace` verification, and filtering every returned issue and MR by `item.project_id === projectId`.
- **Untrusted issue/MR titles or malicious `web_url` values:** mitigated by `textContent`-only rendering (`! grep -rn innerHTML web/public`), strict `https://gitlab.com/.../-/(issues|merge_requests)/<iid>` URL validation on both server and client, and redacting every reply via `redactor.toModel`.
- **Cluster egress policy:** `#53` currently permits public TCP 443; when an egress allowlist proxy is enabled, `gitlab.com` must be added before turning on a GitLab scope behind that proxy.
- **Hosts affected:** no production host changes in this PR; existing CFactory deployments on the cluster are unaffected until an operator explicitly configures a `gitlab` scope.

## Verification

- **O1:** `node --test core/test/scope.test.js core/test/redact.test.js` proves valid GitLab scopes load with `extras.gitlabToken` and `secrets` populated, `glpat-` tokens are redacted (including wrapped lines and inline scope files), and invalid project paths, unexpected keys, non-`0600`/missing/FIFO/malformed token files, and forbidden switches fail closed.
- **O2:** `node --test core/test/items.test.js` proves every precedence rule (`1-unmapped`, `1-conflict`, `1`, `closed-unmerged`, `2`, `3a`, `3b`, `4`, `5`, `unknown-state`), MR-to-issue description links, closed issue with failing MR pipeline (`done` + evidence), assigned-but-idle open issue (`left`), username-only assignees, timestamp normalisation, and strict URL filtering.
- **O3:** `node --test core/test/gitlab.test.js` proves `GET`-only requests, `https://gitlab.com/api/v4/projects/<encoded>/...` binding, `redirect: 'error'`, 2 MB cap, 55 s timeout (`source-timeout`), `x-next-page` validation and 5-page / 500-row / 30-open-MR truncation caps, `project_id` filtering, and token-free fixed error codes.
- **O4:** `node --test web/test/server.test.js web/test/app.test.js` and `! grep -rn innerHTML web/public` prove strict route allowlist (404 on non-allowlisted routes without touching dependencies), `refuseGitlabEnv`, redacted `POST /api/standup` replies and summaries, `source-auth`/`source-timeout`/`source-error` 502 codes, Factory-independent `main()` start-up, hidden Call/Review panels, and safe GitLab links in the DOM.
- **O5:** Full offline test suites (`core`, `web`, `bot`, `desktop`), `core/test/readme.test.js`, `core/test/scope.test.js` (README GitLab JSON block loader), and `web/test/containerfile.test.js` pass with zero regressions on CFactory, GitHub, and Jira.
- **O6:** Post-merge lead live check against a real `gitlab.com` project using a `read_api` `0600` token file with Factory hostnames blocked at the network/cgroup level confirms standup counts, data age, and UI isolation.
