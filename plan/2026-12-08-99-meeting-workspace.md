---
status: approved
issue: 99
spec: spec/2026-12-08-99-meeting-workspace.md
coders:
  4: agy # Independent browser work after the API contracts pass. Its fixture can run while the manager changes the bot notice.
tiers:
  1: "heavy — durable records, expiry, and restart recovery"
  2: "heavy — project access, approval identity, and recovery across the audit and filesystem"
  3: "heavy — isolates private input and output from shared call state and command paths"
  4: "standard — browser routes and rendering with a focused integration check"
  5: "standard — compatible notice message across the current web and desktop transports"
  6: "standard — package, documentation, and microVM acceptance"
reviewers:
  - "claude (plan) — check scope enforcement, recap durability, and typed-answer isolation"
  - "agy (plan) — check workflow, client contract, and executable acceptance"
  - "claude (diff) — independently verify the deployed entry points and invariants across the entire change"
files:
  - plan/2026-12-08-99-meeting-workspace.md
  - core/src/scope.js
  - core/test/scope.test.js
  - web/meetings.js
  - web/server.js
  - web/reads.js
  - web/notes.js
  - web/actions-record.js
  - web/call.js
  - web/Containerfile
  - web/public/index.html
  - web/public/meeting.html
  - web/public/meeting.js
  - web/public/app.js
  - web/public/style.css
  - web/test/meetings.test.js
  - web/test/meeting-browser.test.js
  - web/test/server.test.js
  - web/test/notes.test.js
  - web/test/call.test.js
  - web/test/vm-call.test.js
  - desktop/guest/agent/call.test.js
  - web/test/app.test.js
  - web/test/containerfile.test.js
  - bot/run.js
  - bot/test/run.test.js
  - README.md
  - docs/user-guide.md
  - docs/operator-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Give every Factory meeting a project workspace

Use the existing server-generated call session UUID for `/meetings/<id>` and the canonical project ID for access. Two calls with one Meet URL have distinct UUIDs. Keep the current generation checks for live actions. Show call and hearing status on open and reload, with meeting-specific outcomes and links back to existing authorised approval or project views. The Meet notice and project page provide the same workspace link. The project page also shows recent meetings.

Enable the feature per project with an explicit workspace member allowlist. Every meeting route and mutation requires signed-in global membership, an allowed project, and its workspace grant. Approval and deletion require the existing global approver role as well. Unknown, deleted, expired and inaccessible IDs return the same unavailable response for an authenticated member. Typed questions use the active project's current provider and read-only answer context. One question per requester may be outstanding, within the existing shared queue, deadline and budget. Only the requester receives the exchange. Persist the approved redacted recap, associated work IDs and statuses, and minimal meeting metadata. Retain the meeting record for 30 days after the call ends, with early deletion of ended records by workspace approvers. Agent dispatch remains in #51.

## Browser contract

- `GET /api/meetings/<id>` returns `{ id, project: { id, name }, state, hearing, started_at, ended_at, recap, outcomes, can_ask, can_delete }`. Use `joining`, `in-call`, `ended` and `interrupted` for meeting state, and the current hearing states while active. Use `{ state: 'awaiting-approval' | 'saved' | 'unavailable', markdown?, review_href? }` for the recap. Include Markdown only for a saved recap. `outcomes` contains `{ kind, id, state, href? }` for each supported work reference with its actual state. The current requester's optional `question` is `{ id, text, state, answer?, sources? }`, with `queued`, `working`, `answered`, or `failed`. When a requester has no active exchange, omit `question`.
- `GET /api/meetings?project=<id>` returns `{ meetings: [{ id, href, state, started_at, ended_at }], active_href: null | string }` for an authorised project. Return authenticated 404 with `{ error: 'meeting-unavailable' }` for an unknown or inaccessible meeting or project. This list provides the active workspace link to the project page. The event stream sends ordinary SSE data messages `{ type: 'meeting', meeting: <snapshot> }`, with a requester-specific snapshot at open and after relevant changes. A closed stream causes a snapshot refresh for the terminal status.
- `POST /api/meetings/<id>/questions` accepts `{ text }`. A successful queue returns `202 { id, state: 'queued' }`; use 400 `invalid-question` for invalid input, and 409 `stale-meeting`, `question-pending` or `queue-full` as applicable. Use the existing strict same-origin check and the `X-RFactory-Action: 1` header for typed requests and deletion. A successful delete returns 204.
- The server builds project links from the canonical slug discovered through the trusted project binding. Link to `/p/<slug>#notes`, `#actions`, `#share`, and `#investigation` for their respective current review panels. Include a link only when the existing panel can still present that exact associated item to the viewer. Otherwise retain the recorded outcome and omit the link. Revalidate a renamed project's slug when building links. A project lookup failure can omit links while still serving the authorised saved recap.

## Steps

1. `web/meetings.js` (new), `web/test/meetings.test.js` (new), and the lifecycle interfaces in `web/call.js:218–238,764–855`: build a bounded meeting store in a dedicated directory on the existing data volume, alongside the actions log. Store one validated record per UUID using mode 0600, atomic same-directory replacement, and file and parent directory sync before acknowledging a durable operation. Include canonical project ID, timestamps and terminal state, the approved redacted Markdown and approval hash when saved, plus allowlisted work references. Keep raw Meet links, raw audio, captions, tool payloads, typed exchanges and draft notes outside it. Bound records, body sizes and recent list output. Check expiry on reads and prune expired records. On restart mark an active record interrupted, with an end time bounded by its original call limit. Delete ended records through the same serialised store, keeping no user-visible content or recoverable pending save. The workspace's clock and storage root can be substituted in tests. Verify with `node --test web/test/meetings.test.js`, using a temporary directory and fresh store instances for restart, expiry, deletion, corruption and interrupted update cases.
   Deps: none
   Traps: Clock comparisons apply before serving, not just when the pruner runs. Validate UUIDs and keep filenames inside the data directory. Treat unreadable or corrupt records as unavailable. The workspace is on a single web replica and concurrent operations for one ID must be ordered. Do not use project or date heuristics to reconstruct old calls.

2. `core/src/scope.js:71`, `web/server.js:11–18,57–93,131–176,225–290,378–439,623–679`, `web/reads.js:21–35`, `web/notes.js:63–83,198–238`, `web/actions-record.js:15–35,51–87` and call lifecycle/emission in `web/call.js:71–79,218–238,703–740,764–865`: wire the store, record creation, live metadata, end state and recap approval. Use optional `meeting_workspaces` scope config as an object with `members` (canonical project IDs mapped to normalised email lists) and `origin` (the configured HTTPS public origin). Empty or missing project mapping means disabled. Reject invalid project IDs, identity lists and untrusted origin fields. The global member and project checks remain prerequisites. For enabled meetings add `GET /meetings/<id>`, `GET /api/meetings/<id>`, `GET /api/meetings?project=<id>`, `GET /api/meetings/<id>/events`, and `DELETE /api/meetings/<id>`. Register the meeting page and script with the existing static handling. Supply the snapshot, recent list and active link contract above to the browser before handing off step 4. Resolve the canonical project slug through `web/reads.js` for supported review links. Page, snapshot, recent list, and stream expose only allowed meeting fields. The stream sends an initial snapshot, then status and safe outcome changes for the exact current UUID and generation, and closes at end or access loss. New routes require workspace membership and use a uniform authenticated 404 for inaccessible, missing, expired and deleted meeting IDs. Recap review and approval reuse the #58 routes and preview hash. Apply the workspace grant to every legacy surface that can expose or mutate a workspace-bound note set, including GET list, download, current and replayed note events, approve, discard, edit, remove, propose, and publication preview, confirm and status. Filter lists and event projections per signed-in identity. Preserve the existing approver checks on mutations and publication. Test that a member and an approver lacking the workspace grant cannot read or change those sets. An authorised delete of an ended record invalidates workspace reads and legacy access to the bound note set and prevents pending approvals from recreating it. If the legacy discard route can discard an already saved snapshot, use the same deletion path and lock so it cannot leave the workspace showing a discarded recap. Use the existing same-origin write check for approval and deletion. Preserve the existing approval audit and its retention.

   On a valid human approval, save a private pending snapshot of precisely the redacted, hash-matched content the approver just confirmed, before appending the approval audit. Never expose a pending snapshot in GET, history or export. Key recovery on project, note set ID and hash, with the meeting UUID recorded on the new audit entry. Before retrying an ambiguous append, check for the exact existing audit entry. Promote only that staged snapshot after a durable matching audit entry. Recover across a restart between audit and final promotion. Keep existing approval, download and publication status coherent with the durable result. When the audit is absent on restart, discard the staged snapshot and show ended without a saved recap. When the audit is unreadable, fail closed and preserve the private stage for bounded recovery or expiry. A failed save remains distinguishable from success. After audit success and promotion failure, the existing approve endpoint accepts the original hash as a retry for that same staged approval, checks the current access and record state, and attempts only the missing promotion. A repeated approval after success is idempotent for the same hash. A differing hash or deleted record fails closed. The same-set lock spans staging, audit, promotion and deletion. When the live draft passes its existing 24-hour expiry or is discarded before approval, show ended without a saved recap. A staged approval follows the same recovery and 30-day expiry rules as its meeting. Capture only the work references explicitly associated with the current call, using actual state changes. Copy supported refs into the approved recap and link only to existing access-checked views. No workspace route grants permission to those targets. Verify with `node --test core/test/scope.test.js web/test/meetings.test.js web/test/server.test.js web/test/notes.test.js web/test/call.test.js`.
   Deps: 1
   Traps: Bind the UUID to the resolved project on the server. Never trust a caller-supplied project ID for an existing meeting. Project-wide event streams include speaker and question text, so use a restricted projection rather than forwarding those streams. Check broken storage, approvals racing with delete, replay after audit completion, restart before audit, concurrent duplicate approvals, draft expiry, and every workspace-bound legacy note path without the workspace grant. Workspace storage failure must leave already-working calls operable and the missing workspace visibly unavailable.

3. `web/server.js:57–93,378–446`, `web/call.js:283–305,318–507,571–620,764–865` and HTTP/call tests: add `POST /api/meetings/<id>/questions` behind the strict same-origin guard. Accept JSON with one bounded `text` value, normalise it and reject empty, oversized, malformed or privileged fields. A member must hold the project workspace grant and the server must resolve the ID to the current in-call generation. Return 202 for a queued question, 409 with a stable code for ended/stale or already queued, and an explicit busy response at the shared queue limit. Deliver typed input through the existing read-only answer pipeline with a requester-only sink. Keep it out of command classification and spoken answer emitters, including timer cues, errors, source events and shared follow-up state. Authorise sources using the frozen project binding and current provider validation. Apply existing time, round, redaction and spend rules. Share queue and budget, and do not let typed traffic abort a spoken lookup. Filter the latest typed question, reply, sources and status by authenticated requester in both the meeting snapshot and each SSE subscriber's projection, until the call ends. Neither content nor a private-question status indicator is sent to another member. Bind every asynchronous completion to the original requester, UUID and generation. Verify with `node --test web/test/call.test.js web/test/server.test.js` including a command-shaped typed request, spoken and typed overlap, disabled lookups, spending limit, two simultaneous requester snapshots and streams, reload, cancellation, log/audit redaction, and a late completion after a new call. Do not persist question text or sensitive failure details through the optional brain-input recorder.
   Deps: 2
   Traps: Only the existing read-only model tools may see the question. Do not route through `addressed()` or the legacy global event emitters. Do not use user text in callback URLs, provider selection, terminal commands or approval messages. Do not let typed turns update spoken follow-up context.

4. `web/public/index.html:69–139`, `web/public/app.js:1171–1376`, `web/public/style.css:103–106`, `web/public/meeting.html` and `meeting.js` (new), `web/test/app.test.js` and new `web/test/meeting-browser.test.js`: add the project workspace link and a bounded recent-meeting list, plus a compact meeting page using the approved snapshot, event and question routes. Show joining, hearing, in-call, ended, interrupted, recap awaiting approval and recap saved states when applicable. Give the signed-in user a typed input and private question status. Display labelled work states with authorised links back to existing panels. Use the existing review and approve-by-hash controls for drafts, plus a confirmed delete control for an ended record where the response grants it. Verify selected states, permission errors, form labels and follow-up progress with `node --test web/test/app.test.js` and the fixture browser test. State in the fixture whether Chromium is required and fail the microVM acceptance if it is absent.
   Deps: 2, 3
   Traps: Treat all model and meeting text as untrusted data. Render with the existing text-only patterns and validated local links. On reload reconstruct the page from the current meeting snapshot. Do not show typed replies in the shared DOM. Do not put meeting identity or approval payload in browser persistence.

5. `web/call.js:194–198,764–855`, `bot/run.js:29–31,449–471,656–692`, `web/test/call.test.js`, `web/test/vm-call.test.js`, `desktop/guest/agent/call.test.js` and `bot/test/run.test.js`: include the validated workspace URL in the existing visible Meet notice. Keep the raw call link as the first child stdin line and send an optional JSON workspace-link frame directly after it. The guest worker already forwards later control lines. The new worker accepts the optional frame, adds the URL once when the notice is sent, and handles late arrival with one link-only message if the notice was already sent. Keep current notice and captions-ready timing, audio retry, and normal behaviour for an earlier worker or an unconfigured project. Step 2 supplies the active workspace link to the project page independently of this notice change. Verify with `node --test web/test/call.test.js web/test/vm-call.test.js desktop/guest/agent/call.test.js bot/test/run.test.js` including raw first line, both listen modes, delayed frame arrival, invalid link, repeated events, fallback project link and old child compatibility. Exercise the raw link and JSON written in one chunk, the frame arriving before socket setup, and a guest frame rebuilt from split pieces.
   Deps: 2, 3
   Traps: The deployed Meet worker is in the guest closure as well as the web image. Keep the new workspace flag off on hosted projects until both versions are ready. Generate an HTTPS URL from the approved configured origin and UUID; do not copy request headers or use raw Meet links. Preserve the current source offer and participant notice.

6. `web/Containerfile:59–62`, `web/test/containerfile.test.js`, `README.md`, `docs/user-guide.md`, `docs/operator-guide.md`, and `graphify-out/`: include the new server modules in the explicit image copies, document enablement, project access, 30-day expiry, early deletion, and the destination's lifetime for published copies. Run the targeted suite below and the test-project acceptance in a disposable microVM. Run `graphify update .` once after all implementation edits. Review the complete diff before PR creation.
   Deps: 1, 2, 3, 4, 5
   Traps: Use disposable records and accounts. No production GitHub or CFactory change is part of acceptance. Use an offline fixture for audio and Meet chat, test origin and credentials only, and the normal signed-in application path in the browser. The microVM exercises the served routes. Reuse the injectable call child and the existing bot chat fakes for provider-facing inputs. The browser fixture does not inject meeting state into the DOM.

## Tests

- `node --test core/test/scope.test.js web/test/meetings.test.js web/test/call.test.js web/test/server.test.js web/test/notes.test.js web/test/app.test.js web/test/containerfile.test.js web/test/vm-call.test.js desktop/guest/agent/call.test.js bot/test/run.test.js` passes.
- In a disposable microVM, launch real Chrome against the fixture server and local Meet simulator, using the trusted-proxy header pattern from `web/test/server.test.js` with isolated browser identities and a synthetic test approver. Open the URL from the join notice. Reload during the call and observe hearing status. Submit a read-only typed question alongside a spoken one and verify channel isolation. End the meeting and approve the recap. Restart the server with the same data directory and retrieve the same approved recap at the same URL. Exercise a different project identity and confirm the unavailable response on the page, data and event routes.
- The local browser fixture uses the normal HTTP paths and an explicit required-Chrome setting, with output recording the exact source SHA and test counts. Check that no draft notes, raw Meet link, typed Q&A, audio, captions or tool results were written to the fixture meeting store. Verify successful retry when audit succeeded and promotion failed, ambiguous audit append with exactly one audit entry, concurrent duplicate approvals, both restart windows, and draft expiry. Verify expiry and manual deletion remove meeting content from the workspace.

## Post-merge

1. Separately authorise and verify the signed web and matched desktop guest release with the workspace feature disabled in hosted configuration.
2. With separate hosted test authorisation, opt in only the test project with explicit member identities and the canonical public origin. Use a disposable microVM observer and an authorised Meet host. Verify chat link, a private typed turn, approval, and same-link recap recovery. Record if the hosted test requires an owner. Keep the group readiness test and real agent dispatch tracked in #57 and #51.

## Rollback

Disable the workspace mapping to deny new meeting routes and suppress workspace links in future notices. Keep records private on the volume while rolling back code and the guest pin through the normal release process. If a rollback removes the running pruner, the operator deletes expired workspace files under the agreed retention policy. Existing audit entries and separately published recaps follow their existing retention.

## Deviations

None yet.

## Evidence

- 1 red: `node --test web/test/meetings.test.js` → meeting store module was missing.
- 1: `node --test web/test/meetings.test.js` → four restart, retention, retry and invalid-record checks passed.
- 2: `node --test core/test/scope.test.js web/test/meetings.test.js web/test/server.test.js web/test/notes.test.js web/test/call.test.js` → 250 passed, including workspace project and origin checks.
- 3: `node --test web/test/server.test.js web/test/call.test.js` → command-shaped typed input remained private and requester-isolated in call state, HTTP and SSE.
- 4: `node --test web/test/app.test.js web/test/meeting-browser.test.js` → project links, signed-in status, requester-only replies, and the same approved bytes after restart passed in required Chrome.
- 5: `node --test web/test/call.test.js web/test/vm-call.test.js desktop/guest/agent/call.test.js bot/test/run.test.js` → raw-link ordering, split frames, late link delivery and one-shot notices passed.
- 6: `RFACTORY_REQUIRE_BROWSER=1 node --test core/test/scope.test.js web/test/meetings.test.js web/test/call.test.js web/test/server.test.js web/test/notes.test.js web/test/app.test.js web/test/containerfile.test.js web/test/vm-call.test.js desktop/guest/agent/call.test.js bot/test/run.test.js web/test/meeting-browser.test.js` → 379 passed, 0 skipped at d573ca04888afa15066fc24bed4876c3a89d04f8 in the disposable microVM. Chrome ran as UID 1000 with only the fixture actions volume writable. The private reply, recap recovery, cross-project denial, and draft discard assertions passed.

## Review triage

- claude-plan r1: 4 findings
- claude-plan r1 F1 [blocker] Legacy note surfaces can bypass the workspace grant => fixed (step 2 scopes list, download, mutation, publication, and note events, with HTTP tests)
- claude-plan r1 F2 [blocker] In-process approval retry, duplicate submissions, and draft expiry lack rules => fixed (step 2 defines retry and the Tests section names each failure window)
- claude-plan r1 F3 Requester isolation is underspecified on streams => fixed (browser contract and step 3 require per-subscriber projections and a two-user stream test)
- claude-plan r1 F4 VM transport compatibility is missing a regression check => fixed (step 5 specifies both VM forwarding and guest reconstruction checks)
- agy-plan r1: not obtained (timed_out)
- claude-diff r1: not obtained (timed_out)
- claude-diff r2: 4 findings
- claude-diff r2 F1 [blocker] The meeting store is outside the mounted persistent actions volume => fixed (c0a1f15 puts it under the mount and exercises restart with only the fixture actions directory writable)
- claude-diff r2 F2 Discarding a draft also deletes its meeting => fixed (c0a1f15 preserves the meeting and verifies that no saved recap remains)
- claude-diff r2 F3 A failed finish leaves a permanent joining state until restart => fixed (c0a1f15 hides active records without a live call and ends their event stream)
- claude-diff r2 F4 The project page has no browser-independent link test => fixed (c0a1f15 and d573ca0 verify the list, workspace link validation, and gated response)

The agy run emitted two partial blocker findings before timing out. Both were confirmed from the existing routes. The browser contract now assigns the backend project-page link to step 2, and step 4 owns browser rendering. It defines response and SSE shapes, same-origin headers and error codes, and uses the canonical project slug for existing panel links. Claude's cited requirements and line ranges were checked against the worktree.
