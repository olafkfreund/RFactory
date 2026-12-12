---
status: approved
issue: 2
intent: intent/2026-12-12-2-linear-source.md
---

# Spec: Read-only standalone Linear standup

## Design

Use the [Jira standalone design](2026-11-27-59-jira-confluence.md) for the lifecycle and reuse the restricted web route and page behavior already shared by Jira and GitLab. The new path is selected by `source.kind: "linear"`. This slice confirms the provisional Linear row in the [standalone spec](2026-11-17-2-standalone-mode.md) and uses direct GraphQL with workflow types as the only input to classification.

**Operator scope.** In `core/src/scope.js`, accept only `kind`, `token_file`, and exactly one of `team_id` or `project_id` within the source object. Use lowercase canonical UUID syntax. Refuse a `mapping` block in Linear mode. Use the existing `readTokenFile` with an absolute path. It opens once without blocking on FIFOs, verifies a regular `0600` file before reading, and validates trimmed single-token content. Store the key only in the runtime `extras.linearToken` and `secrets` list. Refuse Linear credential environment names at web composition (case-insensitive, `linear` and one of `token`, `key`, `secret` or `password`). Reject writes, lookups, shares, investigations, notes, elevated builds, test watch, projects, agents and meeting workspaces for a Linear scope, through the existing scope and standalone checks. Refuse `RFACTORY_CALLS=1` and `RFACTORY_DESKTOP=1`. A valid scope still carries `name`, `brain.destination` and `writes_enabled: false`.

**Linear contract.** Context7's Linear SDK index confirmed the fixed GraphQL endpoint and the raw personal key in `Authorization`. Linear's SDK schema at commit `c63e12e087dbdb34deb75bda112d2afbea0e94fe` confirms `Query.team(id: String!)`, `Query.project(id: String!)`, the nested issue connections, and the selected fields below. Linear's pagination docs cover `first`, `after`, `pageInfo.hasNextPage` and `pageInfo.endCursor`, and the API guide covers GraphQL errors accompanying HTTP 200. Linear documents personal keys with Read permission and optional team restrictions. [Context7 Linear SDK](https://context7.com/linear/linear), [Linear GraphQL guide](https://linear.app/developers/graphql), [published Linear SDK schema](https://raw.githubusercontent.com/linear/linear/c63e12e087dbdb34deb75bda112d2afbea0e94fe/packages/sdk/src/schema.graphql), [Linear pagination](https://linear.app/developers/pagination), [Linear API key permissions](https://linear.app/docs/api-and-webhooks).

**Offline query validation.** Vendor that SDL with the original MIT license under `core/test/fixtures/linear-sdk/`. Pin `graphql@16.15.0` as a core dev dependency because it is absent from the workspace. As a pre-merge check, validate each complete production document captured from the team and project requests with `buildSchema`, `parse` and `validate`. Also assert the intended archival, ordering and cursor arguments and the team-only subteam exclusion. The check runs offline without credentials. [Pinned MIT license](https://raw.githubusercontent.com/linear/linear/c63e12e087dbdb34deb75bda112d2afbea0e94fe/LICENSE).

**Read adapter.** In `core/src/sources/linear.js`, use two fixed named `query` documents, one for each binding, taking `$id: String!` and `$after: String`. Each selects the parent `id` and its `issues(first: 100, after: $after, orderBy: updatedAt, includeArchived: false)` connection. The team query also sets `includeSubTeams: false`. Select `pageInfo { hasNextPage endCursor }` and issue `id identifier title updatedAt state { type name }` plus the selected membership relation (`team { id }` or `project { id }`). Recheck the exact parent UUID every page. Discard issues without the exact membership UUID or without a usable ID and identifier. Deduplicate by issue UUID before counting.

Send JSON via `POST https://api.linear.app/graphql` with `redirect: 'error'` and the personal key as `Authorization` without Bearer. No API request runs at startup. Reuse `boundedJson` for a 2 MiB cap per reply and Jira's single 55-second abort/deadline pattern for the whole standup. Use at most five pages of 100 rows and cap at 500 raw rows before filtering. Set `truncated` if the cap omits rows or leaves another page. Reject malformed connections and a missing, empty or repeated continuation cursor when `hasNextPage` is true. Pass the cursor only as a variable. Fail the entire snapshot for GraphQL errors, including partial data with errors, and for a missing or mismatched parent. Emit fixed source errors. Map HTTP 401/403 to `source-auth`, deadline to `source-timeout` and the other failures to `source-error` in the web response.

**Items and tally.** Keep mapping beside the adapter and use the existing item and snapshot shapes. Identify each row by its Linear issue identifier and show its title as text. Use the status name as `source_state` (fall back to the type), with `basis: 'observed'`, a fixed Linear type-mapping rule, and empty URL, assignees and evidence. Normalize valid timestamps to ISO and use null for invalid timestamps. Compute `newest_update` from retained items only, and `fetched_at` on success. Use the existing server tally (`summarise`) and redactor.

| Linear issue state type | Standup bucket |
|---|---|
| `completed` | `done` |
| `started` | `in_progress` |
| `triage`, `backlog`, `unstarted` | `left` |
| `canceled`, `duplicate`, missing or unfamiliar | `unknown` |

**Web and credentials.** In `web/server.js`, route Linear through restricted composition and build a server-side summary labeled Linear team or project, with distinct empty and truncated wording. Serve only the existing standalone static files, `GET /api/config` with `source: 'linear'` and `projects: false`, and member `POST /api/standup`. Scope comes from the operator file even if a request supplies another team or project. Keep the redactor around the whole standup result and scrub registered keys plus PAT-shaped `lin_api_` strings, including wrapped text, using the existing redaction paths in `core/src/redact.js`. In `web/public/app.js`, take the standalone branch, hide calls and omit link rendering in Linear mode. Attribute counts to Linear issue workflow states and display the source status of each known issue as plain text. Use “newest issue update” and “no issue updates” for freshness, and “issue list” in fallback summary wording. Docs in `README.md` and `docs/operator-guide.md` show one binding, the equivalent alternate key, the Read-only key file, and the count semantics.

## Alternatives rejected

- Use Linear MCP or a generic GraphQL gateway. The fixed queries and existing fetch helpers give this slice a smaller operation and credential surface.
- Resolve human-readable names at runtime. An exact UUID allows direct lookup and membership verification without discovery.
- Infer blocked from labels, status names or issue relations. Workflow type remains stable across renamed statuses and gives this slice a predictable tally.

## Risks

- A project can include issues from multiple teams. A key limited to fewer teams may only see part of the project. Operators need read access across participating teams for complete counts.
- A changing issue list can move while pagination runs. Deduplication avoids counting the same issue twice and the truncation signal covers explicit bounds.
- The public schema and docs verify the operations and shapes. The issue thread contains no authenticated response recording. The offline fixtures will be checked-in request/response recordings derived from the schema and clearly marked synthetic. Live permission behavior, actual auth error extensions and workspace data remain for the lead check.

## Verification

- O1: Scope and redactor tests exercise team and project, both or neither, invalid references and file modes, inline and environment keys, unsupported features and credential scrubbing.
- O2: Offline recordings exercise both nested queries, all documented workflow types and the unknown fallback, timestamps, empty and truncated results. Page tests assert Linear attribution, known issue statuses and issue freshness in dated and empty states.
- O3: Validate both actual query documents against the pinned SDL and replay exact endpoint, method, arguments, variables and redirect refusal. Cover foreign parents and issues, repeated rows and cursors, HTTP errors, and oversized replies. Stall the second page body after a valid first page and require the same abort signal, `source-timeout` and exactly two requests. Through a member POST with a real adapter and offline fetch, return second-page HTTP 200 with partial data and marked GraphQL errors. Require exactly 502 with `{ error: 'source-error' }`, no first-page items, and no error markers or fake key in captured stdout or stderr.
- O4: Load the README example with a temporary test key file and run the existing core and web regression suites. Before the second source lands, the lead tests Linear and local Git together through scope, server and page tests, then regenerates the graph.
- O5: The lead starts the merged web app using a test Linear scope and Read-only key file with Factory services unreachable, compares counts, scope and freshness, and records sanitized evidence on #2.
