---
status: approved
issue: 26
spec: spec/2026-12-12-26-cli-approvals.md
coders:
  2: codex # Independently testable decision guard and role/project boundary.
  3: codex # Independent manager record tests with explicit interface fixtures.
  4: codex # Independent CLI command contract checked against a local proxy fixture.
tiers:
  1: "heavy — lead verifies live human sign-in and proxy trust"
  2: "heavy — originless authorization and role enforcement"
  3: "heavy — audit integrity, failure ordering and concurrent decisions"
  4: "heavy — credentialed mutation must bind the reviewed project, id and hash"
  5: "standard — integrate the switch, operator guidance and cross-layer regression"
reviewers: [codex, agy] # Codex checks the auth contract; agy independently checks audit and failure paths.
files:
  - web/Containerfile
  - plan/2026-12-12-26-cli-approvals.md
  - web/server.js
  - web/cli-decision-auth.js
  - web/package.json
  - web/package-lock.json
  - web/actions.js
  - web/shares.js
  - web/investigations.js
  - web/test/{server,actions,shares,investigations,pod}.test.js
  - core/bin/rfactory.js
  - core/src/rfactory-client.js
  - core/test/rfactory.test.js
  - deploy/pod.sh
  - docs/user-guide.md
  - docs/operator-guide.md
dependencies:
  - web/package.json
  - web/package-lock.json
---

# Plan: signed-in CLI decisions

For #28, approval takes place “on the signed-in page or the signed-in CLI”. Use the existing decision routes, proposal managers and signed-in project client. The web switch is off by default. Never extend an origin exception to notes, meetings, profiles, grants, schedules, desktop or agent tools.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Lead demonstrates released slice A sign-in before implementation | Dated step 1 receipt | pre-merge |
| O2 Approvers decide on reviewed proposals and members stop named work | Eight CLI-to-manager cases, stale inputs and wrong project | pre-merge |
| O3 Both interfaces enforce identity, roles and project boundaries | Guard, manager and proxy fixture tests | pre-merge |
| O4 Operators can trace successful decisions | Persisted decision rows and failure-ordering tests | pre-merge |
| O5 Operators opt in and users can discover commands | Pod switch tests, usage and guides | pre-merge |

## Steps

1. **Lead only, live prerequisite.** Follow `plan/2026-11-26-26-cli-control.md` step 9 against the released proxy using a dedicated local session and an allowed project. Baseline red: signed-out `rfactory status` exits 3. Run login, projects, status, standup with project and JSON, logout (all exit 0), then confirm the session is removed and status exits 3. Check the deployed proxy strips/replaces caller-supplied email, accepts the public rfactory-cli device access token for audience rfactory, and preserves the original bearer on the upstream request. Confirm the RS256 issuer/key set, access-token type, email and azp contract with a boolean-only check. Record date, revision and pass/fail under Evidence. Existing dated evidence is acceptable for the checks it covers.
   Deps: none. Code steps 2–4 may be written and tested against fixtures before this result (lead decision 2026-12-12, to run in parallel); the PR does not merge until this step passes.
   Traps: use an authorized operator and the slice A plan's live rules. No credentials, headers, decoded tokens, board output or participant details in evidence. If the proxy removes the proof or claims differ, pause and revise the spec. Offline companion check: `node --test core/test/rfactory.test.js`; passing locally does not close the gate.

2. **Authorize only the eight decision routes.** In `web/server.js:59,193,243,297,382,767` consolidate the duplicated action guard with the share/investigation decision guard. Classify a valid page request using existing sameOrigin and marker 1. Otherwise require absent Origin, marker cli, JSON, no Cookie, no cross-site fetch metadata, project mode and switch exactly 1. Invalid Origin never falls through. Use `web/cli-decision-auth.js` with jose as a direct web dependency to verify Authorization Bearer against the pinned factory realm issuer and HTTPS JWKS endpoint, RS256, audience rfactory, required exp, Keycloak access-token type, azp rfactory-cli and nonempty email equal to the normalized proxy-authenticated member. Reject multiple/ambiguous credentials. Bound JWKS fetch time, cache keys and fail closed on verification error. Pass the derived page/cli source as the last argument to manager calls. Reject approve/reject without approver authority, enforce member for manual stops, retaining manager checks. Bind allowed project via decide; require a valid explicit CLI id on stop. Keep browser legacy behavior.
   Deps: none for coding (merge waits on 1).
   Red: add a positive fixture for a locally signed matching device access token with absent Origin; current server returns 403. Run `node --test web/test/server.test.js` before and after. Cover switch off, missing member, plain admin, non-approver, cookie fallback, forged/missing marker or identity, expired/wrong issuer/audience/client/type/signature/email, another project, stale id, browser same/foreign/missing Origin and unrelated guarded POSTs. Assert denied requests have zero dispatches.

3. **Record accepted decisions in the existing transition log.** In `web/actions.js:126,212`, `web/shares.js:67,197,228,263` and `web/investigations.js:141,267,417,437,448` carry the validated source to manual transitions. Store decision verb, source and normalized approved_by/rejected_by/stopped_by with server-owned id, hash and project. Keep automatic stops/expiry distinct and old rows readable. Manual stop on pending work also needs attribution. Reserve an entry before an await so conflicting requests cannot both claim it. Keep approval append before dispatch, wait for durable rejection before success, and initiate safety cleanup immediately on stop even if recording fails or hangs. If stop auditing fails, report the recording failure separately from whether the stop took effect. Never serialize request headers or credentials.
   Deps: none for coding (merge waits on 1). Test managers directly with the trailing source argument from step 2's contract.
   Red: assert a member's targeted manual stop has stopped_by and cli in the appended row, and assert the existing action approval row records page/cli; fields are absent today. Run `node --test web/test/actions.test.js web/test/shares.test.js web/test/investigations.test.js` before and after. Exercise each supported decision, refused and duplicate requests, append failures, hung audit during stop, automatic stop and historical row recovery. Check actual record contents and effect counts.

4. **Expose exact-target commands.** Extend `core/bin/rfactory.js:7-37` and `core/src/rfactory-client.js:140,217-251`. Accept approve/reject followed by singular action, share or investigation, id matching the server's 1–64 word/hyphen characters, and required `--hash` with 64 lowercase hex digits. Stop takes share or investigation and id only. Use the existing project flag/environment and resolved id. POST once to `api/<plural>/<id>/<verb>?project=<id>` with {hash}, or `api/<plural>/stop?project=<id>` with {id}. Send JSON and marker cli only on these decisions, no Cookie or Origin. Keep the saved-origin bearer, manual redirects, token masking and sanitized human/JSON result. Show the server's stop result even when termination is unconfirmed. Preserve exits 2 usage, 3 auth, 4 refusal, 1 unexpected.
   Deps: none for coding (merge waits on 1). Use the specified wire contract with a local fixture.
   Red: invoke a valid approve from the binary; today's parser exits 2 before sending it. Check `node --test core/test/rfactory.test.js core/test/cli.test.js` before and after. Assert exact URI, headers and body for eight cases, invalid kinds including stop action, hashes, stale/refused requests, wrong project, expiry, relogin, manual redirects, output escaping and no secret output or automatic retries.

5. **Lead integrates and documents the switch.** In `deploy/pod.sh` forward `RFACTORY_CLI_APPROVALS=1` only on explicit opt-in, independent of desktop flags. In `docs/user-guide.md` and `docs/operator-guide.md` document the revised #28 rule, commands from list to decision, roles, flag, gate, audit fields, refusal and rollback. Extend `web/test/pod.test.js` and the integration fixture in `core/test/rfactory.test.js` to exercise the binary through a mock authenticating proxy and real createApp/manager decisions with fake effects. Verify the eight decisions, authenticated page parity, member/approver distinction, disabled CLI, stale hash and cross-project refusal.
   Deps: 2, 3, 4.
   Check: `node --test core/test/rfactory.test.js web/test/pod.test.js web/test/server.test.js` and both complete package suites. No live mutation for offline integration.

## Post-merge

Lead owns any deployment or GitOps opt-in. Leave the switch unset until ready. If enabling, use an authorized disposable proposal/project, confirm identity, role, project and audit from the real CLI, and check the page still works. Any destructive or credentialed check stays with the lead.

## Tests

From the repo root, run the targeted commands in the steps. Run `(cd core && node --test)`, `(cd web && node --test)` and `bash -n deploy/pod.sh` with the normal local package links. Record actual red and green results during implementation.

## Rollback

Lead removes the web switch to disable CLI decisions. Revert slice B if necessary. Preserve existing audit rows, pending work, device sign-in and page access. Disabling decisions cannot undo a dispatched operation.

## Deviations

- Review fix (Codex finding 1): the page decision path refuses any request carrying an `Authorization` header, with the CLI switch on or off. This tightens the switch-off path on purpose: without it, a proxy-authenticated bearer client could reach a page decision by forging the page markers. It is safe because both proxy configs (`deploy/oauth2-proxy.yaml`, factory-gitops `apps/rfactory/manifests/manifests.yaml`) inject only `X-Forwarded-Email`, so browser requests carry no `Authorization`. The operator guide warns against adding an `Authorization` injection. agy raised the hazard; the lead checked both configs on 2026-12-12.
- Steps 2–4 ran before step 1 (lead decision 2026-12-12, recorded on step 1's Deps line). The PR merges only after step 1 passes.
- After merging steps 2–4 the Containerfile check failed: the image did not copy `web/cli-decision-auth.js`. The lead fixed it in a separate commit.
- Step 5 was done by agy (standard tier), not the lead.
- Risk for step 1 and post-merge: the web pod fetches Keycloak's JWKS from `keycloak.freundcloud.org.uk`. The pod egress limit (#53) must allow it, or every CLI decision fails closed.
None.

## Evidence

- 2 red: signed CLI fixture → 403 before the change (Codex run 4e5edcde). 2: server+pod 87 passed, 0 failed (lead rerun).
- 3: actions/shares/investigations 139 passed, 0 failed (lead rerun).
- 4: cli, claude-cli and rfactory 46 passed, 0 failed (lead rerun).
- 5: `node --test web/test/*.test.js core/test/*.test.js` → 900 passed, 0 failed (lead rerun, with real `npm ci` installs in core/ and web/).
- 1: owner OK 2026-12-23 ("do all what is needed by yourself"). Keycloak realm `factory` now has public client `rfactory-cli` (device grant on, no secret, audience mapper `audience-rfactory` adding `rfactory`), plus test approver `rfactory-verify@example.test`.
  - Device-flow token claims → `aud [rfactory, account]`, `azp rfactory-cli`, `typ Bearer`, `email rfactory-verify@example.test`, `iss …/realms/factory`.
  - `curl -H 'Authorization: Bearer <token>' https://rfactory.freundcloud.org.uk/api/config` → 302 to Keycloak before factory-gitops #477.
  - After factory-gitops #477 (`--skip-jwt-bearer-tokens=true`), the same request → 200 with commit 4e49a63, so the proxy injected the member email. No token → 302; a bad token → 302.

## Review triage

Pending review.
