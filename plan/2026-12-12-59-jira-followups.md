---
status: approved
issue: 59
spec: spec/2026-12-12-59-jira-followups.md
coders:
  1: codex  # Independent scope validation with synthetic credentials.
  2: codex  # Independent Jira authorization and transport tests with injected fetch.
  3: codex  # Heavy integration across proposal claims, execution and recovery.
  4: agy    # Independent page and note export coverage against the action contract.
tiers:
  1: "heavy — credential isolation and project binding"
  2: "heavy — project permissions and external mutations"
  3: "heavy — proposal integrity, concurrency and durable execution"
  4: "heavy — approval UI must represent the exact write"
  5: "heavy — lead-only credential provisioning and live writes"
reviewers:
  - codex  # Review plan against the binding, authority and recovery requirements.
  - agy    # Review the integrated diff for a bypass or unsafe replay.
files:
  - core/src/scope.js
  - core/src/sinks/jira-write.js
  - core/src/sources/jira.js
  - core/src/notes.js
  - core/test/scope.test.js
  - core/test/jira-write.test.js
  - core/test/jira.test.js
  - core/test/notes.test.js
  - web/actions.js
  - web/notes.js
  - web/server.js
  - web/public/app.js
  - web/test/actions.test.js
  - web/test/actions-record.test.js
  - web/test/notes.test.js
  - web/test/server.test.js
  - web/test/app.test.js
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
  - plan/2026-12-12-59-jira-followups.md
dependencies: []
---

# Plan: Approve Jira follow-ups through the existing action manager

Add two server-built proposals to the running Factory call's notes. Keep the standalone standup and the lookup and voice tools read-only. Scope the new sink to one configured Jira project and use a dedicated account’s Basic-auth API token. The authenticated RFactory approver authorises the write. Workers use synthetic credentials and fake HTTP throughout.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Review exact create and transition proposals from notes | Notes route, page rendering and export tests | pre-merge |
| O2 Execute only within the binding and the dedicated account’s project rights after RFactory approval | Approver role, permission, workflow and moved-issue tests | pre-merge |
| O3 Default-off writes preserve existing clients | Scope, startup, standup, lookup and card suites | pre-merge |
| O4 Record each decision and avoid duplicate dispatch | Concurrent approval, journal failure and recovery tests | pre-merge |
| O5 Verify both operations in RFT and refusal in RFX | Lead compares Jira history to the redacted action record and restores test settings | post-merge |

## Steps

1. Extend project validation and secret loading in `core/src/scope.js:71` and `core/test/scope.test.js`. Add optional `projects[].jira_write` with exactly `project` (one key from its sibling jira_read), numeric `issue_type_id`, `transition_id`, `destination_status_id` and `token_file`. Inherit cloud ID. Require active notes and both existing write gates to use it. With writes off leave the binding dormant, skip credential reads and preserve existing switch mismatch errors. Permit only absolute, regular 0600 files. Read the single write-account-email:api-token pair from that file. Reject file aliases and reused read/CFactory token values. Keep the token private and redact raw token, pair and Base64 form. Reject environment and inline Jira secrets. Red first: a valid enabled fixture with a distinct token loads a private write binding (currently refused). Verify with `node --test core/test/scope.test.js`.
   Deps: none.
   Traps: Synthetic tokens only. Keep read credentials and standalone Jira scope checks intact.
2. Add `core/src/sinks/jira-write.js` and `core/test/jira-write.test.js`. Reuse pinned URL, timeout, bounded JSON and redirect protections in `core/src/sources/jira.js`; keep the read client's public methods GET-only. Use Basic auth as in the read client, with the dedicated write account. Preflight via project-scoped /mypermissions for create, or direct issue-by-ID and available transitions for transition. Compare exact project/key/ID, prior status, updated time and destination status/transition ID. Send only POST /issue (bound project, type, summary, description) or /issue/{id}/transitions (transition ID plus comment in the same POST). Use one ADF paragraph containing exactly `Approved in RFactory by <approver display name>` in the description or comment. Assert neither issue body contains an email address. Return validated create key/ID on 201 or transition success on 204. Red first: an authorised create and transition issue exactly the expected POSTs. Verify with `node --test core/test/jira-write.test.js core/test/jira.test.js`. Include revoked account permissions, invalid credentials, stale or moved issue, redirected request, malformed response, timeout and redacted errors. Assert zero POSTs on preflight refusal and at most one on uncertain response.
   Deps: none (adapter tests inject credentials, config and fetch).
   Traps: Construct paths locally. Refuse missing data. No retries or raw upstream messages.
3. Wire the writer at `web/server.js:557`, notes propose route at line 369, `web/notes.js:181` and `web/actions.js:69`. Reuse active set/project/generation and duplicate checks. Strictly accept the operation selector only for Jira. Build create from a nonempty 1–200 character action-item summary, transition from an explicit done note with one bound key. Directly resolve exact issue/project, prior status/time and configured destination before proposing. Refuse email-bearing summaries, altered-by-redaction text or ambiguous facts. Freeze and hash site, project, issue/type, summary or before/after and transition ID, note/set, generation and expiry. Bind the attribution format and placement to the proposal. For each approver bind the decision hash to their rendered line, verify it against the trusted current display name at approval, and refuse stale previews, missing/multiline/email-bearing names and client-supplied identity fields. Preserve the stored proposal/hash link in the decision rows. Keep model, MCP and voice submission paths unable to select Jira writes. Reuse pending limits, page ID/hash/role checks, synchronous claim, project rebind and approved/executing journal before POST. Recheck live gates and role after preflight, record redacted result with the authenticated approver email and safe Jira key, and recover existing untyped executing rows as uncertain. Test old card records too. Red first: a valid Jira note proposal reaches the existing action list with zero mutations. Verify with `node --test web/test/notes.test.js web/test/actions.test.js web/test/actions-record.test.js web/test/server.test.js`. Cover body overrides, concurrent approvals, changed binding, expired/cancelled calls, failed journal and restart.
   Deps: 1, 2.
   Traps: Emit Jira effects with zero Factory stages. Preserve card allowlists, routes, approvals and lookup isolation.
4. Extend note controls and action preview in `web/public/app.js:383` and line 559, and the follow-up section in `core/src/notes.js:103`. Show eligible Jira operations only for the opted-in project. Render the exact reviewed site/project/type and summary or issue/current status/transition/destination, the signing approver’s exact attribution line, and result as text. Echo only the proposal hash on the existing decision route. Keep historical card-only exports readable. Document opt-in, credential provisioning, safe renewal and uncertain-result reconciliation in README.md and docs/operator-guide.md. Red first: both Jira fixtures render their exact target and operation and a foreign project has no controls. Verify with `node --test web/test/app.test.js core/test/notes.test.js`. Check hostile text, distinct display names for two approvers, member versus approver, and the exported issue key.
   Deps: 3.
   Traps: No Jira credential, raw failure body or arbitrary URL may appear on the page or in Markdown.
5. Lead only, after merge, perform the credential, activation and live checks below. Run `node --test core/test/scope.test.js core/test/jira-write.test.js web/test/actions.test.js` before activation. Red control before enabling: an attempted Jira follow-up offers no proposal or mutation. Record that control and the final RFT/RFX comparison under O5.
   Deps: 1, 2, 3, 4.
   Traps: Only the lead handles real accounts, tokens, deployment changes and fixture moves.

## Post-merge

1. Lead records the test instance's prior settings and confirms the read-only control. Provision one dedicated Jira write account with Browse, Create and Transition permissions in RFT only. Confirm cloud ID and effective permissions, including refusal for RFX under the write account. Mount its account-email:API-token pair in a separate absolute mode-0600 file. Configure the actual RFT issue type, workflow transition and Done status IDs. Enable notes and the existing write gates on the isolated instance only.
2. In a project call, propose from an action item, verify the preview and absence of a Jira issue before approval, reject once, then approve a new proposal. Match the single new RFT issue and its summary. From a done note approve a transition for that issue. Verify Jira history names the write account. Check the created description and transition comment each contain exactly the approved display-name line and neither issue payload includes an email. Compare the local approver email, ID/hash and outcome with the journal. Try an RFX key. Separately have the lead move a disposable RFT issue to RFX after proposal and before approval. Verify both refusals, unchanged RFX status and zero foreign issue details. Also verify an RFactory member lacking the approver role cannot dispatch. If the workflow refuses the combined transition and comment with the specified rights, record the blocker and keep writes off. Keep only sanitised evidence.
3. Disable the test binding, restore prior flags, remove the temporary mount and revoke the test API token. Verify read-only operation again. Record any inconclusive live result as open.

## Tests

Run the step checks, then `npm --prefix core test`, `npm --prefix web test` and `git diff --check`. Refresh the graph after implementation with `graphify update .`. The suites must cover prior Jira standups, call lookups, CFactory writes and old records as well as the new cases.

## Rollback

Remove the Jira write binding and revoke the write account’s API token. Restore the previous test configuration. Preserve the journal and reconcile uncertain outcomes against Jira history before any manual correction. Disabling writes does not undo issues or workflow transitions already accepted by Jira.

## Deviations

- Step 3 reads the action journal in `ACTIONS_DIR` at startup even when all feature switches are off. Recovery appends an `uncertain` row for each interrupted execution before the all-switches-off early return, without dispatching a write to Jira.

- Step 3 also changes `web/agent-tools.js` and `web/test/agent-tools.test.js`. The MCP record tool reads the journal directly, so it must check action visibility before pagination even when the write manager is disabled.

- Step 2 uses a one-shot Node stream for the Jira POST body with Fetch duplex mode. Undici cannot replay this body on HTTP 421. A loopback HTTP test counts POSTs received by the server.

- Step 3 (Codex): the proxy gives only a trusted email, so approver display names for the Jira line come from a server-owned `RFACTORY_APPROVER_DISPLAY_NAMES` JSON map keyed by lowercase email. A missing or unsafe name blocks the Jira approval (fail closed). Step 4/5 docs must cover the variable.

## Evidence

- Steps 1–4: both full suites 899 passed, 0 failed (lead rerun before review).
- Review round 1 (7 Codex findings): 908 passed, 0 failed. Round 2 (3 Codex, 2 agy): 918 passed. Round 3 (mounted dormant credentials): 918 passed, 0 failed. Each finding had a red test first; lead reran both full suites after each round with real npm ci installs.
- Step 5 live check (a Jira write account restricted to one project, create and transition on RFT/RFX): not run. It is a post-merge lead step that needs the owner's OK.

## Review triage

- Codex (gpt-6.2-astra) diff review: 7 confirmed (421 replay, GitHub token reuse, cross-project principal, stale transition, transitions read with the read account, lost workspace restriction, recovery with writes off). All fixed.
- Codex re-check 1: 3 confirmed (record-tool leak, GitHub reuse with lookups off, cross-site reuse). All fixed. Re-check 2: 2 confirmed (mounted dormant credentials skipped). Fixed.
- agy (gemini-4-neon-medium, plan mode): record-tool leak (duplicate of Codex), dormant mounts (fixed, then narrowed after re-check 2), recovery with switches off (kept, recorded in Deviations). Its "shared transport not reused" note is accepted as is: the protections are duplicated, not weakened. Evidence and graph notes were resolved by the lead.
- Review output is advice; no reviewer approved anything.
