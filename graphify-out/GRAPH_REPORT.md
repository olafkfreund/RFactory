# Graph Report - 59-confluence-notes  (2026-12-12)

## Corpus Check
- 471 files · ~806,109 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 5608 nodes · 10340 edges · 352 communities (316 shown, 36 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 1748 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `276627c6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- join
- cli.test.js
- claude-cli.js
- createLifecycle
- createGrantManager
- cfactory-write.test.js
- proxy.test.js
- desktop-ui.test.js
- guard.test.js
- kyverno-scope.test.js
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner.js
- avatar-renderer.test.js
- test server.test.js
- destination.js
- avatar-state.test.js
- Profiles
- web/test/notes.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- createCallManager
- notes-publication.js
- e2e-remove.test.js
- share.test.js
- claude-cli.test.js
- ref_node_assert
- createHearing
- createMeetings
- lookups.test.js
- Design
- stt-bridge.test.js
- deflate.js
- shares.test.js
- gitlab.js
- verify verify.test.js
- rfactory.test.js
- cfactory.js
- Steps
- inflate.js
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- lifecycle.js
- createShareManager
- createInvestigationManager
- proxy.js
- protocol.js
- render
- schedule.test.js
- vnc.test.js
- Design
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- Spec: the cleanup-day procedure for the p620 RFactory pod leftovers
- takeInventory
- test cfactory.test.js
- agent/call.js
- web
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- bot bot/package.json
- review.js
- trees.js
- github-web.test.js
- live-view.test.js
- checkFacts
- Display
- refresh.js
- gateway
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- checkFactsDetailed
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- checkClaudeHome
- Steps
- core/test/actions.test.js
- Websock
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- Design
- verify lifecycle.sh
- Design
- server.js
- Design
- k3d gate.sh
- .off
- ref_node_fs
- des.js
- web/test/actions.test.js
- kubevirt.test.js
- Spec: an MCP server for agents, slice A: read RFactory with a read key
- boundary.test.js
- Design
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- createApp
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- H264Decoder
- k3d k11.sh
- k3d mk-tls.sh
- openai-responses.test.js
- verify liveview.sh
- Design
- client.test.js
- origin
- GestureHandler
- net.js
- k8s-policy.js
- browser.js
- rfactory-auth.js
- jira.test.js
- crypto.js
- u8ArrayToBigInt
- Cursor
- deploy pod.sh
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- deploy source-guard.sh
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- points
- vm-call.test.js
- Spec: call the bot "Factory"
- check-egress.test.sh
- ref_node_stream
- Plan: run RFactory in the factory cluster
- md5.js
- TightDecoder
- readiness.sh
- createConfluencePublications
- agent-tools.test.js
- handle
- eyes
- RFB
- k8s-lifecycle.test.js
- Steps
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- gateway.test.js
- Intent: run a Claude terminal from the call, and show it
- unavailable
- agent-endpoint.test.js
- Intent: run RFactory in the factory cluster like the other Factory services
- desktop.test.js
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- desktop-routes.test.js
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Voice shortcut "Factory, what's next?" (#111)
- bootstrap-secrets.test.sh
- Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- Intent: Meeting agent web app for the Factories
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- portraits
- index.js
- source-guard.test.js
- avatars.test.js
- LegacyCrypto
- theme.js
- RSACipher
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- Intent: standup notes: record what is agreed, turn it into cards, publish the notes
- bootstrap-secrets.sh
- Plan: the first question after the bot joins is heard in Meet captions mode
- assert-signature-location.sh
- Standalone mode S1: end-to-end results (#2 step 10)
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- Avatar portraits
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- createClaudeBrain
- projectId
- check-egress.sh
- failed
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- ollama-standup.js
- createRecord
- Plan: cleanup day for the p620 RFactory pod leftovers
- util.js
- callevents.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- refuseKeyEnv
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- ok
- Spec: one live test call with 5-10 team members talking to Factory
- share-desktop.test.js
- Design
- protocol.test.js
- loadRoles
- items.test.js
- speak
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- lookup-endpoint.js
- Plan: Publish approved standup notes to Confluence
- `e2e-*` cleanup operator runbook
- effects.js
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Steps
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- k14 results: agent workspace desktops on k3d with KubeVirt
- Design
- Spec: One test-stage watch per project call
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: project-aware calls, slice B (writes for every project)
- k8s-policy.test.js
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- scoped
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: A face for the bot that talks when it speaks
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- Keyboard
- handleCall
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- validLink
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Spec: Publish approved standup notes to Confluence
- ref_node_crypto
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- spoken
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- desktop-routes.js
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- inflator.js
- Spec: Read the current call's elevation grant over MCP
- Design
- scope.test.js
- Plan: Give every Factory meeting a project workspace
- fill_window
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- renderer.js
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- renderInvestigation
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Design
- meetings.test.js
- Design
- loadShares
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Intent: see why Meet refuses the call bot, and recover from it
- a
- Intent: removal script and operator runbook for `e2e-*` cleanup
- Plan: Agent workspace, a disposable desktop per call (#3)
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- makeTable
- Intent: Enforce an egress limit for the RFactory pod
- Design
- Intent: Turn standup follow-ups into approved Jira changes
- validNumber
- meeting-browser.test.js
- actions.js
- readme.test.js
- Spec: Approved Jira follow-ups from call notes
- gateway.js
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- installSttBridge
- ref_node_http
- el
- Plan: Measure the desktop startup baseline
- signin.sh

## God Nodes (most connected - your core abstractions)
1. `RFB` - 103 edges
2. `makeRedactor()` - 59 edges
3. `loadScope()` - 51 edges
4. `createCallManager()` - 51 edges
5. `createApp()` - 48 edges
6. `createLifecycle()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `Steps` - 37 edges
10. `run()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `B. The manager holds the greeting (`web/call.js`)` --references--> `captions()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `C. The call log places a miss (`web/call.js`)` --references--> `captions()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Verification` --references--> `captions()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Alternatives rejected` --references--> `afterJoin()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Risks` --references--> `failureReport()`  [INFERRED]
  spec/2026-11-26-1-zoom-guest-calls.md → bot/run.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (352 total, 36 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.10
Nodes (15): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+7 more)

### Community 2 - "rfb.js"
Cohesion: 0.05
Nodes (19): CopyRectDecoder, HextileDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings (+11 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (32): assert, bindingFor(), cardMeeting(), CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createCfactorySource }, { createGrantManager } (+24 more)

### Community 4 - "join"
Cohesion: 0.05
Nodes (47): code(), join(), addInitScript(), Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today (+39 more)

### Community 5 - "cli.test.js"
Cohesion: 0.09
Nodes (15): assert, CLI, { destinationHash, claudeHash }, dir, env, { EventEmitter }, { execFile }, fs (+7 more)

### Community 6 - "claude-cli.js"
Cohesion: 0.12
Nodes (16): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS (+8 more)

### Community 7 - "createLifecycle"
Cohesion: 0.11
Nodes (36): 8. Problems we hit, createLifecycle(), accept(), allowAccept(), attachAgent(), boot(), callAttach(), cancel() (+28 more)

### Community 8 - "createGrantManager"
Cohesion: 0.16
Nodes (24): allows(), binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+16 more)

### Community 9 - "cfactory-write.test.js"
Cohesion: 0.06
Nodes (36): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+28 more)

### Community 10 - "proxy.test.js"
Cohesion: 0.10
Nodes (12): assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard, os (+4 more)

### Community 11 - "desktop-ui.test.js"
Cohesion: 0.09
Nodes (21): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+13 more)

### Community 12 - "guard.test.js"
Cohesion: 0.07
Nodes (41): binding(), cidrFamily(), command(), createApi(), get(), createGuard(), apply(), counters() (+33 more)

### Community 13 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (22): agentSetup(), assert, baseConfig(), cardFrame(), close(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient } (+14 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.11
Nodes (19): actionVisible(), action, { actionVisible }, atom(), baseNames, { CARD_KEY }, invoke(), descriptions (+11 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (20): assert, { build, hashOf, compare, compareAfter, main, takeInventory }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake() (+12 more)

### Community 17 - "makeRedactor"
Cohesion: 0.08
Nodes (42): base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans() (+34 more)

### Community 18 - "runner.js"
Cohesion: 0.06
Nodes (36): clearInterval(), createK8s(), fs, assert, { createK8s }, fs, http, { inClusterConfig } (+28 more)

### Community 19 - "avatar-renderer.test.js"
Cohesion: 0.09
Nodes (13): assert, { buildRendererSource }, { chromium }, fs, path, test, assert, { chromium } (+5 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (33): jiraFollowups(), resolve(), get(), assert, boardData, { createApp, makeLogin }, fakeBrain, fs (+25 more)

### Community 21 - "destination.js"
Cohesion: 0.11
Nodes (19): { createHash }, destinationHash(), fs, path, resolveDestination(), createBrain(), turn(), { destinationHash } (+11 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (8): stateFactory(), createState(), meshAt(), approvedM01, assert, { createState, meshAt, source }, test, vm

### Community 23 - "Profiles"
Cohesion: 0.09
Nodes (17): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }, admin, assert, fakeK8s() (+9 more)

### Community 24 - "web/test/notes.test.js"
Cohesion: 0.11
Nodes (18): approveFor(), assert, confluenceHarness(), h, { createHash }, { createNotesManager }, KEYS, { loadRoles } (+10 more)

### Community 25 - "agents.test.js"
Cohesion: 0.06
Nodes (29): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Steps (+21 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.12
Nodes (21): hashPayload(), checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, notesHash(), { reviewCard, ACTIVE } (+13 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.13
Nodes (21): ageOf(), approveClaude(), causes(), { checkFacts }, { connect }, { createBrain }, { createCfactorySource }, { createClaudeBrain, ARGV: CLAUDE_ARGV } (+13 more)

### Community 28 - "createCallManager"
Cohesion: 0.12
Nodes (46): projectProviders(), Steps, Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+38 more)

### Community 29 - "notes-publication.js"
Cohesion: 0.12
Nodes (14): { checkNote, sentence, headline, toMarkdown, notesHash }, { createPublications, createConfluencePublications, repositoriesOf }, BUSY, { createHash, randomUUID }, current(), FORBIDDEN, MISSING, { notesHash } (+6 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.12
Nodes (15): assert, { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main }, { EventEmitter }, fixture(), fs, { hashOf, takeInventory, main: inventoryMain }, makeHarness(), makeWorld() (+7 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (29): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+21 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (16): claudeHash(), assert, { claudeHash, checkClaudeHome }, { createClaudeBrain }, { EventEmitter }, fs, lookup, lookupBrain() (+8 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.08
Nodes (19): assert, fixture, test, assert, fs, path, root, test (+11 more)

### Community 34 - "createHearing"
Cohesion: 0.13
Nodes (18): cardTarget(), createHearing(), heard(), invalidate(), assert, { createHearing }, fakeClock(), headlineRequests (+10 more)

### Community 35 - "createMeetings"
Cohesion: 0.33
Nodes (16): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+8 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.07
Nodes (28): cap(), collect(), walk(), createLookups(), FACTORY, GITHUB, JIRA, { mapCard } (+20 more)

### Community 37 - "Design"
Cohesion: 0.14
Nodes (13): A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design (+5 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.09
Nodes (8): assert, fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender, test, vm

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (33): deflate(), deflateEnd(), deflateInit(), deflateInit2(), deflateReset(), deflateResetKeep(), deflateSetDictionary(), DeflateState() (+25 more)

### Community 40 - "shares.test.js"
Cohesion: 0.18
Nodes (13): approve(), assert, binding, callOf(), cardCall(), { createShareManager }, { loadRoles }, { makeRedactor } (+5 more)

### Community 41 - "gitlab.js"
Cohesion: 0.15
Nodes (12): { boundedJson, validNumber }, createGitlabSource(), LIST_QUERY, { mapGitlab }, { validGitlabProject }, project(), assert, { createGitlabSource } (+4 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.07
Nodes (27): assert, beats(), CHECKS, close(), FakeWorker, fixtureDir(), fs, guardRun() (+19 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (23): app(), assert, BIN, cli(), run(), signedIn(), start(), { createApp } (+15 more)

### Community 44 - "cfactory.js"
Cohesion: 0.08
Nodes (36): COLUMNS, projectBoard(), projectRow(), { repositoryOf }, safeText(), STAGES, { Client }, createCfactorySource() (+28 more)

### Community 45 - "Steps"
Cohesion: 0.07
Nodes (51): revalidate(), tools(), commit(), ask(), fetch(), required(), action(), number() (+43 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (24): adler32(), inflate_fast(), fixedtables(), inflate(), inflateInit2(), inflateReset(), inflateReset2(), inflateResetKeep() (+16 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (17): BP, connect(), deadline_left(), hello(), mk_target(), mkp(), NIP, node_ip() (+9 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.23
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "lookup-endpoint.test.js"
Cohesion: 0.12
Nodes (9): createLookupEndpoint(), assert, { Client }, { createLookupEndpoint }, { DESKTOP }, http, { StreamableHTTPClientTransport }, test (+1 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (30): build(), canon(), codes(), compare(), { createCfactorySource }, { createHash }, facts(), fail() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.08
Nodes (20): { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor }, os, path (+12 more)

### Community 52 - "app.js"
Cohesion: 0.09
Nodes (31): ACTION_HEADERS, decide(), grantRefresh, handleAction(), INVESTIGATION_LIVE, investigationStores, JIRA_STATES, jiraCleanNoteText() (+23 more)

### Community 53 - "lifecycle.js"
Cohesion: 0.15
Nodes (10): nonce(), { buildPolicy }, { createDecoder, tag, encode, LANGUAGE }, viewData(), crypto, net, { nonce: newNonce }, { StringDecoder } (+2 more)

### Community 54 - "createShareManager"
Cohesion: 0.21
Nodes (29): Steps, Execution: re-check, claim, record, dispatch once, createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup() (+21 more)

### Community 55 - "createInvestigationManager"
Cohesion: 0.07
Nodes (63): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+55 more)

### Community 56 - "proxy.js"
Cohesion: 0.12
Nodes (34): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), get(), createProxy(), addresses(), answerDns() (+26 more)

### Community 57 - "protocol.js"
Cohesion: 0.20
Nodes (21): board(), boolean(), card(), cardRow(), columns, count(), exact(), identity (+13 more)

### Community 58 - "render"
Cohesion: 0.31
Nodes (9): ago(), clear(), fill(), loadReviewCard(), render(), renderReview(), renderReviewCard(), renderRow() (+1 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.12
Nodes (21): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+13 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.15
Nodes (13): bridgeViewOnly(), createFilter(), assert, { createFilter, bridgeViewOnly }, { Duplex }, fbReq, run(), session (+5 more)

### Community 61 - "Design"
Cohesion: 0.13
Nodes (19): label(), stopShare(), hosts(), Decisions carried over from the approved spec, Steps, Alternatives rejected, Answers to the intent's open questions, Design (+11 more)

### Community 62 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.14
Nodes (14): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Deviations, Done when, Evidence (+6 more)

### Community 63 - "web/package.json"
Cohesion: 0.14
Nodes (13): dependencies, @rfactory/core, devDependencies, playwright-core, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.17
Nodes (13): createReaper(), leaseStale(), tick(), fs, main(), assert, { createReaper }, fake() (+5 more)

### Community 66 - "blocked"
Cohesion: 0.25
Nodes (18): Approved Jira follow-ups from call notes, GitLab, Jira, Without the Factories, createPublications(), blocked(), canRead(), confirm() (+10 more)

### Community 67 - "Spec: the cleanup-day procedure for the p620 RFactory pod leftovers"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: the cleanup-day procedure for the p620 RFactory pod leftovers, Verification

### Community 68 - "takeInventory"
Cohesion: 0.14
Nodes (19): compareAfter(), factoryObservations(), takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Deviations (+11 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.11
Nodes (10): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), { makeRedactor }, reply() (+2 more)

### Community 70 - "agent/call.js"
Cohesion: 0.08
Nodes (28): createCallWorker(), { createShare, callLaunchArgs }, fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS } (+20 more)

### Community 71 - "web"
Cohesion: 0.06
Nodes (38): idle(), wait(), web(), bash(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions (+30 more)

### Community 72 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.15
Nodes (12): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Open questions, Plan: an MCP server for agents, slice A: read RFactory with a read key, Plan decisions (new here; the owner approves them with this plan) (+4 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "review.js"
Cohesion: 0.13
Nodes (19): headline(), discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun() (+11 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "github-web.test.js"
Cohesion: 0.06
Nodes (36): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+28 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (11): assert, client(), clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net (+3 more)

### Community 78 - "checkFacts"
Cohesion: 0.05
Nodes (45): checkFacts(), CLAIM, COUNT, { summarise }, WORDS, summarise(), assert, checked() (+37 more)

### Community 80 - "refresh.js"
Cohesion: 0.17
Nodes (13): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+5 more)

### Community 81 - "gateway"
Cohesion: 0.14
Nodes (14): gateway(), Problem, Network (replaces the approved "Network" section), Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried (+6 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.15
Nodes (12): dependencies, playwright-core, @vibeconferencing/calls, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.06
Nodes (46): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+38 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (16): poll(), advance(), assert, { chromium }, { EventEmitter }, fs, joined(), { PassThrough } (+8 more)

### Community 85 - "checkFactsDetailed"
Cohesion: 0.09
Nodes (28): guestHelper(), checkFactsDetailed(), hello(), Waking the bot, Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs (+20 more)

### Community 86 - "web/call.js"
Cohesion: 0.06
Nodes (30): source, commit, path, repo, CAPTION_WAKE, DISPLAY, NOTE, NOTES (+22 more)

### Community 87 - "core/package.json"
Cohesion: 0.14
Nodes (13): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+5 more)

### Community 88 - "rfactory.js"
Cohesion: 0.21
Nodes (12): argumentsFor(), { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE, { parseArgs } (+4 more)

### Community 89 - "bot run()"
Cohesion: 0.12
Nodes (34): buildRendererSource(), run(), abandon(), afterJoin(), captions(), discardOpen(), failureReport(), findCaptionDismiss() (+26 more)

### Community 90 - "Design"
Cohesion: 0.13
Nodes (14): AI disclosure, Alternatives rejected, Cost, Design, Evidence this spec rests on, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices (+6 more)

### Community 91 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests, closeIntake()

### Community 92 - "rfactory-client.js"
Cohesion: 0.14
Nodes (12): action, events, fields(), investigation, item, project, refusalReasons, scalar() (+4 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.18
Nodes (10): dependencies, playwright-core, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.20
Nodes (21): createNotesManager(), approve(), awaiting(), discard(), download(), edit(), emit(), endCall() (+13 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.09
Nodes (29): perform(), get(), run(), { boundedJson }, createJiraWriter(), apply(), execute(), issueMatches() (+21 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "checkClaudeHome"
Cohesion: 0.12
Nodes (16): checkClaudeHome(), hasOverride(), Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover (+8 more)

### Community 98 - "Steps"
Cohesion: 0.10
Nodes (29): toSpeech(), comments(), mapCard(), buildStandup(), { FAILED, mapCard }, freshnessNote(), speakNextCards(), speakStandupHeadline() (+21 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.12
Nodes (24): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+16 more)

### Community 100 - "Websock"
Cohesion: 0.10
Nodes (3): fbUpdateRequest(), decodeUTF8(), Websock

### Community 101 - "k3d k14-env.sh"
Cohesion: 0.44
Nodes (9): app_sync(), argo(), desktops(), env_of(), kc(), kubectl(), runner_restart(), k14-env.sh script (+1 more)

### Community 102 - "verify handover.sh"
Cohesion: 0.42
Nodes (8): fixture_reached(), hits(), open_page(), page_loaded(), session_of(), handover.sh script, trap_page(), wait_attached()

### Community 103 - "Intent: project-aware calls"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: project-aware calls, Open questions, Problem, Proposed outcome

### Community 104 - "createActionManager"
Cohesion: 0.26
Nodes (23): 3. Call and server wiring (`web/call.js`, `web/server.js`), createActionManager(), approve(), refuseElevation(), checkElevation(), elevationLost(), emit(), endCall() (+15 more)

### Community 105 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks, Spec: redact credentials that wrap across log lines (+2 more)

### Community 108 - "server.js"
Cohesion: 0.06
Nodes (43): C2. Shared reads (`web/reads.js`), @rfactory/core, 3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`), Verification, { buildStandup, speakStandupHeadline }, createReads(), bind(), listProjects() (+35 more)

### Community 109 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Effects are derived, not trusted, Keys and switches, Pending actions and approval, Recognising an action request, Risks, Spec: Phase 3, act on the Factories from the call (+4 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - ".off"
Cohesion: 0.06
Nodes (36): base(), listen(), Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally) (+28 more)

### Community 112 - "ref_node_fs"
Cohesion: 0.04
Nodes (42): fs, os, path, fs, path, TYPES, Web server environment variables, fs (+34 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.12
Nodes (15): append(), approve(), assert, binding, create, { createActionManager }, elevationFixture(), { hashPayload } (+7 more)

### Community 115 - "kubevirt.test.js"
Cohesion: 0.14
Nodes (11): assert, { createAgent }, { createCallWorker }, { createControl }, { dial }, { encode, createDecoder }, net, { parseCmdline } (+3 more)

### Community 116 - "Spec: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Decisions (2026-11-27), Open questions, Risks, Spec: an MCP server for agents, slice A: read RFactory with a read key

### Community 117 - "boundary.test.js"
Cohesion: 0.10
Nodes (12): assert, { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor } (+4 more)

### Community 118 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (4): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin, encodeUTF8()

### Community 121 - "createApp"
Cohesion: 0.21
Nodes (24): mapJira(), Steps, Steps, Steps, 5. The web app and the page (`web/server.js`, `web/public/app.js`), 4. Web server and page (`web/server.js`, `web/public/app.js`), What is true today (checked in this worktree), loadReview() (+16 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "H264Decoder"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

### Community 125 - "k3d k11.sh"
Cohesion: 0.50
Nodes (4): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (18): { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path, validTokens() (+10 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "Design"
Cohesion: 0.15
Nodes (13): 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 6. Review (`core/src/review.js`, new, pure), 8. `core/src/sources/cfactory.js`, 9. CFactory issues to file when this spec is approved (slice 2 dependencies) (+5 more)

### Community 130 - "client.test.js"
Cohesion: 0.10
Nodes (16): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, assert, { createHandler, createUpgrade }, { createRunnerClient } (+8 more)

### Community 131 - "origin"
Cohesion: 0.26
Nodes (11): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+3 more)

### Community 133 - "net.js"
Cohesion: 0.27
Nodes (10): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+2 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.16
Nodes (14): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), ranges (+6 more)

### Community 135 - "browser.js"
Cohesion: 0.06
Nodes (8): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode, DataChannel, rawChannelProps, ReadyStates

### Community 136 - "rfactory-auth.js"
Cohesion: 0.20
Nodes (17): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, login(), logout(), oidc() (+9 more)

### Community 137 - "jira.test.js"
Cohesion: 0.11
Nodes (24): STATES, { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject() (+16 more)

### Community 139 - "u8ArrayToBigInt"
Cohesion: 0.24
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 141 - "deploy pod.sh"
Cohesion: 1.00
Nodes (3): down(), pod.sh script, up()

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 153 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 154 - "vm-call.test.js"
Cohesion: 0.18
Nodes (9): assert, { createVmSpawn }, { Duplex }, { test }, createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough } (+1 more)

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.25
Nodes (10): calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert(), PATH (+2 more)

### Community 157 - "ref_node_stream"
Cohesion: 0.20
Nodes (9): { boundedJson }, createConfluenceWriter(), { createHash }, { Readable }, assert, { createConfluenceWriter }, f, setup() (+1 more)

### Community 158 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.18
Nodes (11): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Lead steps, in order, Plan: run RFactory in the factory cluster, Rollback, Steps (+3 more)

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "createConfluencePublications"
Cohesion: 0.55
Nodes (11): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), save() (+3 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.14
Nodes (13): createAgentTools(), agent, assert, clock, { createAgentTools }, liveGrant(), { makeRedactor }, noBy() (+5 more)

### Community 164 - "handle"
Cohesion: 0.32
Nodes (12): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+4 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "RFB"
Cohesion: 0.05
Nodes (9): clientEncodings(), enableContinuousUpdates(), extendedPointerEvent(), keyEvent(), pointerEvent(), RFB, setDesktopSize(), xvpOp() (+1 more)

### Community 167 - "k8s-lifecycle.test.js"
Cohesion: 0.19
Nodes (9): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+1 more)

### Community 168 - "Steps"
Cohesion: 0.22
Nodes (8): setCameraRenderer(), ctx(), Steps, Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "gateway.test.js"
Cohesion: 0.13
Nodes (9): assert, base, { createGateway }, fs, { loadScope }, { makeRedactor }, os, path (+1 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "unavailable"
Cohesion: 0.17
Nodes (17): endpoint(), Affected users and systems, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome, Standup and review, get() (+9 more)

### Community 175 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (12): agents, assert, { Client }, { createAgentEndpoint }, fake, http, names, request() (+4 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "desktop.test.js"
Cohesion: 0.18
Nodes (12): createGateway(), call(), numberFrom(), snapshot(), assert, { createGateway }, { createSessions }, { makeRedactor } (+4 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "desktop-routes.test.js"
Cohesion: 0.18
Nodes (9): assert, { createApp }, { createDesktop }, grant, { loadRoles }, { makeRedactor }, open, roles (+1 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (13): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Intent: Show the Factories in the call"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+19 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.11
Nodes (15): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.11
Nodes (26): connect(), handshake(), main(), out(), { parseCookies, parseOrigin, useDirectLoopbackTransport }, runPage(), { isIPv4 }, parseCookies() (+18 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+19 more)

### Community 191 - "Intent: Agent workspace, a disposable desktop per call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Agent workspace, a disposable desktop per call, Open questions, Problem, Proposed outcome

### Community 192 - "Intent: Meeting agent Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Meeting agent Phase 1a, a text standup in the web UI, Open questions, Problem, Proposed outcome

### Community 193 - "Third-party notices"
Cohesion: 0.29
Nodes (6): Bot dependencies (npm), Core dependencies (npm, from core/package-lock.json), Portraits, Programs outside the repository, Third-party notices, Web page dependencies (vendored)

### Community 194 - "portraits"
Cohesion: 0.25
Nodes (8): anchors, file, sha256, file, sha256, portraits, f01, f09

### Community 195 - "index.js"
Cohesion: 0.07
Nodes (34): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+26 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.18
Nodes (10): Source adapters, assert, fs, git(), guard, os, path, repo() (+2 more)

### Community 197 - "avatars.test.js"
Cohesion: 0.20
Nodes (8): assert, crypto, dir, fs, ids, manifest, path, test

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "Intent: standup notes: record what is agreed, turn it into cards, publish the notes"
Cohesion: 0.14
Nodes (12): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+4 more)

### Community 207 - "bootstrap-secrets.sh"
Cohesion: 0.83
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 208 - "Plan: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.14
Nodes (12): Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27), Decisions (the approved intent and spec) (+4 more)

### Community 210 - "Standalone mode S1: end-to-end results (#2 step 10)"
Cohesion: 0.20
Nodes (8): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass**

### Community 211 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2), Post-merge, Review triage, Rollback, Tests

### Community 215 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 216 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 217 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 218 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 219 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 220 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f08

### Community 221 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f10

### Community 222 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f11

### Community 223 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f12

### Community 224 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 225 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f15

### Community 226 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f16

### Community 227 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 237 - "createClaudeBrain"
Cohesion: 0.49
Nodes (10): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+2 more)

### Community 238 - "projectId"
Cohesion: 0.42
Nodes (8): createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), readEvent(), stream()

### Community 240 - "failed"
Cohesion: 0.08
Nodes (32): failed(), uncertain(), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests, Waves (+24 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "Plan: Share one selected Factory card after approval"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Share one selected Factory card after approval, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 244 - "ollama-standup.js"
Cohesion: 0.28
Nodes (7): { checkFacts }, count(), fs, main(), path, { setup }, setup()

### Community 245 - "createRecord"
Cohesion: 0.33
Nodes (10): Steps, Steps, createRecord(), append(), files(), lastEntries(), prune(), unfinished() (+2 more)

### Community 246 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.20
Nodes (9): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+1 more)

### Community 247 - "util.js"
Cohesion: 0.17
Nodes (5): DOMKeyTable, codepoints, getKey(), getKeycode(), getKeysym()

### Community 248 - "callevents.js"
Cohesion: 0.22
Nodes (7): { DEFAULT_CLUSTER_ORIGIN, parseOrigin, useDirectLoopbackTransport }, filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.07
Nodes (41): checkClaudeModel(), checkOpenAiDestination(), { checkOpenAiDestination, checkClaudeModel }, CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings() (+33 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.09
Nodes (19): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+11 more)

### Community 253 - "refuseKeyEnv"
Cohesion: 0.07
Nodes (29): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+21 more)

### Community 254 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 255 - "ok"
Cohesion: 0.12
Nodes (14): ok(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests (+6 more)

### Community 256 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 257 - "share-desktop.test.js"
Cohesion: 0.18
Nodes (10): wireRoundTrip(), createDecoder(), createShareDesktop(), schedule(), stopPolling(), assert, call(), { createShareDesktop } (+2 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "protocol.test.js"
Cohesion: 0.17
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 260 - "loadRoles"
Cohesion: 0.14
Nodes (14): loadRoles(), has(), rolesOf(), assert, { loadRoles }, test, Decisions carried over from the approved spec, Decisions for this plan (+6 more)

### Community 261 - "items.test.js"
Cohesion: 0.08
Nodes (27): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), { connect: defaultConnect } (+19 more)

### Community 262 - "speak"
Cohesion: 0.13
Nodes (16): event(), exec(), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps, Tests (+8 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "lookup-endpoint.js"
Cohesion: 0.15
Nodes (9): http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport } (+1 more)

### Community 265 - "Plan: Publish approved standup notes to Confluence"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Publish approved standup notes to Confluence, Post-merge, Review triage, Rollback, Tests

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "effects.js"
Cohesion: 0.32
Nodes (7): deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES

### Community 268 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 269 - "Steps"
Cohesion: 0.13
Nodes (22): pageLeft(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest (+14 more)

### Community 270 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Profiles, Risks (+4 more)

### Community 273 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.22
Nodes (9): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 9. Rollback (+1 more)

### Community 276 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.10
Nodes (16): Approval (2026-11-27), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests, Deviations (+8 more)

### Community 277 - "k8s-policy.test.js"
Cohesion: 0.28
Nodes (8): addressBits(), assert, assertPolicySchema(), { buildPolicy }, cidrContains(), input, ranges, test

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.25
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "scoped"
Cohesion: 0.35
Nodes (11): decided(), decideInvestigation(), decideShare(), localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule() (+3 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.25
Nodes (7): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, Timing and "never frozen"

### Community 285 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.25
Nodes (6): Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions?, Run 2 (Chrome) against the pass criteria, Runs, Verdict: **pass**

### Community 286 - "Keyboard"
Cohesion: 0.17
Nodes (7): Keyboard, _capturedElemChanged(), _captureObserver, _captureProxy(), releaseCapture(), setCapture(), stopEvent()

### Community 288 - "handleCall"
Cohesion: 0.24
Nodes (11): formatProvider(), handleCall(), loadMeetings(), renderLimits(), renderSource(), sourceUrl(), validProviders(), wireProjectCall() (+3 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.22
Nodes (9): Address Factory in a call, Avatar and shared view, Choose a listening mode, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes, RFactory user guide (+1 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "validLink"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 293 - "Intent: remove the p620 RFactory pod leftovers (after the fallback week)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: remove the p620 RFactory pod leftovers (after the fallback week), Open questions, Problem, Proposed outcome

### Community 294 - "Intent: Measure and reduce desktop startup time for calls"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Measure and reduce desktop startup time for calls, Open questions, Problem, Proposed outcome

### Community 295 - "Spec: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Alternatives considered, Approved recap and retention, Design, Meeting link and live page, Risks, Spec: Give every Factory meeting a project workspace, Typed questions, Verification

### Community 296 - "Intent: Publish approved standup notes through a pull request"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Publish approved standup notes through a pull request, Open questions, Problem, Proposed outcome

### Community 297 - "Spec: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.25
Nodes (7): Alternatives rejected, Design, Dismiss a uniquely identified captions dialog after admission, Recover a move request when Meet finishes transcribing it, Risks, Spec: Recover complete commands and dismiss the captions dialog in Meet, Verification

### Community 298 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.25
Nodes (7): isLive(), Affected users and systems, Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 299 - "ref_node_crypto"
Cohesion: 0.32
Nodes (6): RFC-6455, attachLiveView(), { bridgeViewOnly }, crypto, wsFrame(), wsReader()

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.13
Nodes (15): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Confluence standup notes, Credential provisioning, Jira follow-ups, Meeting workspaces, Opt-in and `jira_write` binding (+7 more)

### Community 302 - "Common requests during a call"
Cohesion: 0.33
Nodes (6): Common requests during a call, Proposed board changes (actions), Read-only investigation, Read-only lookup, Screen share, Standup

### Community 303 - "spoken"
Cohesion: 0.32
Nodes (7): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, firstSentences(), spoken()

### Community 304 - "Plan: Add project-bound Jira reads to calls"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Add project-bound Jira reads to calls, Rollback, Steps, Tests

### Community 305 - "Spec: User and operator guides for RFactory"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: User and operator guides for RFactory, Verification

### Community 306 - "Spec: Read Jira issues in a project call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Read Jira issues in a project call, Verification

### Community 307 - "Spec amendment: Report protected cards in the e2e inventory"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec amendment: Report protected cards in the e2e inventory, Verification

### Community 308 - "desktop-routes.js"
Cohesion: 0.25
Nodes (7): { createSessions, origin }, { encode }, { randomUUID, createHash }, ROUTE, sameOrigin(), SHOT_TYPES, TOOLS

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 313 - "Spec: Read the current call's elevation grant over MCP"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 314 - "Design"
Cohesion: 0.17
Nodes (11): 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 3. Pairing code and bot display (`bot/run.js`, `bot/avatar/renderer.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 315 - "scope.test.js"
Cohesion: 0.20
Nodes (10): assert, { destinationHash }, fixture(), fs, jiraWriteFixture(), { loadScope, resolveListen, projectProviders }, { makeRedactor }, os (+2 more)

### Community 316 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Tests

### Community 317 - "fill_window"
Cohesion: 0.43
Nodes (8): deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), fill_window(), flush_block_only(), longest_match()

### Community 318 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.25
Nodes (7): Decisions (2026-11-27), Decisions (approved intent and spec), Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 319 - "renderer.js"
Cohesion: 0.38
Nodes (5): installAvatar(), draw(), portrait(), triangle(), { source }

### Community 320 - "e2e-remove.js"
Cohesion: 0.12
Nodes (36): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, { createCfactorySource, boundedFetch }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+28 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "renderInvestigation"
Cohesion: 0.60
Nodes (5): handleInvestigation(), investigationStateText(), investigationStoreOf(), loadInvestigations(), renderInvestigation()

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Design"
Cohesion: 0.20
Nodes (9): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks, Spec: project-aware calls (+1 more)

### Community 326 - "meetings.test.js"
Cohesion: 0.12
Nodes (13): fs, meetingMember(), path, { randomUUID }, assert, { createMeetings, KEEP_MS }, fixture(), fs (+5 more)

### Community 327 - "Design"
Cohesion: 0.15
Nodes (12): phase(), 1. Placement and production-image isolation, 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions (+4 more)

### Community 328 - "loadShares"
Cohesion: 0.83
Nodes (4): handleShare(), loadShares(), renderShare(), shareStoreOf()

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: see why Meet refuses the call bot, and recover from it, Open questions, Problem, Proposed outcome

### Community 332 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 333 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.29
Nodes (6): Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Tests

### Community 334 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Proposed outcome

### Community 335 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 336 - "makeTable"
Cohesion: 0.67
Nodes (3): crc32(), makeTable(), read_buf()

### Community 337 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Proposed outcome

### Community 338 - "Design"
Cohesion: 0.14
Nodes (13): 11. Not in this slice, 1. The switch, 2. Hearing a note, 4. The notes of a call, 6. Approving and downloading, 8. The spoken headline, 9. The record, Alternatives rejected (+5 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 345 - "validNumber"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 347 - "meeting-browser.test.js"
Cohesion: 0.12
Nodes (16): peer(), assert, { chromium }, { createApp }, { createCallManager }, { createMeetings }, { createNotesManager }, { createRecord } (+8 more)

### Community 348 - "actions.js"
Cohesion: 0.20
Nodes (9): Steps, { closeEvidence }, recover(), { deriveEffects, describe }, ELEVATED_ACTIONS, FINAL, { randomUUID }, recoverActions() (+1 more)

### Community 349 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 352 - "gateway.js"
Cohesion: 0.33
Nodes (5): DESKTOP, { mapGithub, summarise, STATES }, NAMES, { origin }, SCHEMAS

### Community 353 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 354 - "installSttBridge"
Cohesion: 0.22
Nodes (7): installSttBridge(), setup(), Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 358 - "ref_node_http"
Cohesion: 0.29
Nodes (3): http, [portA, portB], state

### Community 361 - "el"
Cohesion: 0.31
Nodes (13): el(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), pubResultText(), renderConfluence(), button() (+5 more)

### Community 363 - "Plan: Measure the desktop startup baseline"
Cohesion: 0.40
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2815 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Websock` connect `Websock` to `rfb.js`, `Cursor`, `.off`, `browser.js`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `Display` connect `Display` to `rfb.js`, `createShareManager`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `cfactory-write.test.js`, `Steps`, `destination.js`, `core/test/notes.test.js`, `rfactory-standup.js`, `claude-cli.test.js`, `lookups.test.js`, `rfactory.test.js`, `cfactory.js`, `gateway.test.js`, `Steps`, `desktop.test.js`, `e2e-inventory.js`, `spike hello-call.test.js`, `scope.test.js`, `Plan: a read-only standup from one Jira project, on the page (first slice of #59)`, `e2e-remove.js`, `test cfactory.test.js`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `gateway`, `bot run()`, `Steps`, `core/test/actions.test.js`, `ollama-standup.js`, `createApp`, `loadScope`, `openai-responses.test.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.052600818234950324 - nodes in this community are weakly interconnected._