---
status: approved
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
  - core/test/confluence-notes-fixtures.test.js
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
| O1 Review exact notes and target and enforce approval and current authority | Recorded authority, owner-only routes, deferred final-GET and hostile storage tests | pre-merge |
| O2 Create one child page and safely repeat the approved publication | Held claim and restart tests on both sides of the dispatch marker | pre-merge |
| O3 Default off, file-backed credentials, fixed errors and metadata-only records | Credential negatives, response/journal/log redaction and existing publication tests | pre-merge |
| O4 Lead verifies the first live page, same-ID replay and missing-create denial | Sanitized sandbox evidence and fixture replay after the owner's OK | post-merge |

## Steps

1. **Read-only contract capture, lead only.** Use Context7's Confluence Cloud v2 docs and OpenAPI indexes for page lookup, space operations, exact-title filtering and the HTTP 200 create response. Save public examples in `core/test/fixtures/confluence-notes-rest.json` with documentation provenance. With approved credential access, record the bound parent's GET and space-operations GET as the named account with page-create permission and again with it absent. The parent response must be current and match the bound page ID, space ID and `_links.base` origin in both cases. Establish the exact create operation/targetType tuple from the recorded allow and deny responses. The v2 schema does not enumerate the tuple. Sanitize before saving. Keep only necessary fields, remap account and destination identifiers consistently to fixture values, strip Authorization headers and private content, and check locally for the raw token, Basic pair and Base64 pair before writing or sharing any capture.

   Add a standalone `core/test/confluence-notes-fixtures.test.js` using Node's built-in test runner and fixture JSON alone. Require separate tenant-capture provenance for allow and deny, matching binding/parent/space/base and an allowed operation tuple present in allow and absent in deny. Assert a strict allowlist for persisted fields and reject auth headers, credential fields or secret-shaped strings. Red first: a documentation-only capture or a deny capture with the create tuple fails the fixture check. Verify with `node --test core/test/confluence-notes-fixtures.test.js` before the sink exists. If authorized recordings are unavailable, record the authority check as blocked on the owner and keep the writer unavailable. Passing the documentation examples does not satisfy the check.

   **Separate scope provisioning check.** The documented minimum is `read:page:confluence` for `GET /pages/{id}` and `GET /pages`, `read:space:confluence` for `GET /spaces/{id}/operations`, and `write:page:confluence` for `POST /pages`. On the Atlassian provisioning screen, inspect that the token is scoped for Confluence and that the selected scopes equal exactly those three before revealing the secret. Record the product, the scope names and pass/fail only. Mount the token from that exact issuance. A classic unscoped token, extras, missing scopes or an issuance whose scope selection cannot be verified fail this read-only check. Do not infer token scopes from the account permission capture or from successful GETs. [Page API](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page/), [permitted operations](https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-operation/), [scoped tokens](https://support.atlassian.com/confluence/kb/scoped-api-tokens-in-confluence-cloud/)

   Deps: none.

   Traps: Credential access requires owner authorization. This step makes only GET requests to Confluence. A live POST remains step 6.
2. **Bind one destination.** In `core/src/scope.js:102,232,368` and `web/server.js:560,782–792`, gate a single Factory project's `confluence_notes` on notes and `RFACTORY_CONFLUENCE_NOTES=on`. Accept exactly `cloud_id`, `site`, `space_id`, `parent_page_id`, `approver_email` and `token_file`. Require a UUID Cloud ID, a canonical HTTPS `*.atlassian.net` origin, bounded positive decimal ID strings and a single-line normalized email. The absolute mode-0600 regular file contains a single scoped token. Use `approver_email` as its Basic username. Reuse private-file and credential identity checks, reject inode aliases and duplicated token values in other credential files, and refuse inline token fields. Extend startup credential-env refusal to Confluence as well as the existing Jira check. Refuse Confluence token or Basic credential environment variables regardless of gate state and allow the feature switch. Register the raw token, Basic pair and Base64 pair with the redactor before any provider request. Keep loaded credentials private.

   Red first: a valid enabled binding loads one private token and a second binding is refused. In `core/test/scope.test.js` and `web/test/server.test.js`, also reject a non-0600 mount, a distinct hard-link path to the same inode, a distinct file with the same token value, inline credentials, and startup token/Basic environment credentials, including with the gate off. Instrument filesystem calls to assert zero stat, resolve, open or read operations on the configured credential path with the gate off, even when another credential is loaded. Verify with `node --test core/test/scope.test.js web/test/server.test.js`.

   Deps: none.

   Traps: Synthetic credentials only. A Confluence binding must work without the repository publication key.
3. **Add a small Confluence REST sink.** Add `core/src/sinks/confluence-write.js` and `core/test/confluence-write.test.js`, using step 1's recorded fixtures. Build paths at the fixed `api.atlassian.com/ex/confluence/{cloudId}/wiki/api/v2` HTTPS root. Reuse the Jira sink's timeout, response cap, redirect refusal and one-shot POST technique. Read the current parent by ID and compare its space and `_links.base` origin with the binding, then require the recorded create permission from `GET /spaces/{id}/operations`. Make `GET /pages` with `space-id`, `title`, `status=current` and `body-format=storage` the final predispatch GET. Accept an empty result only with a well-formed response and no continuation in the header or body. Verify page identity, title, parent and space locally for read-only status. Refuse continuation without following any server-supplied links.

   The only write is `POST /pages` with `spaceId`, `parentId`, `status: "current"`, title and `body: {representation: "storage", value}`. Accept a 200 only with the verified numeric ID, current status, exact title, space and parent. Strip provider details at the boundary. The sink must call the synchronous `isLive()` predicate immediately before POST fetch, with no intervening await, following `core/src/sinks/jira-write.js:45–48`. A false result is a definite pre-dispatch refusal. Red first: an allowed preflight and complete empty lookup yield exactly one validated create, while a false `isLive()` yields zero POSTs after all GETs complete. Verify with `node --test core/test/confluence-notes-fixtures.test.js core/test/confluence-write.test.js core/test/jira-write.test.js`. Cover recorded denial, changed parent, foreign page, continuation, malformed JSON, hostile links, timeouts, HTTP 421 and provider errors with echoed credentials. Count POSTs on loopback to detect transport retries.

   Deps: 1's authorized authority recordings and passing fixture check. Until then authority and enabled writing are blocked on the owner. The transport shape may be tested independently with documentation examples.

   Traps: No upstream URLs for requests or returned links. No update, delete, permission mutation or POST retry.
4. **Wire the existing notes manager, journal and routes.** In `web/call.js:1022` and `web/notes.js:91,239`, snapshot only the non-secret destination when notes start. At `web/server.js:317–342,670,831`, require current project membership and the current approver role, then match the authenticated caller to the named token owner for preview, confirm and status before any provider request or publication details. Preserve the same-origin action guard. Require an empty preview object, exactly operation ID and hash for confirm, and only operation ID plus the existing project selector for status. Reject extra destination or Markdown fields in bodies or queries. In `web/test/server.test.js`, use a second valid approver in the same project and the real owner's valid operation ID/hash. Assert all three verbs refuse that user, the owner cannot send extra fields, and both kinds of refusal reveal no preview, status or link and send zero creates.

   In `web/notes-publication.js:38,93,152,189`, derive `Standup YYYY-MM-DD <set UUID>` and build one XML `<pre>` with one escaped text node from the frozen Markdown. Bind the original notes approval hash, the exact storage payload hash, title, audience notice, project, set, owner, destination and operation ID to confirmation. Use the Jira-style boundary callback to recheck the current approved, unexpired set, role, project, binding and payload and recompute `notesHash({ text: set.frozen, setId, projectId })` against the hash stored by `web/notes.js:239–262` for the original notes approval. Check both after the final GET and synchronously at the POST boundary after all asynchronous work, including the dispatch-marker append. This check also rejects XML-invalid characters and text changed under the current redactor. In `web/test/notes.test.js` defer the final title GET, discard or expire the notes in separate cases, and then release an empty response. Both must send zero POSTs. Assert frozen text that diverges from the original approval fails even with a matching later preview hash. For the hostile fixture include angle brackets, ampersands and macro-like text. Assert the serialized POST contains exactly one `pre` text node and that its decoded text equals the original frozen Markdown. Backslash escaping from `toMarkdown` does not satisfy XML escaping. Assert zero POSTs for an XML-invalid character and for a redaction mismatch.

   Hold the in-process claim by cloud, space and title before awaiting and throughout the lookup. In the existing `web/actions-record.js:14,95` journal, append metadata approval before dispatch, and append a separate fsynced dispatch marker only after a complete empty title lookup. An existing matching page, incomplete result or failed append yields zero creates. A definite veto before fetch can record no-write and permit a new preview. A marked attempt whose result was lost or never persisted can only reconcile through GET and exact title, space, parent, current status and payload hash verification. An approval-only row never adopts an existing page or triggers a recovery POST. A marked attempt whose lookup is absent or mismatched remains uncertain. Red first: interrupt before the marker with a matching page present and assert it is never adopted; interrupt after an accepted POST with its response lost and assert that same-process retry and restart never send a second POST. Also test two confirmations while the first lookup is held, and journal failure at each pre-POST append. Keep repository records readable through their current path.

   Use fixed failure text, `Confluence publication could not be confirmed.`, and a machine-readable outcome. Construct the link only from the configured site and verified page ID using `/wiki/pages/viewpage.action?pageId={id}`. Keep publication rows out of the agent-facing record and retain only fixed state, IDs, hashes and approver metadata for 90 days. Plant the raw token, Basic pair and Base64 pair in upstream preflight and POST failures. Assert each is absent from the HTTP response, journal and captured logs. Verify with `node --test web/test/notes.test.js web/test/server.test.js web/test/actions-record.test.js web/test/agent-tools.test.js`. [Cloud page-ID link](https://support.atlassian.com/jira/kb/how-to-link-a-confluence-page-on-a-jira-cloud-issue-via-rest-api/)

   Deps: 2 and 3. Enabled-path integration and acceptance are blocked while step 1's authorized authority recordings are missing.

   Traps: Preserve the legacy meeting visibility check, download and repository publication. Unapproved, cross-origin, foreign-project, changed-binding, revoked-role and forged-hash requests yield zero creates.
5. **Expose the destination on the existing notes panel.** At `web/public/app.js:694,874` render a Confluence option for eligible approved notes with no target picker. Show exact frozen Markdown, title, site, space ID, parent ID, and the fixed notice that readers follow Confluence permissions and RFactory has not verified the audience. Submit only the preview's operation ID/hash, use the existing scoped request and stale-project guards, and show the validated link on success or fixed text with a status action on an uncertain result. Update the Confluence entry in `README.md` and the credential, single publisher, scope, status and rollback sections in `docs/operator-guide.md`. Red first: a bound approver sees the destination and exact text, while disabled and other-project views offer no Confluence controls. Verify with `node --test web/test/app.test.js web/test/server.test.js core/test/readme.test.js`.
   Deps: 4. Page acceptance waits for the recorded authority check in step 1.
   Traps: Render provider and note strings as text. Keep the existing repository control and download. Never expose an upstream body or provider link.
6. **Lead release verification.** Run the full suites before merge and the post-merge sandbox steps below only with the owner's authorization. Red control: with the switch off the notes page sends no Confluence requests. Verify with `node --test core/test/confluence-notes-fixtures.test.js core/test/scope.test.js core/test/confluence-write.test.js web/test/notes.test.js web/test/server.test.js web/test/app.test.js`, then record the live evidence under O4.
   Deps: 1–5.
   Traps: The first live write needs explicit owner OK. Only the lead handles credentials, real permissions and activation.

## Post-merge

1. Lead uses a private disposable space and parent, verifies the audience, confirms one active publisher with a persistent journal, and repeats the step 1 scope provisioning check for the credential being mounted. Verify the separate recorded account-permission check and allow/deny fixture replay and the default-off control before activating any writer. If the API behavior differs, keep the binding off and resolve it before a live write.
2. With the owner's explicit OK, enable the binding on the isolated instance. Use disposable approved notes and verify no page before confirmation. Confirm once, compare title, IDs, canonical browser URL and escaped storage body, and repeat the action to verify the same page ID. Verify an account without create rights cannot dispatch. Save a sanitized create/replay recording and rerun the offline fixtures to check the observed contract. Keep O4 open until those checks pass.
3. Disable the test binding and remove its credential mount. Reconcile any uncertain attempt through read-only lookup. Preserve the journal and sanitized acceptance evidence.

## Tests

Run the targeted step checks, `npm --prefix core test`, `npm --prefix web test` with the existing Chromium setup, and `git diff --check`. Refresh the graph after code changes with `graphify update .`. Use recorded Confluence REST fixtures offline for all provider scenarios. Label documentation-derived and live captures by provenance so passing simulated transport tests cannot be mistaken for tenant verification.

## Rollback

Turn off the Confluence switch to stop new publications and remove the credential mount under normal release approval. Preserve the action journal. The lead can inspect the original space and title read-only to settle any uncertain result. Manage published pages through the site's normal editorial process.

## Deviations

- Owner directed steps 2–5 to run offline while the step 1 tenant check is blocked. The test permission tuple is synthetic. Production supplies no permission tuple, so setting the switch cannot activate a writer.
- The notes manager snapshots the non-secret binding in its existing `startCall` entry point. The existing caller in `web/call.js` already passes the bound project ID.

- Step 2 review: check the loaded credential values as well as current peer files. Reject a Confluence mount sharing the source key's device and inode before parsing its contents.
- Steps 3–4 review: dispatch still requires create permission. A marked attempt can reconcile with read access to the bound parent and an exact title, destination and payload match.
- Step 4 review: a daily journal file must be synced along with its directory before its first append is acknowledged. Recheck after a failed sync or when a new file is opened.
- Steps 4–5 review: use the project notes list to expose outstanding dispatch and uncertain rows after restart. Only the current bound owner with project membership and the approver role sees the operation ID, set ID, project ID, title and bound site. The recovery control only requests status.
- Steps 4–5 review: reject body framing on status and drain rejected requests. Clear stale operation IDs after a definite refusal or missing status. Verify the destination fields, audience notice, uncertain message and approver gate on the notes panel.

- Steps 4–5 restart re-review: retain succeeded recovery rows for the journal retention window. Return the verified page ID and link only after checking the current owner, binding, project, role and meeting access. Resolve meeting IDs in one journal pass per listing.
- Step 5 restart re-review: a fresh authorized listing restores a refused status check. The panel can display the verified link from a listing even while the status response is in flight.
- Restart review: a set whose notes journal row was pruned has no meeting left to check. It fails meeting access on every route, so recovery omits it and a status check returns 403. A retained notes row with no meeting stays visible to its bound approver.

## Evidence

- Context7 returned the v2 page contract from its Confluence Cloud documentation and Atlassian OpenAPI indexes. Atlassian's scoped-token guidance confirmed the Basic authentication gateway. Exact tenant permission tuple and allow/deny recordings are blocked on owner-authorized read-only access. Live create recording remains pending the owner's separate OK.

- Step 1 authority and scoped issuance verification: **BLOCKED (owner action)**. The standalone fixture suite explicitly skips the tenant check. No tenant credential, capture or operation tuple has been verified.
- 2 red: `node --test --test-name-pattern=Confluence core/test/scope.test.js web/test/server.test.js` → 2 failed before binding and startup support.
- 2: `node --test core/test/scope.test.js web/test/server.test.js` → 140 passed.
- 3 red: `node --test core/test/confluence-write.test.js` → missing confluence-write.js before implementation.
- 3: `node --test core/test/confluence-notes-fixtures.test.js core/test/confluence-write.test.js core/test/jira-write.test.js` → 16 passed, tenant authority explicitly skipped.
- 4 red: `node --test --test-name-pattern=Confluence web/test/notes.test.js` → 2 failed before publication manager implementation.
- 4: `node --test web/test/notes.test.js web/test/server.test.js web/test/actions-record.test.js web/test/agent-tools.test.js` → 165 passed.
- 5 red: `node --test --test-name-pattern="notes repository publication" web/test/app.test.js` → eligible view lacked the Confluence control.
- 5: `node --test web/test/app.test.js web/test/server.test.js core/test/readme.test.js` → 136 passed.

- Diff review fixes, lead reruns (red = the previous commit's sources with the new tests):
  - 0c37997 (recovery status, verified link, one journal pass): changed suites 3 failed, then 85 passed; both full suites 1148 passed, 0 failed, 2 skipped.
  - febc15c (recovery denied when the notes row is pruned; committed as WIP on 2026-12-12, verified 2026-12-17): 2 failed on 0c37997's sources, then 48 passed; both full suites 1150 passed, 0 failed, 2 skipped.
- Not checked: any live Confluence call (step 1 blocked); the daily prune end to end (the new tests set up the pruned-row state directly).

## Review triage

- Codex plan review, seven findings addressed in the draft.
- P1 Recovery marker: steps 3–4 separate approval from dispatch and test both sides after restart.
- P1 Still-approved bytes: steps 3–4 recheck the original approval and liveness at the POST boundary.
- P1 Hostile storage text: step 4 specifies decoded text equality and both no-write controls.
- P1 Bound token owner: step 4 covers all three verbs and strict request input.
- P2 Credential negatives: steps 2 and 4 specify file, startup and provider failure controls.
- P2 Token scopes: step 1 records scope selection separately from account authority.
- P2 Standalone fixture check: step 1 runs before the sink and states which work is blocked without tenant captures.

Lead triage of the diff reviews:

- Codex diff reviews: journal durability at day rollover, credential isolation, refusal handling, restart recovery for uncertain operations => fixed in f4ba88b; recovery status after a transient 403, verified-link persistence, one-pass meeting resolution => fixed in 0c37997; recovery when the notes row is pruned (4fa1fc67, P2) => fixed in febc15c.
- agy re-review (plan mode): READY.
- Codex re-review 87814e56 of febc15c (team-59, managed by a Fable agent): no P1/P2.
