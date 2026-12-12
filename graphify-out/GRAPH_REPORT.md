# Graph Report - 58-agreed-items  (2026-12-12)

## Corpus Check
- 467 files · ~805,055 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 5583 nodes · 10290 edges · 371 communities (333 shown, 38 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 1762 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `43a5c3cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- state
- cli.test.js
- claude-cli.js
- createLifecycle
- createGrantManager
- cfactory-write.js
- vnc.test.js
- desktop-ui.test.js
- guard.js
- kyverno-scope.test.js
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner.js
- ref_node_assert
- test server.test.js
- ref_node_crypto
- avatar-state.test.js
- Profiles
- github-web.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- createCallManager
- share.test.js
- e2e-remove.test.js
- share.test.js
- claude-cli.test.js
- ref_node_stream
- hearing.test.js
- meeting.js
- lookups.test.js
- .off
- stt-bridge.test.js
- deflate.js
- cfactory-write.test.js
- gitlab.test.js
- verify.test.js
- rfactory.test.js
- cfactory.js
- el
- inflate.js
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- tts.test.js
- createShareManager
- createInvestigationManager
- proxy.test.js
- protocol.js
- ref_node_path
- schedule.test.js
- allowlist.js
- Design
- Steps
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- Design
- takeInventory
- test cfactory.test.js
- agent/call.js
- github.test.js
- Summary of approved decisions
- bot bot/package.json
- review.js
- trees.js
- RFactory
- live-view.test.js
- checkFacts
- Display
- refresh.js
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- rfactory-auth.js
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- Design
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- Design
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
- cli.test.js
- k3d gate.sh
- listen
- callevents.js
- des.js
- web/test/actions.test.js
- Plan: run RFactory in the factory cluster
- Design
- boundary.test.js
- logging.js
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- setup
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- openai-responses.test.js
- k3d k11.sh
- k3d mk-tls.sh
- H264Decoder
- verify liveview.sh
- run.js
- client.test.js
- origin
- GestureHandler
- profiles.test.js
- k8s-policy.js
- browser.js
- shell-browser.test.js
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
- Websock
- Spec: call the bot "Factory"
- check-egress.test.sh
- ref_node_fs
- investigations.test.js
- md5.js
- TightDecoder
- readiness.sh
- Plan: Propose a backlog card from an approved standup action item
- agent-tools.test.js
- desktop-routes.test.js
- eyes
- RFB
- lifecycle.js
- 3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`)
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- gateway.test.js
- Intent: run a Claude terminal from the call, and show it
- createProxy
- agent-endpoint.test.js
- Intent: run RFactory in the factory cluster like the other Factory services
- desktop.test.js
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- createGithubRead
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Voice shortcut "Factory, what's next?" (#111)
- bootstrap-secrets.test.sh
- loadActions
- Intent: Meeting agent web app for the Factories
- grants.js
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- portraits
- index.js
- source-guard.test.js
- scoped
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
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- assert-signature-location.sh
- Intent: Standalone mode, without the Factories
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
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- projectId
- check-egress.sh
- failed
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- handleCall
- web/test/notes.test.js
- Plan: Read the current call's elevation grant over MCP
- util.js
- Plan: project-aware calls, slice B (writes for every project)
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- refuseKeyEnv
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Plan: enforce an egress limit for the RFactory pod
- Spec: one live test call with 5-10 team members talking to Factory
- status
- Design
- protocol.test.js
- loadRoles
- createApp
- web/notes.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- lookup-endpoint.js
- proxy.js
- `e2e-*` cleanup operator runbook
- Steps
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Steps
- validLink
- k14 results: agent workspace desktops on k3d with KubeVirt
- code
- Spec: One test-stage watch per project call
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Approve Jira follow-ups through the existing action manager
- current
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- guard.test.js
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: A face for the bot that talks when it speaks
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- Keyboard
- facts.js
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- startup-timing.js
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- lookups.js
- Intent: Propose a backlog card from an approved standup action item
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- createGateway
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- deflator.js
- speak
- .flush
- scope.test.js
- Plan: Give every Factory meeting a project workspace
- mapCard
- 2. `core/bin/e2e-inventory.js`: the pure part (codex)
- createGuard
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- renderNotes
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- makeRedactor
- createMeetings
- jira.test.js
- lifecycle.js
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Spec: Propose a backlog card from an approved standup action item
- a
- loadShares
- net.js
- createCfactorySource
- Steps
- ref_node_stream
- Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- Design
- Design
- Steps
- Intent: Turn standup follow-ups into approved Jira changes
- join
- readme.test.js
- k8s-policy.test.js
- collect
- project
- actions-record.test.js
- actions.js
- report
- Spec: Approved Jira follow-ups from call notes
- Plan: Phase 0, the Linux call test
- gateway.js
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- Plan: project-aware calls, slice A (project-aware reads)
- Intent: Count quoted sentences in spoken answers
- Plan: Voice shortcut "Factory, what's next?" (#111)
- ref_node_http
- Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- Plan: one live test call with 5-10 team members talking to Factory
- Spec: the cleanup-day procedure for the p620 RFactory pod leftovers
- Jira follow-ups
- Plan: Measure the desktop startup baseline
- Plan: Phase 1a, a text standup in the web UI
- signin.sh
- Spec: A face for the bot that talks when it speaks
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- Plan: Review and standup from the board (#28, slice 1)
- Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- expire

## God Nodes (most connected - your core abstractions)
1. `RFB` - 103 edges
2. `makeRedactor()` - 59 edges
3. `createCallManager()` - 51 edges
4. `loadScope()` - 50 edges
5. `createApp()` - 48 edges
6. `createLifecycle()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `Steps` - 38 edges
10. `run()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Alternatives rejected` --references--> `afterJoin()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Findings this design rests on (checked 2026-11-19)` --references--> `code()`  [INFERRED]
  spec/2026-11-19-18-claude-terminals.md → core/bin/e2e-inventory.js
- `Deviations` --references--> `readInventoryConfig()`  [INFERRED]
  plan/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- ``core/tools/e2e-remove.js`` --references--> `takeInventory()`  [INFERRED]
  docs/e2e-removal-runbook.md → core/bin/e2e-inventory.js
- `3. Tests` --references--> `createHearing()`  [INFERRED]
  spec/2026-11-26-62-bot-name-factory.md → core/src/call/hearing.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (371 total, 38 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (16): renderFooter(), actionShim(), ALPHA, assert, base, BETA, card(), Node (+8 more)

### Community 2 - "rfb.js"
Cohesion: 0.06
Nodes (18): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, Deflator, encodings, _buildExtendedClipboardFlags(), clientCutText() (+10 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (16): assert, CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createCfactorySource }, { createGrantManager }, { createInvestigationManager }, { EventEmitter } (+8 more)

### Community 4 - "state"
Cohesion: 0.14
Nodes (28): idle(), fetch(), web(), bash(), Steps, Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave (+20 more)

### Community 5 - "cli.test.js"
Cohesion: 0.11
Nodes (21): checkClaudeModel(), checkOpenAiDestination(), { createHash }, destinationHash(), fs, path, resolveDestination(), createBrain() (+13 more)

### Community 6 - "claude-cli.js"
Cohesion: 0.12
Nodes (16): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS (+8 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (38): createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach(), cancel() (+30 more)

### Community 8 - "createGrantManager"
Cohesion: 0.27
Nodes (17): Design, binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+9 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.14
Nodes (20): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+12 more)

### Community 10 - "vnc.test.js"
Cohesion: 0.12
Nodes (19): bridgeViewOnly(), createFilter(), assert, { createFilter, bridgeViewOnly }, { Duplex }, fbReq, run(), session (+11 more)

### Community 11 - "desktop-ui.test.js"
Cohesion: 0.09
Nodes (21): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+13 more)

### Community 12 - "guard.js"
Cohesion: 0.19
Nodes (14): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, findVeth(), fs (+6 more)

### Community 13 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.07
Nodes (25): agentSetup(), assert, baseConfig(), cardFrame(), close(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient } (+17 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.11
Nodes (19): actionVisible(), action, { actionVisible }, atom(), baseNames, { CARD_KEY }, invoke(), descriptions (+11 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.12
Nodes (21): assert, { build, hashOf, compare, compareAfter, main, takeInventory }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake() (+13 more)

### Community 17 - "makeRedactor"
Cohesion: 0.14
Nodes (20): base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans() (+12 more)

### Community 18 - "runner.js"
Cohesion: 0.09
Nodes (27): clearInterval(), createK8s(), { bridgeViewOnly }, clientStatus(), createHandler(), { createK8s }, { createLifecycle }, createUpgrade() (+19 more)

### Community 19 - "ref_node_assert"
Cohesion: 0.07
Nodes (22): assert, fs, path, root, test, assert, { loadRoles }, test (+14 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (29): assert, boardData, { createApp, makeLogin }, fakeBrain, fs, GH_KEYS, ghItems, { handleCall } (+21 more)

### Community 21 - "ref_node_crypto"
Cohesion: 0.07
Nodes (22): assert, crypto, dir, fs, ids, manifest, path, test (+14 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.11
Nodes (14): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), { source }, stateFactory(), createState() (+6 more)

### Community 24 - "github-web.test.js"
Cohesion: 0.10
Nodes (22): connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { connect: defaultConnect }, createGithubSource() (+14 more)

### Community 25 - "agents.test.js"
Cohesion: 0.08
Nodes (22): Plan decisions (new here; the owner approves them with this plan), composeAgents(), agents, assert, cards, { Client }, compose(), { createApp, composeAgents, composeWrites, refuseKeyEnv } (+14 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.11
Nodes (21): hashPayload(), checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, notesHash(), { reviewCard, ACTIVE } (+13 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.09
Nodes (31): { checkFacts }, count(), fs, main(), path, { setup }, ageOf(), approveClaude() (+23 more)

### Community 28 - "createCallManager"
Cohesion: 0.14
Nodes (41): projectProviders(), Steps, Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+33 more)

### Community 29 - "share.test.js"
Cohesion: 0.10
Nodes (16): main(), assert, browser, { createShare, titleFor, callLaunchArgs, installCaptureGuard }, { encode, createDecoder }, http, { test }, { URL_BOARD } (+8 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.12
Nodes (15): assert, { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main }, { EventEmitter }, fixture(), fs, { hashOf, takeInventory, main: inventoryMain }, makeHarness(), makeWorld() (+7 more)

### Community 31 - "share.test.js"
Cohesion: 0.11
Nodes (25): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+17 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (26): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+18 more)

### Community 33 - "ref_node_stream"
Cohesion: 0.18
Nodes (9): assert, { createVmSpawn }, { Duplex }, { test }, createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough } (+1 more)

### Community 34 - "hearing.test.js"
Cohesion: 0.09
Nodes (24): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, NOTE, NOTES (+16 more)

### Community 35 - "meeting.js"
Cohesion: 0.23
Nodes (13): endpoint(), Later Repository 21 scope-removal procedure, get(), labels, link(), listSources(), projectLink(), questionStates (+5 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.13
Nodes (9): createLookups(), assert, card, { createCfactorySource }, { createGithubRead, validPath, repoUrl }, { createLookups, FACTORY, GITHUB, JIRA, validate }, lookup(), { makeRedactor } (+1 more)

### Community 37 - ".off"
Cohesion: 0.11
Nodes (20): captions(), When the bot starts to hear (Meet captions), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: the first question after the bot joins is heard in Meet captions mode, Rollback, Tests (+12 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (38): deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd(), deflateInit2() (+30 more)

### Community 40 - "cfactory-write.test.js"
Cohesion: 0.10
Nodes (16): assert, bareBlocked, bareStarted, before, card, { createCfactoryWriter, createNotesPublicationSink }, { createHash }, fs (+8 more)

### Community 41 - "gitlab.test.js"
Cohesion: 0.15
Nodes (12): { boundedJson, validNumber }, createGitlabSource(), LIST_QUERY, { mapGitlab }, { validGitlabProject }, project(), assert, { createGitlabSource } (+4 more)

### Community 42 - "verify.test.js"
Cohesion: 0.07
Nodes (27): assert, beats(), CHECKS, close(), FakeWorker, fixtureDir(), fs, guardRun() (+19 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (23): app(), assert, BIN, cli(), run(), signedIn(), start(), { createApp } (+15 more)

### Community 44 - "cfactory.js"
Cohesion: 0.11
Nodes (23): COLUMNS, projectBoard(), projectRow(), { repositoryOf }, safeText(), STAGES, { Client }, shareCard() (+15 more)

### Community 45 - "el"
Cohesion: 0.21
Nodes (15): ago(), clear(), el(), fill(), jiraOperation(), loadReviewCard(), render(), renderAction() (+7 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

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
Cohesion: 0.14
Nodes (31): build(), canon(), codes(), compare(), { createCfactorySource }, { createHash }, factoryObservations(), facts() (+23 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.14
Nodes (10): botName(), path, run(), assert, { EventEmitter }, fs, os, path (+2 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (31): ACTION_HEADERS, grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf(), investigationStores, JIRA_STATES (+23 more)

### Community 53 - "tts.test.js"
Cohesion: 0.13
Nodes (15): assert, { createTts }, { EventEmitter }, fs, os, { PassThrough }, path, test (+7 more)

### Community 54 - "createShareManager"
Cohesion: 0.12
Nodes (42): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+34 more)

### Community 55 - "createInvestigationManager"
Cohesion: 0.12
Nodes (44): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+36 more)

### Community 56 - "proxy.test.js"
Cohesion: 0.10
Nodes (12): assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard, os (+4 more)

### Community 57 - "protocol.js"
Cohesion: 0.19
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "ref_node_path"
Cohesion: 0.06
Nodes (37): peer(), Steps, Tests, createRecord(), append(), files(), lastEntries(), prune() (+29 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (17): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+9 more)

### Community 60 - "allowlist.js"
Cohesion: 0.18
Nodes (16): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+8 more)

### Community 61 - "Design"
Cohesion: 0.08
Nodes (26): label(), stopShare(), resolveLogin(), Decisions carried over from the approved spec, Deviations from the spec (for approval with this plan), Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3) (+18 more)

### Community 62 - "Steps"
Cohesion: 0.16
Nodes (26): mapJira(), summarise(), Steps, Decisions (2026-11-27), Deviations from the spec (approved with this plan), Final review deviations from this plan, Open questions, Plan: a read-only standup from one Jira project, on the page (first slice of #59) (+18 more)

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
Cohesion: 0.34
Nodes (15): createPublications(), blocked(), canRead(), confirm(), destination(), eligible(), list(), preview() (+7 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (20): failed(), Control-channel additions (an additive change to #3), Design, Order and dependencies, Proposing, approving, stopping, Switches and record, The constraint that shapes it, The viewer page (in the desktop image) (+12 more)

### Community 68 - "takeInventory"
Cohesion: 0.15
Nodes (17): takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), phase(), Deviations, Done when (+9 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.11
Nodes (10): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), { makeRedactor }, reply() (+2 more)

### Community 70 - "agent/call.js"
Cohesion: 0.06
Nodes (35): createCallWorker(), { createShare, callLaunchArgs }, fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS } (+27 more)

### Community 71 - "github.test.js"
Cohesion: 0.09
Nodes (17): { Client }, { execFile }, { promisify }, READ_TOOLS, RECORDED, { StdioClientTransport }, assert, conn() (+9 more)

### Community 72 - "Summary of approved decisions"
Cohesion: 0.12
Nodes (14): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests, Deviations, Open questions (+6 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "review.js"
Cohesion: 0.16
Nodes (16): discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES (+8 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "RFactory"
Cohesion: 0.15
Nodes (13): Agents (MCP), Approved Jira follow-ups from call notes, Deployment, Elevated builds, Feature list, GitLab, How the bot hears, Jira (+5 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (11): assert, client(), clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net (+3 more)

### Community 78 - "checkFacts"
Cohesion: 0.05
Nodes (45): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+37 more)

### Community 80 - "refresh.js"
Cohesion: 0.17
Nodes (13): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+5 more)

### Community 81 - "Design"
Cohesion: 0.06
Nodes (32): gateway(), Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome (+24 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.15
Nodes (12): dependencies, playwright-core, @vibeconferencing/calls, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (17): poll(), advance(), assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined() (+9 more)

### Community 85 - "rfactory-auth.js"
Cohesion: 0.18
Nodes (12): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, logout(), { randomUUID }, readSession() (+4 more)

### Community 86 - "web/call.js"
Cohesion: 0.06
Nodes (32): CLAUDE, Web server environment variables, Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, BOT_CMD (+24 more)

### Community 87 - "core/package.json"
Cohesion: 0.14
Nodes (13): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+5 more)

### Community 88 - "rfactory.js"
Cohesion: 0.21
Nodes (14): argumentsFor(), { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE, { parseArgs } (+6 more)

### Community 89 - "bot run()"
Cohesion: 0.13
Nodes (31): run(), abandon(), afterJoin(), discardOpen(), findCaptionDismiss(), idleAvatar(), newGate(), onAudio() (+23 more)

### Community 90 - "Design"
Cohesion: 0.25
Nodes (8): AI disclosure, Cost, Design, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices, The face, What the library already provides

### Community 91 - "Design"
Cohesion: 0.10
Nodes (19): compareAfter(), Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome, Post-merge (+11 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.13
Nodes (13): action, events, fields(), investigation, item, project, readEvent(), refusalReasons (+5 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.18
Nodes (10): dependencies, playwright-core, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.23
Nodes (21): createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting(), canPropose(), discard(), download() (+13 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.12
Nodes (15): adf, assert, binding, context, create, { createJiraWriter }, credentials, isLive() (+7 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+4 more)

### Community 98 - "Steps"
Cohesion: 0.14
Nodes (21): toSpeech(), buildStandup(), { FAILED, mapCard }, freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build() (+13 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.13
Nodes (17): INVESTIGATION_LIMITS, deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES (+9 more)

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
Cohesion: 0.25
Nodes (24): Steps, createActionManager(), agreedRepository(), approve(), refuseElevation(), checkElevation(), elevationLost(), emit() (+16 more)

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
Cohesion: 0.10
Nodes (34): Steps, @rfactory/core, meetingMember(), composeLookups(), composeWrites(), createApp(), decide(), meetingRoute() (+26 more)

### Community 109 - "cli.test.js"
Cohesion: 0.09
Nodes (15): assert, CLI, { destinationHash, claudeHash }, dir, env, { EventEmitter }, { execFile }, fs (+7 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "listen"
Cohesion: 0.10
Nodes (21): listen(), Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy (+13 more)

### Community 112 - "callevents.js"
Cohesion: 0.16
Nodes (19): { DEFAULT_CLUSTER_ORIGIN, parseOrigin, useDirectLoopbackTransport }, filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect() (+11 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.11
Nodes (16): append(), approve(), assert, binding, create, { createActionManager }, elevationFixture(), { hashPayload } (+8 more)

### Community 115 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 116 - "Design"
Cohesion: 0.14
Nodes (13): 1. Keys and the scope file (decisions 1, 8), 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 9. Deployment, Alternatives rejected (+5 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.10
Nodes (12): assert, { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor } (+4 more)

### Community 118 - "logging.js"
Cohesion: 0.10
Nodes (4): HextileDecoder, DataChannel, rawChannelProps, ReadyStates

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "setup"
Cohesion: 0.15
Nodes (19): hashLink(), bindingFor(), cardMeeting(), endCall(), fakeClock(), finishSpeech(), flush(), lookupCall() (+11 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (18): { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path, validTokens() (+10 more)

### Community 125 - "k3d k11.sh"
Cohesion: 0.50
Nodes (4): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "H264Decoder"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "run.js"
Cohesion: 0.17
Nodes (10): { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor }, os, path (+2 more)

### Community 130 - "client.test.js"
Cohesion: 0.10
Nodes (16): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, assert, { createHandler, createUpgrade }, { createRunnerClient } (+8 more)

### Community 131 - "origin"
Cohesion: 0.26
Nodes (11): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+3 more)

### Community 133 - "profiles.test.js"
Cohesion: 0.12
Nodes (15): fs, LABEL, { randomUUID, hkdfSync }, admin, assert, fakeK8s(), fixture(), fs (+7 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.15
Nodes (15): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), ranges (+7 more)

### Community 135 - "browser.js"
Cohesion: 0.09
Nodes (5): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode

### Community 136 - "shell-browser.test.js"
Cohesion: 0.09
Nodes (13): assert, { buildRendererSource }, { chromium }, fs, path, test, assert, { chromium } (+5 more)

### Community 137 - "jira.test.js"
Cohesion: 0.18
Nodes (16): STATES, { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject() (+8 more)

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

### Community 154 - "Websock"
Cohesion: 0.11
Nodes (3): Verification, ZlibDecoder, Websock

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.25
Nodes (10): calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert(), PATH (+2 more)

### Community 157 - "ref_node_fs"
Cohesion: 0.08
Nodes (19): assert, { createProfile }, KEY, { test }, fs, assert, { createK8s }, fs (+11 more)

### Community 158 - "investigations.test.js"
Cohesion: 0.12
Nodes (19): approve(), assert, binding, { createInvestigationManager }, { createRecord }, fs, { loadRoles }, { makeRedactor } (+11 more)

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "Plan: Propose a backlog card from an approved standup action item"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Propose a backlog card from an approved standup action item, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.14
Nodes (13): createAgentTools(), agent, assert, clock, { createAgentTools }, liveGrant(), { makeRedactor }, noBy() (+5 more)

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.10
Nodes (28): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+20 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "RFB"
Cohesion: 0.06
Nodes (8): clientEncodings(), extendedPointerEvent(), keyEvent(), pointerEvent(), RFB, setDesktopSize(), xvpOp(), clientToElement()

### Community 167 - "lifecycle.js"
Cohesion: 0.19
Nodes (9): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+1 more)

### Community 168 - "3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`)"
Cohesion: 0.20
Nodes (9): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks, Spec: project-aware calls (+1 more)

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

### Community 174 - "createProxy"
Cohesion: 0.21
Nodes (19): checkedAddresses(), createApi(), get(), createProxy(), addresses(), answerDns(), entryFor(), handleConnect() (+11 more)

### Community 175 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (12): agents, assert, { Client }, { createAgentEndpoint }, fake, http, names, request() (+4 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "desktop.test.js"
Cohesion: 0.20
Nodes (8): assert, { createGateway }, { createSessions }, { makeRedactor }, running, scope, setup(), test

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "createGithubRead"
Cohesion: 0.32
Nodes (6): createGithubRead(), newest(), request(), repoUrl(), { TextDecoder }, 2. The connection: Jira Cloud's REST API, directly

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (13): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 182 - "ZRLEDecoder"
Cohesion: 0.26
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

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
Cohesion: 0.20
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "loadActions"
Cohesion: 0.80
Nodes (5): handleAction(), loadActions(), loadPanels(), renderActions(), storeOf()

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "grants.js"
Cohesion: 0.22
Nodes (8): allows(), crypto, SCOPES, assert, { createGrantManager, allows }, crypto, fixture(), test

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
Cohesion: 0.05
Nodes (46): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+38 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.18
Nodes (10): Source adapters, assert, fs, git(), guard, os, path, repo() (+2 more)

### Community 197 - "scoped"
Cohesion: 0.57
Nodes (7): localTime(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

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

### Community 208 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.14
Nodes (14): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Deviations, Done when, Evidence (+6 more)

### Community 210 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.08
Nodes (20): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+12 more)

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

### Community 237 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 238 - "projectId"
Cohesion: 0.45
Nodes (10): oidc(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), failure() (+2 more)

### Community 240 - "failed"
Cohesion: 0.10
Nodes (23): uncertain(), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests, Waves, Deviations (+15 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "Plan: Share one selected Factory card after approval"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Share one selected Factory card after approval, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 244 - "handleCall"
Cohesion: 0.31
Nodes (9): formatProvider(), handleCall(), loadMeetings(), renderLimits(), validProviders(), wireProjectCall(), open(), refresh() (+1 more)

### Community 245 - "web/test/notes.test.js"
Cohesion: 0.13
Nodes (16): approveFor(), assert, { createHash }, { createNotesManager }, KEYS, { loadRoles }, { makeRedactor }, noteIds() (+8 more)

### Community 246 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.13
Nodes (15): Steps, Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback (+7 more)

### Community 247 - "util.js"
Cohesion: 0.11
Nodes (10): DOMKeyTable, codepoints, getKey(), getKeycode(), getKeysym(), _capturedElemChanged(), _captureObserver, _captureProxy() (+2 more)

### Community 248 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.11
Nodes (28): { checkOpenAiDestination, checkClaudeModel }, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), { makeRedactor } (+20 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome

### Community 253 - "refuseKeyEnv"
Cohesion: 0.11
Nodes (19): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+11 more)

### Community 254 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 255 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.13
Nodes (14): ok(), hello(), Waking the bot, Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback (+6 more)

### Community 256 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 257 - "status"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "protocol.test.js"
Cohesion: 0.17
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 260 - "loadRoles"
Cohesion: 0.19
Nodes (10): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+2 more)

### Community 261 - "createApp"
Cohesion: 0.08
Nodes (26): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), assert (+18 more)

### Community 262 - "web/notes.js"
Cohesion: 0.12
Nodes (15): { checkNote, sentence, headline, toMarkdown, notesHash }, endCall(), startCall(), sweep(), { createPublications, repositoriesOf }, { hashPayload }, BUSY, { createHash, randomUUID } (+7 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "lookup-endpoint.js"
Cohesion: 0.15
Nodes (9): http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport } (+1 more)

### Community 265 - "proxy.js"
Cohesion: 0.16
Nodes (15): addressBits(), BASE_PROTECTED, crypto, dgram, dnsReply(), fs, http, inRange() (+7 more)

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (17): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+9 more)

### Community 267 - "Steps"
Cohesion: 0.10
Nodes (31): headline(), Steps, Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), C5. Tools and wrapper (`web/agent-tools.js`) (+23 more)

### Community 268 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 269 - "Steps"
Cohesion: 0.13
Nodes (23): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions (+15 more)

### Community 270 - "validLink"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "code"
Cohesion: 0.15
Nodes (14): code(), Decisions (approved intent and spec), Deviations, Plan: see why Meet refuses the call bot, and recover from it, Rollback, Tests, 1. The bot reports a failed join (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`) (+6 more)

### Community 273 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "Plan: Approve Jira follow-ups through the existing action manager"
Cohesion: 0.22
Nodes (8): Done when, Evidence, Plan: Approve Jira follow-ups through the existing action manager, Post-merge, Review triage, Rollback, Steps, Tests

### Community 277 - "current"
Cohesion: 0.22
Nodes (16): inScope(), Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome, Approved decisions (copied from the spec, so this plan stands alone) (+8 more)

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.25
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "guard.test.js"
Cohesion: 0.13
Nodes (14): assert, { buildPolicy }, cniResult(), entry, { execFileSync }, fake(), fs, https (+6 more)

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

### Community 288 - "facts.js"
Cohesion: 0.09
Nodes (26): guestHelper(), checkFactsDetailed(), CLAIM, COUNT, { summarise }, WORDS, assert, { checkFacts, checkFactsDetailed } (+18 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.22
Nodes (9): Address Factory in a call, Avatar and shared view, Choose a listening mode, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes, RFactory user guide (+1 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "startup-timing.js"
Cohesion: 0.12
Nodes (13): ADMISSION, BROWSER, CACHE, CAPTURE_ERRORS, ENDINGS, fs, KUBE, { performance } (+5 more)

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

### Community 298 - "lookups.js"
Cohesion: 0.12
Nodes (13): cap(), collect(), walk(), FACTORY, GITHUB, JIRA, { mapCard }, specs (+5 more)

### Community 299 - "Intent: Propose a backlog card from an approved standup action item"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Propose a backlog card from an approved standup action item, Open questions, Problem, Proposed outcome, Deviations, Implementation record (+4 more)

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.25
Nodes (8): Cluster deployment, Components, Meeting workspaces, RFactory operator guide, Roles, Scopes, Troubleshooting calls, Verify sign-in

### Community 302 - "Common requests during a call"
Cohesion: 0.33
Nodes (6): Common requests during a call, Proposed board changes (actions), Read-only investigation, Read-only lookup, Screen share, Standup

### Community 303 - "Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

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

### Community 308 - "createGateway"
Cohesion: 0.07
Nodes (33): createGateway(), call(), numberFrom(), snapshot(), tools(), ask(), listTools(), raw() (+25 more)

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 312 - "deflator.js"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

### Community 313 - "speak"
Cohesion: 0.12
Nodes (17): Deviations (Codex review of the approved plan, 2026-11-17), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps, Tests, Steps (+9 more)

### Community 315 - "scope.test.js"
Cohesion: 0.13
Nodes (14): source, commit, path, repo, assert, { destinationHash }, fixture(), fs (+6 more)

### Community 316 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Tests

### Community 317 - "mapCard"
Cohesion: 0.16
Nodes (14): mapCard(), 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure), 7. Where data goes (+6 more)

### Community 318 - "2. `core/bin/e2e-inventory.js`: the pure part (codex)"
Cohesion: 0.13
Nodes (15): checked(), gone(), number(), 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead), Decisions (2026-11-27) (+7 more)

### Community 319 - "createGuard"
Cohesion: 0.35
Nodes (12): createApi(), get(), createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server() (+4 more)

### Community 320 - "e2e-remove.js"
Cohesion: 0.12
Nodes (37): boundedFetch(), connect(), applyGithubStep(), buildRemovalPlan(), { Client }, { createCfactorySource, boundedFetch }, defaultWriteClientFactory(), DELETE_TOOLS (+29 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "renderNotes"
Cohesion: 0.36
Nodes (11): decide(), decided(), decideInvestigation(), decideShare(), handleNotes(), loadNotes(), notesStoreOf(), postNote() (+3 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "makeRedactor"
Cohesion: 0.13
Nodes (22): makeRedactor(), logSafeWindow(), toModel(), pemSpans(), assert, { makeRedactor }, test, { toModel, logSafe } (+14 more)

### Community 326 - "createMeetings"
Cohesion: 0.33
Nodes (16): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+8 more)

### Community 327 - "jira.test.js"
Cohesion: 0.18
Nodes (9): assert, base64, { createJiraSource, createJiraRead }, issue(), rows(), scope, start(), test (+1 more)

### Community 328 - "lifecycle.js"
Cohesion: 0.17
Nodes (9): nonce(), { buildPolicy }, { createDecoder, tag, encode, LANGUAGE }, crypto, net, { nonce: newNonce }, { StringDecoder }, Deviations (+1 more)

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Spec: Propose a backlog card from an approved standup action item"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification

### Community 332 - "loadShares"
Cohesion: 0.83
Nodes (4): handleShare(), loadShares(), renderShare(), shareStoreOf()

### Community 333 - "net.js"
Cohesion: 0.27
Nodes (10): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+2 more)

### Community 334 - "createCfactorySource"
Cohesion: 0.29
Nodes (11): createCfactorySource(), call(), view(), comments(), freshness(), scopedCards(), withClient(), within() (+3 more)

### Community 335 - "Steps"
Cohesion: 0.20
Nodes (9): event(), exec(), Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Steps (+1 more)

### Community 336 - "ref_node_stream"
Cohesion: 0.28
Nodes (12): { boundedJson }, createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), numericId() (+4 more)

### Community 337 - "Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.20
Nodes (9): commit(), Deviations, Done when, Evidence, Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Post-merge, Review triage, Rollback (+1 more)

### Community 338 - "Design"
Cohesion: 0.12
Nodes (15): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline (+7 more)

### Community 339 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

### Community 340 - "Steps"
Cohesion: 0.22
Nodes (8): setCameraRenderer(), ctx(), Steps, Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "join"
Cohesion: 0.09
Nodes (23): join(), addInitScript(), Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode (+15 more)

### Community 343 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 344 - "k8s-policy.test.js"
Cohesion: 0.28
Nodes (8): addressBits(), assert, assertPolicySchema(), { buildPolicy }, cidrContains(), input, ranges, test

### Community 345 - "collect"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 346 - "project"
Cohesion: 0.33
Nodes (9): attemptNumber(), correlate(), keep(), matches(), positive(), project(), sourceOf(), select() (+1 more)

### Community 347 - "actions-record.test.js"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 348 - "actions.js"
Cohesion: 0.25
Nodes (7): { closeEvidence }, { deriveEffects, describe }, ELEVATED_ACTIONS, FINAL, { randomUUID }, recoverActions(), { validate, hashPayload, canonical }

### Community 349 - "report"
Cohesion: 0.33
Nodes (8): capture(), main(), parse(), readRows(), push(), receiveLine(), report(), Deviations

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 351 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.22
Nodes (8): pull(), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Steps, Tests, JoinError

### Community 352 - "gateway.js"
Cohesion: 0.33
Nodes (5): DESKTOP, { mapGithub, summarise, STATES }, NAMES, { origin }, SCHEMAS

### Community 353 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.22
Nodes (9): Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests (+1 more)

### Community 354 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.22
Nodes (8): 1. Sign-in and proxy path (Decisions 1, 3, 4), 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions, Risks, Spec: `rfactory` CLI, slice A: sign in, read, join and leave

### Community 355 - "Plan: project-aware calls, slice A (project-aware reads)"
Cohesion: 0.25
Nodes (7): base(), Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Tests, Alternatives rejected

### Community 356 - "Intent: Count quoted sentences in spoken answers"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome

### Community 357 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.25
Nodes (8): Deviations, Done when, Evidence, Plan: Voice shortcut "Factory, what's next?" (#111), Post-merge, Review triage, Rollback, Tests

### Community 358 - "ref_node_http"
Cohesion: 0.29
Nodes (3): http, [portA, portB], state

### Community 359 - "Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome

### Community 360 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-27), Deviations, Open questions, Plan: one live test call with 5-10 team members talking to Factory, Rollback, Tests

### Community 361 - "Spec: the cleanup-day procedure for the p620 RFactory pod leftovers"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: the cleanup-day procedure for the p620 RFactory pod leftovers, Verification

### Community 362 - "Jira follow-ups"
Cohesion: 0.33
Nodes (6): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Credential provisioning, Jira follow-ups, Opt-in and `jira_write` binding, Safe token renewal, Uncertain-result reconciliation and rollback

### Community 363 - "Plan: Measure the desktop startup baseline"
Cohesion: 0.40
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

### Community 364 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.33
Nodes (5): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Plan: Phase 1a, a text standup in the web UI, Rollback, Tests

### Community 366 - "Spec: A face for the bot that talks when it speaks"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Evidence this spec rests on, Risks, Spec: A face for the bot that talks when it speaks, Verification

### Community 367 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.40
Nodes (4): Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 368 - "Plan: Review and standup from the board (#28, slice 1)"
Cohesion: 0.40
Nodes (4): Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Tests

### Community 369 - "Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Verification

### Community 370 - "expire"
Cohesion: 0.60
Nodes (5): 3. Call and server wiring (`web/call.js`, `web/server.js`), detachCallEntries(), endCall(), expire(), startCall()

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2808 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Websock` connect `Websock` to `Websock`, `rfb.js`, `.flush`, `logging.js`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `run.js`, `test/call.test.js`, `cli.test.js`, `cfactory-write.js`, `Steps`, `Steps`, `makeRedactor`, `core/test/notes.test.js`, `rfactory-standup.js`, `claude-cli.test.js`, `lookups.test.js`, `cfactory-write.test.js`, `rfactory.test.js`, `cfactory.js`, `gateway.test.js`, `desktop.test.js`, `e2e-inventory.js`, `createGateway`, `scope.test.js`, `Steps`, `e2e-remove.js`, `test cfactory.test.js`, `Design`, `Intent: Standalone mode, without the Factories`, `bot run()`, `Design`, `Steps`, `core/test/actions.test.js`, `setup`, `loadScope`, `openai-responses.test.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0907258064516129 - nodes in this community are weakly interconnected._
- **Why does `Cursor` connect `Cursor` to `browser.js`, `rfb.js`, `Websock`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06290471785383904 - nodes in this community are weakly interconnected._