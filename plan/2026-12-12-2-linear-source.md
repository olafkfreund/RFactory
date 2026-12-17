---
status: approved
issue: 2
spec: spec/2026-12-12-2-linear-source.md
coders:
  1: codex # Scope and credential validation can pass its tests independently.
  2: codex # The query boundary is testable with isolated fixture replay.
  3: codex # Web composition and route guards have isolated server and page checks.
  4: codex # Operator docs have an independent example-load check.
tiers:
  1: "heavy — credential handling and scope isolation"
  2: "heavy — upstream read-only and single-binding boundary"
  3: "heavy — route, role and credential exposure boundaries"
  4: "standard — operator instructions and an example-load regression test"
  5: "standard — lead reconciles overlapping source paths and runs both suites on the combined tree"
reviewers: [codex, agy] # Codex checks the scope and query contract. agy checks route, credential and fixture coverage.
files:
  - core/src/scope.js
  - core/src/redact.js
  - core/src/sources/linear.js
  - core/test/scope.test.js
  - core/test/redact.test.js
  - core/test/linear.test.js
  - core/test/fixtures/linear-graphql.json
  - core/test/fixtures/linear-sdk/schema.graphql
  - core/test/fixtures/linear-sdk/LICENSE
  - core/package.json
  - core/package-lock.json
  - web/server.js
  - web/public/app.js
  - web/test/server.test.js
  - web/test/app.test.js
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
  - plan/2026-12-12-2-linear-source.md
dependencies:
  - core/package.json # graphql@16.15.0, dev-only
  - core/package-lock.json
---

# Plan: Read-only standalone Linear standup

Add an opt-in Linear adapter for one team or one project by UUID. Use fixed Cloud GraphQL reads and the Jira/GitLab standalone web path. Take a fresh snapshot on standup and tally issue workflow state types on the server. The operator supplies a Read-only personal API key by file. The offline fixtures contain schema-derived test data. The first request with real credentials belongs to the lead.

Context7 and the Linear SDK schema confirm the raw personal-key header, nested team/project issue queries and workflow types. Official docs confirm cursor pagination and the possibility of partial data with GraphQL errors. Live access, error extensions and actual workspace data remain unverified. [Context7 Linear SDK](https://context7.com/linear/linear), [Linear GraphQL guide](https://linear.app/developers/graphql), [published Linear SDK schema](https://raw.githubusercontent.com/linear/linear/c63e12e087dbdb34deb75bda112d2afbea0e94fe/packages/sdk/src/schema.graphql), [Linear pagination](https://linear.app/developers/pagination), [Linear API key permissions](https://linear.app/docs/api-and-webhooks).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 One binding and a private key reference are accepted, with unsupported configuration refused | Scope, redactor and web environment-guard tests | pre-merge |
| O2 The standalone page shows the bound Linear workflow counts, age and truncation | Source fixture replay and page checks for Linear provenance, per-issue status, issue freshness and truncation | pre-merge |
| O3 The adapter reads one scope with bounded queries, and the web result excludes foreign items, secrets and raw errors | Pinned SDL query validation, second-page deadline replay, and member route partial-error response and log assertions | pre-merge |
| O4 Linear is opt-in and documented, and existing modes pass regression checks | Example-load and offline suites, plus combined-tree scope/server/page checks before the second source lands | pre-merge |
| O5 The lead verifies the first authenticated standup with Factory services unreachable | Sanitized live results recorded on #2 | post-merge |

## Steps

1. `core/src/scope.js:41-73,151-177,208-232,295-325,371-403`, `core/src/redact.js:3-33` and `makeRedactor`, `core/test/scope.test.js`, `core/test/redact.test.js` — add a Linear scope requiring exactly one lowercase UUID in `team_id` or `project_id`, `kind`, and an absolute `token_file`. Reject additional source keys and any `mapping`. Retain common `name`, `brain.destination` and `writes_enabled: false` validation. Reuse `readTokenFile(file, 'linear')` for nonblocking open, same-fd regular `0600` validation, trimmed single-token content and fixed errors. Register the key in `secrets` and `extras.linearToken` only. Apply existing checks for writes, lookups, shares, investigations, notes, elevated builds, test watch, projects, agents and meeting workspaces. Add `lin_api_` PAT pattern coverage for inline and wrapped strings in model and log redaction, using the existing GitLab pattern paths as reference. Test both valid bindings, both/neither IDs, bad UUIDs, unknown keys, mapping, inline secrets, disallowed features, invalid paths, missing files, FIFO or directory, permissive modes, malformed file contents and exact-key redaction.
   Red test: `node --test core/test/scope.test.js core/test/redact.test.js` fails before the change when loading a valid Linear scope and detecting a synthetic wrapped Linear key.
   Verify by: `node --test core/test/scope.test.js core/test/redact.test.js`
   Deps: none
   Traps: Use fake credentials in tests. Preserve existing source validation and the CFactory position in `secrets`. Keep file contents out of errors and the returned scope.

2. `core/src/sources/linear.js` (new), `core/test/linear.test.js` (new), `core/test/fixtures/linear-graphql.json` (new), `core/test/fixtures/linear-sdk/schema.graphql` and `LICENSE` (new), `core/package.json`, `core/package-lock.json` — implement `createLinearSource({ scope, token, fetch = globalThis.fetch, timeoutMs = 55000, now = () => new Date() })` returning `{ kind: 'linear', snapshot }`. Validate the one UUID binding before sending any request. Send only two fixed named query documents, selected by the configured binding, to `POST https://api.linear.app/graphql` with `redirect: 'error'`, JSON content type and raw personal-key `Authorization`. Use `$id: String!` and `$after: String`. Query `team(id: $id)` or `project(id: $id)` for `id` and `issues(first: 100, after: $after, orderBy: updatedAt, includeArchived: false)`, adding `includeSubTeams: false` for team only. Select `pageInfo { hasNextPage endCursor }` and `nodes { id identifier title updatedAt state { type name } team { id } }` for team, with `project { id }` in place of `team { id }` for project. Recheck the parent UUID every page, keep only rows with a usable ID and identifier and the exact membership UUID, and deduplicate by issue UUID. Reuse `boundedJson` (2 MiB) and a single abort/deadline across all pages. Cap at five pages and 500 raw rows, marking truncation for omitted rows or an outstanding page. Reject malformed connections and missing, empty or repeated continuation cursors when another page is claimed. Fail the snapshot on a missing or mismatched parent, malformed response or nonempty GraphQL errors, including partial data. Use fixed error codes for transport, parsing, bounds and GraphQL failures. Preserve fixed HTTP status and timeout codes for the web mapper.
   Map qualifying rows to the standard issue shape inside the adapter. Count `completed` as done, `started` as in progress, `triage`, `backlog` and `unstarted` as left, and `canceled`, `duplicate`, missing or unfamiliar types as unknown. Leave blocked at zero. Use the issue identifier, plain title, status name with a type fallback, `basis: 'observed'`, a fixed Linear rule, empty URL/assignees/evidence, and normalized timestamps with null for invalid dates. Return `items`, `fetched_at`, `newest_update` and `truncated`. Use checked-in synthetic GraphQL request/response recordings for both bindings, pagination, state types, empty results and partial-data errors. Test exact endpoint, query documents and variables, membership filtering, duplicate rows, bad parents and cursors, caps, timeout, redirect policy, response-size limits, malformed replies, fresh snapshots and errors without secret content.
   Vendor the unmodified Linear SDK SDL from commit `c63e12e087dbdb34deb75bda112d2afbea0e94fe` at `core/test/fixtures/linear-sdk/schema.graphql` with the upstream MIT license beside it. The source SDL has SHA-256 `4dc7750383f906a7b772af021101c6a43b8976204b2c508361388f83441e0694`. The workspace has no installed `graphql` package, so pin `graphql@16.15.0` as a core dev dependency and update the core lockfile. [Pinned SDL](https://raw.githubusercontent.com/linear/linear/c63e12e087dbdb34deb75bda112d2afbea0e94fe/packages/sdk/src/schema.graphql), [Pinned MIT license](https://raw.githubusercontent.com/linear/linear/c63e12e087dbdb34deb75bda112d2afbea0e94fe/LICENSE).
   In the pre-merge source test, call `buildSchema` on the vendored SDL and `parse` and `validate` on each complete production query document intercepted from the actual outbound request in team and project replay. Require zero validation errors and assert the intended arguments in the parsed operation. Both must retain `first: 100`, `after: $after`, `orderBy: updatedAt` and `includeArchived: false`. Team must retain `includeSubTeams: false`, and project must omit that team-only argument. Run entirely offline without live credentials or schema introspection.
   Add a dedicated deadline replay. Return a valid first page and continuation cursor. At the second request, verify it advances with that cursor and uses the exact same `AbortSignal` object. Resolve fetch with a response whose body remains open, then require `source-timeout`, the shared signal to be aborted, and exactly two requests. Close the stalled stream during cleanup, following `core/test/jira.test.js:135-148`.
   Red test: `node --test core/test/linear.test.js` fails against the original tree because the fixture replay cannot instantiate the Linear source.
   Verify by: `node --test core/test/linear.test.js`
   Deps: 1
   Traps: HTTP POST transports a fixed GraphQL read. Never interpolate variables into the document or forward arbitrary queries. Never follow redirects or use server-provided URLs. Mark fixture provenance and use neither real credentials nor workspace data.

3. `web/server.js:38-42,91-96,215-255,278-283,555-576,760-797` and exports, `web/public/app.js:47-63,140-168,1469-1483`, `web/test/server.test.js`, `web/test/app.test.js` — add Linear to the restricted server and standalone page branch. Reject Linear credential environment names (`linear` plus `token`, `key`, `secret` or `password`, case-insensitive) and require `extras.linearToken` on the normal startup path. Refuse Factory feature flags and `RFACTORY_CALLS=1` / `RFACTORY_DESKTOP=1` at composition. Build only the Linear source on that path. Restrict routes to existing standalone static files, `GET /api/config` with `source: 'linear'` and `projects: false`, and member `POST /api/standup`. Ignore caller-supplied scope. Compute counts with `summarise` and show the team/project summary with empty and truncation messages. Pass the whole standup through the existing redactor. Translate HTTP 401/403 to `source-auth`, the deadline to `source-timeout`, and other failures to `source-error`. Keep the browser title plain text, omit links and hide the call controls using the existing standalone branch. Verify composition has no upstream startup call, including a local startup/config smoke using a dummy `0600` file. Test environment and feature refusals, 401/403 and 404 route gates, ignored scope inputs, redaction, safe error codes, visible summary/counts/age/truncation and standalone page fetches.
   Exercise a real offline member `POST /api/standup` using the Linear adapter with injected fixture fetch. Return page one with a uniquely identifiable item and continuation, then page two with HTTP 200, partial data and an `errors` entry carrying distinct markers in `message` and `extensions`. Assert exactly two upstream requests, HTTP 502 and exactly `{ error: 'source-error' }`. Require the response to contain no first-page item, error marker or synthetic key. Capture stdout and stderr and assert that neither contains either marker or the key. Keep fixture fetch and log capture isolated.
   Render Linear provenance explicitly in the summary attribution, for example “Summary by the server. Counts are taken from Linear issue workflow states.” Render the exact `source_state` of each known issue, using the existing plain-text DOM helpers and retaining the unknown-state display. Use “newest issue update” and “no issue updates” for freshness and say “issue list” when using fallback summary text. Assert Linear attribution, named statuses for known issues across done, in-progress and left, dated and empty freshness wording, and inert text in the page test. Preserve other sources' wording and link guards.
   Red test: `node --test web/test/server.test.js web/test/app.test.js` fails before wiring when the Linear config, limited route matrix and standalone page are exercised.
   Verify by: `node --test web/test/server.test.js web/test/app.test.js`
   Deps: 1, 2
   Traps: Do not attach desktop, live-view or Factory dependencies. Default to generic errors for undocumented GraphQL auth extensions. Use the existing safe DOM construction.

4. `README.md:25,143+`, `docs/operator-guide.md:42`, `core/test/scope.test.js` — document file-only personal API keys with Read permission, access to the chosen team or participating project teams, one example UUID binding and its alternate key, supported counts and empty/truncated behavior. In the example use the existing standalone boilerplate (`name`, `brain.destination`, `writes_enabled: false`). Check that the README example loads after substituting a temporary `0600` test key file.
   Verify by: `node --test core/test/scope.test.js core/test/readme.test.js`
   Deps: 1, 3
   Traps: Use placeholder IDs and a path, with no inline credentials. Live status remains pending.

5. **Lead** — run the full offline suites and refresh `graphify-out/` after the Linear code edits. Before whichever source lands second, assemble a combined tree containing Linear and `feat/2026-12-12-2-local-git` in a temporary integration checkout. Reconcile the overlapping source lists and branches in `core/src/scope.js` (`loadScope`), `web/server.js` (`createApp`, `main`, `composeStandalone`) and `web/public/app.js` (`openPage`, `renderItem` link guard, source-specific provenance and age). Verify each source retains its scope, startup credentials, strict routes, plain-text items and provenance. Run the combined checks for both kinds and the broader offline suites. Once the combined checks are green, regenerate `graphify-out/` from the combined code using `graphify update .`. Record Codex and agy review results, and record the combined-tree revisions and test results before the second merge.
   Verify by: `NODE_PATH="$PWD/bot/node_modules" node --test core/test/scope.test.js core/test/linear.test.js core/test/local-git.test.js web/test/server.test.js web/test/app.test.js`, then `NODE_PATH="$PWD/bot/node_modules" node --test core/test/*.test.js web/test/*.test.js`
   Deps: 1, 2, 3, 4 and the parallel local-git implementation
   Traps: Use the exact heads proposed for the two merges, or the first landed revision and the second candidate head. Check both kinds in the same tree. Generate the graph after reconciling the shared files.

## Post-merge

1. **Lead, first live read.** On a local instance of the merged app with Factory services unreachable, use a Read-only Linear personal key in an absolute `0600` file for a known test team or project. Compare the scoped issue tally with Linear, verify record age and the standalone page, and record only sanitized results on #2. Record which binding was checked and any areas still unverified. Run only read queries. Track this outcome under `Refs #2`.
2. **Lead, production opt-in if authorized.** Treat enabling the Linear scope and allowing egress to `api.linear.app:443` as a separate operator rollout.

## Tests

Run the per-step `node --test` commands after installing locked workspace dependencies. Schema validation and replay run offline. Before either source lands second, run the combined-tree checks in step 5 with Linear, local Git, and existing GitHub, GitLab, Jira and Factory coverage. Live authentication and workspace behavior are checked in the lead's post-merge step.

## Rollback

Restore the previous operator scope and remove the Linear key mount if enabled. Revert the implementation change through the normal release process if code rollback is needed. The slice adds no persistent state or upstream mutations.

## Deviations

- The lead vendored `core/test/fixtures/linear-sdk/schema.graphql` and `LICENSE` from commit `c63e12e087dbdb34deb75bda112d2afbea0e94fe` and installed `graphql@16.15.0`, because the coder's sandbox had no network. The SDL's SHA-256 matches the plan (`4dc77503…0694`).

- Diff review found that `logSafeWindow` exposed Linear PAT fragments split across short lines. Step 1 now applies the wrapped PAT matcher to log-window spans. Regression tests cover splits after `lin_`, after `lin_api_` and within the key body, preserving line breaks and indentation.
- Step 2 fixture replay now includes an issue without `state` and an issue with an empty `state` object. Both produce `unknown` and an empty `source_state`.

- Re-review found that overlapping wrapped Linear PAT matches could expose the second key and could consume subsequent diagnostic lines. Step 1 now scans every Linear prefix, uses the exact registered key length when available and bounds unregistered matches across line breaks to the 40-character body. Regression tests exercise adjacent keys and diagnostic preservation in both model text and log windows.

- Re-review found that sequential replacements could expose a named credential after a Linear key. Model and log text now merge matches from the original input before rendering, including overlapping JWT-shaped text in a Linear input. Generic hex and base64 scans remain in log windows. Joined JWT and authorization scans now stop at completed Linear key boundaries and resume independently after them.

- Codex review of `3f01708` found three over-redactions. They are fixed with regression tests. The joined Bearer token run now stops at a completed Linear key boundary. In model text, the JWT heuristic now keeps only dotted tokens that overlap a Linear span. `logSafeWindow` no longer applies the multiline `WRAPPED_GITLAB` matcher, so GitLab tokens keep their existing log-window wrap rules. Generic hex and base64 masking is unchanged.

- Codex review (run 6aabc241) of those fixes found two regressions, now fixed with regression tests. `logSafeWindow` uses `SPLIT_GITLAB`, which crosses a line break only until the 20-character body is complete, so a token split across short lines is masked again and the lines after a complete token stay readable. The Bearer run stops at a Linear key boundary only when the run from the Bearer value's start to that boundary is exactly `lin_api_` plus alphanumerics; a Linear-shaped substring inside a longer Bearer value no longer ends the run. A standalone JWT next to a Linear key in `toModel` stays unmasked, as on `main`.

- Codex review (run 18edb3c3) found a wrapped Bearer suffix (`.synthetic-tail`) visible after a Linear-shaped Bearer value; fixed with a regression test. The Bearer run now stops at a Linear key boundary only when that alphanumeric run ends at a non-token character, so `ERROR: failed` after a whole key stays readable. Known limit, not fixed: a GitLab token longer than 20 body characters split across short lines is masked only up to its 20th body character plus the rest of that line; on `main` it is not masked at all.

- Lead decision on Codex review c613512c (P1): after a complete Linear key in a wrapped Bearer value, an alphanumeric next line (`syntheticTail`) cannot be told apart from a log word (`ERROR`). The Bearer boundary changes from the three rounds above are reverted: the joined Bearer run again masks the whole following token run, as on `main` and `3f01708`, so redaction never hides less than `main`. Codex review 356f2609 found the same cut in the joined JWT and authorization scans (introduced in `3f01708`): `['password=prefix' + key, 'SecretTail']` and `[key, '.part.signature']` left the second line visible where `main` masks it. Those scans now join across a complete Linear key too, as on `main`; the earlier tests that expected the diagnostic line after a key to stay readable now only check that nothing leaks. Codex review f11f1838 found two more places where that readability rule left less masked than `main` (the base64 scan's PAT-boundary view and span continuation after a Linear end). The rule is removed: a Linear key never shortens or splits another scan, so log-window masking equals `main`'s plus Linear key detection. Tests that expected diagnostics after a wrapped key to stay readable now check that no key text leaks. Codex review b252c45e found three `toModel`/`logSafe` cases where the span-merge rewrite of `redactString` (from `3f01708`) showed text `main` masks, because `main`'s sequential order matters (a Bearer suffix after a colon, a second Bearer inside a registered secret, a PEM END consumed by a registered secret). `redactString` is now `main`'s chain unchanged, followed by one pass that masks Linear keys (wrapped or not) and dotted tokens they touch in `main`'s output, which only adds masks. Lead differential check against `main`'s `redact.js`: 400,000 generated `toModel` inputs (identical output without a Linear prefix; with one, no text visible that `main` masks) and 300,000 generated `logSafeWindow` windows (no text visible that `main` masks). Codex review 7ab7a3a8 found two `logSafeWindow(Error)` cases: the error path passed through the new Linear pass before the window scan, and adjacent legacy PEM blocks merged into one `[redacted]`. The error path now uses `main`'s chain only (the window scan finds Linear keys itself), and legacy PEM keeps one `[redacted]` per match. Second lead differential check: 360,000 generated inputs, each with no secret, a registered `privateTail` or another registered secret, through `toModel`, `logSafeWindow` on lines, and `logSafeWindow` on an `Error`: no text visible that `main` masks. Cost: one word wrapped after a Bearer Linear key stays masked (also as on `main`). The other fixes (JWT heuristic, `SPLIT_GITLAB`) stay. Not fixed in #2: a standalone JWT beside a Linear key in model text (`main` never masks it there).

## Evidence

Lead-run (red = the previous commit's sources with the new tests; green = the commit):

- 1-4 (66eb662): changed suites 11 failed on the approved-plan sources and all pass with the change; both full suites 1142 passed, 0 failed (on a quiet rerun; one load flake otherwise).
- Diff review fixes: 8dd6c06 3 failed then 38 passed (full 1145); 15de679 4 failed then 35 passed (full 1149); 3f01708 5 failed then 42 passed (full 1156); d0e8dd1, which includes the WIP commit 6c810e8, 2 failed then 48 passed (full 1162); 8aeb88d 1 failed then 49 passed (full 1163); d99baf4 1 failed then 50 passed (full 1164); 8cd0d19 1 failed then 51 passed (full 1165); 116d688 1 failed then 52 passed (full 1166, 0 failed, 1 skipped).
- Differential checks against `main`'s `redact.js` (generated inputs, synthetic values): 400,000 `toModel` inputs (identical output without a Linear prefix), 300,000 `logSafeWindow` windows, then 360,000 inputs through `toModel`, line windows and `Error` windows, with and without registered secrets. In none is any text visible that `main` masks.
- Not checked: a live Linear workspace (the source uses fixtures validated against the pinned Linear SDK schema); performance beyond the existing hostile-window timing test.

## Review triage

- codex r1: 5 findings
- codex r1 F1 [blocker] Pinned GraphQL schema and production query validation => fixed (step 2)
- codex r1 F2 Deadline while reading the second page body => fixed (step 2)
- codex r1 F3 Partial GraphQL error through the authenticated member route => fixed (step 3)
- codex r1 F4 Combined Linear and local-git merge verification => fixed (step 5)
- codex r1 F5 Linear provenance, known issue status and issue freshness => fixed (step 3)

Lead triage of the diff reviews:

- Codex diff rounds on 66eb662-15de679: Linear keys split across log lines, adjacent wrapped keys, exact key ends => fixed in 8dd6c06, 15de679, 3f01708.
- Codex 3b15f0ed, 6aabc241, 18edb3c3 (team-2, Opus workers): over-redaction after complete keys and GitLab split tokens => the JWT and `SPLIT_GITLAB` fixes kept (d0e8dd1).
- Codex c613512c, 356f2609, f11f1838 (P1/P2): the "keep the line after a Linear key readable" rule left text visible that `main` masks => the rule was removed everywhere (d0e8dd1, 8aeb88d, d99baf4). Principle: #2 never masks less than `main`.
- Codex b252c45e, 7ab7a3a8 (P1/P2): the span-merge rewrite of `redactString` lost `main`'s sequential order => `main`'s chain restored, plus a final Linear pass; `Error` windows use `main`'s chain (8cd0d19, 116d688).
- Codex c45f80e1: no P1/P2.
- Known limits (Deviations): a GitLab token longer than 20 body characters split over three short lines keeps its third fragment visible (`main` masks none of it); a standalone JWT beside a Linear key in model text is not masked (as on `main`).
