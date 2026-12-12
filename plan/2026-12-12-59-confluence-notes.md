---
status: draft
issue: 59
spec: spec/2026-12-12-59-confluence-notes.md
coders:
  2: codex # Independent scope and private-file tests.
  3: codex # Independent REST boundary and one-shot dispatch tests.
  4: codex # Heavy integration across approval, durable claims and restart.
  5: agy # Heavy page approval rendering and request coverage.
tiers:
  1: "heavy — lead-only read-only contract checks with a real credential"
  2: "heavy — credential isolation and destination binding"
  3: "heavy — scoped external authorization, mutation and replay protection"
  4: "heavy — approval, concurrency and durable recovery"
  5: "heavy — exact approval and project isolation on the page"
  6: "heavy — lead-only live activation and first write"
reviewers:
  - codex # Review authority, the binding and the offline acceptance checks.
  - agy # Review the integrated diff for approval or replay bypasses.
files:
  - core/src/scope.js
  - core/src/sinks/confluence-write.js
  - core/test/scope.test.js
  - core/test/confluence-write.test.js
  - core/test/fixtures/confluence-notes-rest.json
  - web/actions-record.js
  - web/notes-publication.js
  - web/notes.js
  - web/call.js
  - web/server.js
  - web/public/app.js
  - web/test/actions-record.test.js
  - web/test/agent-tools.test.js
  - web/test/notes.test.js
  - web/test/server.test.js
  - web/test/app.test.js
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
  - plan/2026-12-12-59-confluence-notes.md
dependencies: []
---

# Plan: Publish approved standup notes to Confluence

Offer a second destination in the existing notes panel. Approve the notes on the page, then confirm the exact Confluence title, target and redacted text. Ship the feature off by default. One operator-bound Factory project, Atlassian site, space, parent and named approver are enough for this slice. Use an isolated, scoped token belonging to that person, so the permission preflight and write run as the human who confirms publication. The repository workflow and Markdown download keep their current entry points and settings. Use one active publisher on the existing persistent action journal. No real credential or provider call is part of any worker step.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Review exact notes and target and enforce approval and current authority | Scope, notes routes, REST permission and page tests with zero creates on refusal | pre-merge |
| O2 Create one child page and safely repeat the approved publication | REST fixture replay, journal failure, concurrent approvals and restart tests | pre-merge |
| O3 Default off, file-backed credentials, fixed errors and metadata-only records | Scope, redaction, record, repository publication and download tests | pre-merge |
| O4 Lead verifies the first live page, same-ID replay and missing-create denial | Sanitized sandbox evidence and fixture replay after the owner's OK | post-merge |

## Steps

1. **Read-only contract capture, lead only.** Use Context7's `/websites/developer_atlassian_cloud_confluence_rest_v2` and `/openapi/dac-static_atlassian_cloud_confluence_openapi-v2_v3_json` references for v2 page lookup, space operations, exact-title filtering and the HTTP 200 create shape. Record public REST examples as documentation-derived fixtures in `core/test/fixtures/confluence-notes-rest.json`. When the owner authorizes credential use, capture and sanitize read-only GET results from a disposable space for the same person's account with and without add-page rights. Establish the exact operation/targetType pair and parent/space response, including the origin of `_links.base`, under the scoped Basic credential; the schema does not enumerate the pair. Provide only sanitized fixtures to the worker. Red control: a recorded user without add-page rights cannot pass the create preflight. Run `node --test core/test/confluence-write.test.js` once step 3 lands. If the read-only contract cannot establish exact authority, keep the writer unavailable and record the blocker. [Page API](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page/), [permitted operations](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-operation/), [scoped tokens](https://support.atlassian.com/confluence/kb/scoped-api-tokens-in-confluence-cloud)
   Deps: none.
   Traps: Capture sanitized read-only data only. This step does not authorize a live write. Keep documentation examples and real recordings labeled.
2. **Bind one destination.** In `core/src/scope.js:102,232,368` and `core/test/scope.test.js`, gate one optional Factory project's `confluence_notes` on notes and `RFACTORY_CONFLUENCE_NOTES=on`. Accept exactly `cloud_id`, `site`, `space_id`, `parent_page_id`, `approver_email` and `token_file`. Require a UUID Cloud ID, a canonical HTTPS `*.atlassian.net` origin, bounded positive decimal ID strings and single-line normalized email. The absolute mode-0600 regular file contains a single scoped token, with Basic username taken from `approver_email`. Reuse private-file and credential identity checks. Fail on aliases, token reuse with any existing mounted credential or inline token fields. Register raw token, `email:token` and its Base64 with the redactor. Keep loaded credentials private and skip Confluence file reads without the active gates. Red first: a valid enabled binding loads one private token and a second binding is refused. Verify with `node --test core/test/scope.test.js`.
   Deps: none.
   Traps: Synthetic credentials only. A Confluence binding must work without the repository publication key.
3. **Add a small Confluence REST sink.** Add `core/src/sinks/confluence-write.js` and `core/test/confluence-write.test.js`, using step 1's recorded fixtures. Build paths at the fixed `api.atlassian.com/ex/confluence/{cloudId}/wiki/api/v2` HTTPS root. Reuse the Jira sink's timeout, response cap, redirect refusal and one-shot POST technique. Read the current parent by ID and compare its space and `_links.base` origin with the binding, then require the recorded create permission for the bound principal from `GET /spaces/{id}/operations`. Use `GET /pages` with `space-id`, `title`, `status=current` and `body-format=storage` to identify an existing page. Require a complete unambiguous response and verify identity, title, parent and space locally. Reject continuation rather than following a server-supplied link. Only create via `POST /pages` with `spaceId`, `parentId`, `status: "current"`, title and `body: {representation: "storage", value}`. Accept a 200 only with the verified numeric page ID, current status, exact title, space and parent. Strip response details at the boundary. Red first: a recorded allowed preflight followed by the recorded create response produces a validated ID and exactly one POST. Verify with `node --test core/test/confluence-write.test.js core/test/jira-write.test.js`. Exercise denial, changed parent, foreign page, next-page link, malformed JSON, hostile links, timeout, HTTP 421 and errors with echoed credentials. Count POSTs in a loopback HTTP test to catch client retries.
   Deps: 1 for the authority acceptance fixture. The other transport cases can use the recorded OpenAPI examples.
   Traps: No upstream URLs for requests or returned links. No update, delete, permission mutation or POST retry.
4. **Wire the existing notes manager, journal and routes.** In `web/call.js:1022` and `web/notes.js:91,239`, snapshot only the non-secret destination when notes start. In `web/server.js:317,670,831` wire one Confluence branch alongside the repository publication verbs. Require current project membership, the designated approver and the existing same-origin action header. Accept no preview fields and only operation ID and hash on confirmation. In `web/notes-publication.js:38,93,152,189`, reuse the preview, claim and status pattern with provider-specific fields. Derive `Standup YYYY-MM-DD <set UUID>` on the server and build one escaped `<pre>` from frozen Markdown. Refuse invalid XML characters or a redaction mismatch. Hash the exact storage payload and bind its hash, title, audience notice, project, set, approver, destination and operation ID to confirmation. Claim by cloud, space and title before awaiting, append metadata approval durably with the existing `web/actions-record.js:14,95` journal, then recheck current eligibility and snapshot match at dispatch. Check for a preexisting title before create. Keep repository records readable through their current path. Confirmed replay gives the existing verified page. Timeout, malformed success or interruption leaves a durable claim and status may only reconcile via exact-title GET and a matching storage hash. Absence or mismatch leaves it uncertain. A definite pre-dispatch refusal may use a fresh approval. Status requires current membership and the original binding. Use one fixed error, `Confluence publication could not be confirmed.`, and a machine-readable outcome. Construct the link from the configured site and verified ID using `/wiki/pages/viewpage.action?pageId={id}`. [Cloud page-ID link](https://support.atlassian.com/jira/kb/how-to-link-a-confluence-page-on-a-jira-cloud-issue-via-rest-api/) Keep publication rows out of the agent-facing action record and retain only metadata for 90 days. Red first: a fixture-backed approved set can confirm one create, and concurrent/restarted replay cannot dispatch another. Verify with `node --test web/test/notes.test.js web/test/server.test.js web/test/actions-record.test.js web/test/agent-tools.test.js`.
   Deps: 2, 3.
   Traps: Existing download and repository compatibility. Unapproved, expired, cross-origin, foreign project, changed binding, revoked role, forged hash or failed journal append each yield zero creates. Retain only the result ID, IDs and hashes, fixed state and approver metadata. Preserve the legacy meeting visibility check.
5. **Expose the destination on the existing notes panel.** At `web/public/app.js:694,874` render a Confluence option for eligible approved notes with no target picker. Show exact frozen Markdown, title, site, space ID, parent ID, and the fixed notice that readers follow Confluence permissions and RFactory has not verified the audience. Submit only the preview's operation ID/hash, use the existing scoped request and stale-project guards, and show the validated link on success or fixed text with a status action on an uncertain result. Update the Confluence entry in `README.md` and the credential, single publisher, scope, status and rollback sections in `docs/operator-guide.md`. Red first: a bound approver sees the destination and exact text, while disabled and other-project views offer no Confluence controls. Verify with `node --test web/test/app.test.js web/test/server.test.js core/test/readme.test.js`.
   Deps: 4.
   Traps: Render provider and note strings as text. Keep the existing repository control and download. Never expose an upstream body or provider link.
6. **Lead release verification.** Run the full suites before merge and the post-merge sandbox steps below only with the owner's authorization. Red control: with the switch off the notes page sends no Confluence requests. Verify with `node --test core/test/scope.test.js core/test/confluence-write.test.js web/test/notes.test.js web/test/server.test.js web/test/app.test.js`, then record the live evidence under O4.
   Deps: 1–5.
   Traps: The first live write needs explicit owner OK. Only the lead handles credentials, real permissions and activation.

## Post-merge

1. Lead uses a private disposable space and parent, verifies the audience and least privileges, confirms one active publisher with a persistent journal, and records sanitized read-only permission and parent checks if needed. Verify the allow/deny fixture replay and the default-off control before activating any writer. If the API behavior differs, keep the binding off and resolve it before a live write.
2. With the owner's explicit OK, enable the binding on the isolated instance. Use disposable approved notes and verify no page before confirmation. Confirm once, compare title, IDs, canonical browser URL and escaped storage body, and repeat the action to verify the same page ID. Verify an account without create rights cannot dispatch. Save a sanitized create/replay recording and rerun the offline fixtures to check the observed contract. Keep O4 open until those checks pass.
3. Disable the test binding and remove its credential mount. Reconcile any uncertain attempt through read-only lookup. Preserve the journal and sanitized acceptance evidence.

## Tests

Run the targeted step checks, `npm --prefix core test`, `npm --prefix web test` with the existing Chromium setup, and `git diff --check`. Refresh the graph after code changes with `graphify update .`. Use recorded Confluence REST fixtures offline for all provider scenarios. Label documentation-derived and live captures by provenance so passing simulated transport tests cannot be mistaken for tenant verification.

## Rollback

Turn off the Confluence switch to stop new publications and remove the credential mount under normal release approval. Preserve the action journal. The lead can inspect the original space and title read-only to settle any uncertain result. Manage published pages through the site's normal editorial process.

## Deviations

None yet.

## Evidence

- Context7 returned the v2 page contract from its Confluence Cloud documentation and Atlassian OpenAPI indexes. Atlassian's scoped-token guidance confirmed the Basic authentication gateway. The exact permission tuple and live create recording remain open.

## Review triage

Pending lead review.
