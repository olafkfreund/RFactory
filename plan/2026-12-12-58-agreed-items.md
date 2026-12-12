---
status: approved
issue: 58
spec: spec/2026-12-12-58-agreed-items.md
coders:
  1: codex # Independent switch validation with existing scope fixtures.
  2: codex # The action lifetime and write boundary are security- and concurrency-sensitive.
  3: codex # The source binding and project routes require security-sensitive integration tests.
  4: agy # Independent page work using the agreed response shape.
tiers:
  1: "standard — scope validation and local runner passthrough with configuration checks"
  2: "heavy — execution authority, concurrent claims and the dispatch boundary"
  3: "heavy — approved source validation, duplicate prevention and project and meeting access"
  4: "standard — project page controls and refresh behavior with UI regression checks"
  5: "standard — lead browser integration check and graph refresh"
reviewers:
  - codex # Independently review lifetimes, authorization and recovery.
  - agy # Independently review page behavior and the boundary with Confluence.
files:
  - plan/2026-12-12-58-agreed-items.md
  - core/src/scope.js
  - core/test/scope.test.js
  - deploy/pod.sh
  - core/src/sinks/cfactory-write.js
  - core/test/cfactory-write.test.js
  - web/actions.js
  - web/call.js
  - web/test/actions.test.js
  - web/test/call.test.js
  - web/notes.js
  - web/server.js
  - web/test/notes.test.js
  - web/test/server.test.js
  - web/public/app.js
  - web/test/app.test.js
  - web/test/meeting-browser.test.js
  - graphify-out/** # Graph refresh after code changes.
dependencies: []
---

# Plan: Propose a backlog card from an approved standup action item

Ship one manual post-call create operation for a retained, page-approved action item in a writable CFactory project. A separate action approval is the sole dispatch path. Use the existing default card repository, writer and journal. The first #58 slice implemented in-call create, owner and close. Its spec section 11 explicitly deferred post-call proposals. The approved parent intent decision 5 reserved that exception for a new decision. The available #57 thread contains no live result on proposal timing. Approval of this plan authorizes the narrow exception directly. Post-call closing and moving need their own completion-evidence decision.

The parallel #59 Confluence slice may edit the same `web/notes.js`, `web/server.js`, `web/public/app.js` and test files. This slice edits action handling, proposal eligibility and routing, and the per-note controls. Coordinate adjacent changes in the approved-set list and rendering. In `core/src/sinks/cfactory-write.js` the change is limited to the card writer's `apply` method. Preserve existing approval and download behavior, frozen Markdown and recap bytes, publication routes and bindings, and publication adapters. Run the publication regressions after integration.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Stage an exact backlog card from an approved note with zero writes before action approval | Real notes route, fake writer and project page preview | pre-merge |
| O2 One separate valid decision writes at most once and records the result under the source project | Action and server checks for authorization, expiry, duplicates, outcomes and audit failures | pre-merge |
| O3 Off by default with existing notes, publication and in-call behavior preserved | Scope, notes, server and UI regressions, including byte-exact download | pre-merge |

## Steps

1. At `core/src/scope.js:185–206`, `core/test/scope.test.js` and `deploy/pod.sh:97–105`, add the optional boolean `agreed_items_enabled` paired with `RFACTORY_AGREED_ITEMS=on`. Follow the notes convention for absent/off and invalid types or mismatches. On requires a CFactory source, projects, notes and writes. Forward the environment switch in the local pod runner with the existing notes pattern. Verify with `node --test core/test/scope.test.js` and `bash -n deploy/pod.sh`.
   Deps: none.
   Traps: scope validation owns enablement. Ship the feature off and reuse current credentials and mounts.

2. At `web/actions.js:25–41,78–87,118–182,235–435` and `web/call.js:83–93`, add a typed `submitAgreedCard(note, email, { projectId, setId, meetingId, sourceHash, sourceExpiresAt, current })`. Get a fresh writable project binding and use the existing validator and effects to build `create_card` with the exact stored title, `backlog` and the configured default repository. Freeze and hash the payload with origin `approved_note`, project, repository ID/path, note/set/meeting IDs and page approval hash. Set expiry to the earlier of ten minutes and source expiry. Return the normal action reply. The trusted `current(email)` callback checks the retained approved source, exact hash, caller access and frozen call repository. Check the proposer while staging and the actual approver on decision.

   Reuse enqueue, journal, reject, execution and recovery. Apply separate caps of five recording or pending entries for post-call and ordinary call proposals. Keep pending post-call entries through call start/end. Keep their source-note results and exclude their events from call streams, replay and speech. Apply the existing meeting visibility policy to these rows and recovered history.

   At `core/src/sinks/cfactory-write.js:91–116`, give the agreed-card path an optional async pre-send hook. Run it after the writer connects and within the existing write deadline. Use the existing project resolver (`web/reads.js:28–34`) in the hook to re-read the approved project, require the matching project ID and writable status, and compare the repository ID and displayed path against the hashed payload. A failed read or changed binding refuses the write. After the hook resolves, recheck the deadline and synchronously check the switch, approver role, approved source hash, meeting access and expiry through `checkBeforeSend`. Call `callTool` without another await between those checks and dispatch. Keep the synchronous grant hook for existing callers. Journal a pre-send refusal as such and retain existing uncertain behavior after possible dispatch.

   Verify with `node --test web/test/actions.test.js web/test/call.test.js core/test/cfactory-write.test.js`. Red test before the fix: hold the writer connection open during an approval, remove the repository from the project or change its displayed path, then release the connection. The fresh binding read must occur after connection and the fake client must see zero `callTool` sends. Also defer the binding read past the writer deadline and verify that a late successful read cannot send. Test staging without a call, survival across call rotation, and revocation of source access while the binding read is in flight.
   Deps: none. Use an enabled fixture and a fake source callback.
   Traps: claim approval before awaiting the audit and preserve the ordinary call's work budget and elevated grant requirements. Audit failure before dispatch produces zero writes. Generic provider failure is insufficient proof for a repeat create.

3. At `web/notes.js:12–39,60–68,91–96,128–169,182–217,239–265,291–305` and `web/server.js:91–105,187–204,301–314,348–385,644–678`, connect the source contract under the existing project-scoped, same-origin notes proposal route. Accept exactly `{ "what": "agreed_card" }` with no caller-supplied title or destination. Require an ended, unexpired and originally writable set in the final `approved` state and a nonblank action title of at most 200 UTF-16 code units. Build the exact title from the approved stored, redacted wording and run the existing card validator. Stage through the typed path without invoking `brain.propose` or the ordinary model-backed request path. Use the frozen call repository IDs and current meeting visibility. Offer `can_propose_agreed_card: true` only on eligible note rows for the approver. The server still checks live authority when a project binding changes after rendering. Claim once per note before awaiting the action manager. Block duplicate creates if a prior create for the note is in flight, successful or has an unresolved outcome, including an in-call create. Allow another proposal after a confirmed no-write refusal, rejection or expiry. Keep the note status current even if a decision result arrives just as staging returns.

   Enforce the originating project ID on the action decision route even if the action is hidden from that caller. Check meeting access on list and decision as appropriate. Verify with `node --test web/test/notes.test.js web/test/server.test.js` using the real managers and route in the integration fixture. Red test before the fix: real HTTP staging from a retained approved action item should return pending with zero writes, and the same request in another project should fail. Today the valid post is rejected. Also cover concurrent proposals, in-call success or uncertainty, membership loss, source discard, expiry, feature off and unchanged download bytes.

   Add a route regression that captures a preview hash, edits the action item's text without changing its ID, submits the old hash and attempts to stage. Assert that neither request creates a pending action or calls the writer. Force a recap save failure with the new hash and repeat the staging check while that hash is retained in `save-failed`. Only successful approval of the new wording allows staging, and the proposal must carry the exact newly approved title. Seed a separate action item with a synthetic secret registered with the real redactor. Inspect the Actions preview, serialized action journal and fake writer arguments after separate approval for absence of the raw marker and confirm the exact redacted title. Assert zero `brain.propose` calls during staging and zero writer calls before action approval.
   Deps: 1, 2.
   Traps: use retained structured notes, rather than parsing the Markdown or persisted recap. Keep in-call, Jira and publication code paths intact. Recheck scope after asynchronous work.

4. At `web/public/app.js:472–552,578–607,659–671,1459–1464` and `web/test/app.test.js`, add **Propose backlog card** only when the approved action item has the server eligibility flag and the viewer can approve. Post the fixed operation and refresh notes and actions. Show the exact title, destination and effects in the existing Actions preview with its separate hash-only Approve and Reject buttons. Refresh post-call rows after decisions and on the existing page polling cadence, reconciling stale rows from the scoped response independently of the live call stream. Verify with `node --test web/test/app.test.js`. Assert Propose sends no approval, the existing Actions button sends the hash, and unapproved/off/member views have no control.
   Deps: none. Use the step 2 and 3 response contracts in fixtures.
   Traps: render note text as text and preserve ordinary call stream updates. Keep the publication renderers outside this change.

5. In `web/test/meeting-browser.test.js`, the lead adds a project-page check with a fake writer. From an approved action note between calls, verify only the separate action approval invokes the writer. Run `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME="$(command -v chromium)" node --test web/test/actions.test.js web/test/notes.test.js web/test/server.test.js web/test/app.test.js web/test/meeting-browser.test.js`. Use an explicit Chromium path in `RF_TEST_CHROME` or `CHROMIUM_BIN` where Chromium is outside `PATH`. Record that the browser case ran and passed. Refresh `graphify-out/` with `graphify update .`, review the diff and link all three artifacts in the PR with `Refs #58`.
   Deps: 1, 2, 3, 4.
   Traps: verify the normal project page. Shared deployment and credential-backed checks stay with the lead after owner authorization.

## Post-merge

1. The lead can enable the paired switch in an isolated writable project after owner approval. Use a disposable action item and confirm note approval and staging each write zero cards. Approve the proposal and verify one backlog card, its journal entry and unchanged download. Record the outcome on #58 before enabling shared use.

## Tests

Run the targeted commands above, then the core and web suites with the existing Chromium setup. Check disabled behavior, exact and separate approvals, zero dispatch in refusal cases, one successful write and unchanged approved Markdown. Include existing in-call, Jira follow-up and GitHub publication regressions.

## Rollback

Remove the paired opt-in or set the scope flag false and the environment switch off through the normal release process. Pending proposals are in memory and are never resumed on startup. Retain existing action records and reconcile any uncertain result against the board before repeating it.

## Deviations

- Step 4 was implemented by Codex (gpt-6.2-astra) instead of agy: agy coding is blocked on this host (version 1.5.29 fails its guard probe). agy still reviews the diff in plan mode.

- Diff review, step 3. Page approval on a writable project binds each stored action ID and exact title as well as the rendered Markdown. A whitespace-only title edit invalidates the preview.
- Diff review, step 2. The Actions panel retains the newest 100 agreed-card results across calls. The same count cap applies during restart recovery. Eviction affects in-memory display only.
- Diff review, step 4. Project resolution advertises agreed items when the feature is enabled and the project contains its default repository. Other pages use the local countdown timer.
- Diff review, step 5. At the lead's request, Codex added and ran the required Chromium project-page case with the real notes and actions managers and a fake writer.

- Re-review, step 2. Rejection and expiry of an agreed card publish the final no-write state to the note in memory and attempt the journal append. A failed append can leave the terminal row absent from the journal. The old approval is unusable and the note can stage a new proposal.
- Re-review, step 4. A project page with staging unavailable keeps polling Actions for each tracked agreed card. A successful snapshot ends tracking when it shows a terminal result or omits the card after its approval deadline. The page hides approval controls at the deadline even if the last snapshot still shows the card as pending.

## Evidence

Lead-run, 2026-12-12 (red = the previous commit's sources with the new tests; green = the commit).

- 1-4: changed suites 9 failed on the approved-plan sources, 447 passed at dc33c87; both full suites 1134 passed, 0 failed.
- Diff review fixes (b7deb22): 3 failed, then 192 passed; full 1136 passed.
- Coverage tests (9437459): 193 passed against the existing code; full 1137 passed.
- Re-review fixes: 3479e1c 3 failed then 106 passed (full 1140); 43a5c3c 2 failed then 44 passed (full 1141); ff21632 2 failed then 45 passed (full 1142); 4acea35 2 failed then 46 passed (full 1143, 0 failed, 2 skipped without Chromium).
- 5: `CHROMIUM_BIN=<chromium> RFACTORY_REQUIRE_BROWSER=1 node --test web/test/meeting-browser.test.js` → 2 passed, 0 skipped (note approval and staging send no writes; the Actions click sends one).
- `bash -n deploy/pod.sh` passed; `graphify update .` refreshed `graphify-out/**`.
- Not checked: a credential-backed CFactory write on the deployed page (the switch stays off by default).

## Review triage

- codex r1: 4 findings
- codex r1 F1 [blocker] repository binding could drift while the writer connects => fixed (step 2 and spec dispatch rule)
- codex r1 F2 stale note approvals and a retained hash after failed save needed route coverage => fixed (step 3 and O1)
- codex r1 F3 card redaction and model-free staging needed explicit coverage => fixed (step 3 and O1)
- codex r1 F4 the Chromium check could skip => fixed (step 5)

Lead triage of the diff reviews:

- codex diff r1: P2 page hash didn't bind the exact title; P2 unbounded history; P2 polling when disabled; P2 missing Chromium case => fixed in b7deb22.
- agy diff r1 (plan mode): NOT READY for the missing step 5; medium coverage gaps (rejection, non-approver 403, extra body fields, stale-row reconciliation) => tests added in 9437459; low polling note => fixed in b7deb22.
- codex diff r2: P2 journal failure stranded a proposal; P2 polling stopped with a pending card => fixed in 3479e1c.
- codex diff r3-r5: polling edge cases mid-dispatch and at the deadline => fixed in 43a5c3c, ff21632, 4acea35.
- Opus diff review (team-58, run 2f51af32): no P1/P2. Below threshold, not fixed here: other open tabs can miss a result whose write runs past the deadline (same as before this change); a cached "0 min left" label after the deadline (buttons hidden, server refuses); multi-card and overlapping-reply cases covered by reading only.
