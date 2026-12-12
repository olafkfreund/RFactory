# Graph Report - 52-call-readiness  (2026-12-12)

## Corpus Check
- 456 files · ~781,811 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 5436 nodes · 10015 edges · 351 communities (314 shown, 37 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 1727 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f7eacf52`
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
- cfactory-write.js
- Plan: run RFactory in the factory cluster
- desktop-ui.test.js
- guard.test.js
- kyverno-scope.test.js
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- redact.js
- runner.js
- avatar-renderer.test.js
- test server.test.js
- destination.js
- avatar-state.test.js
- Profiles
- github.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- createCallManager
- toModel
- e2e-remove.test.js
- share.test.js
- makeRedactor
- ref_node_assert
- hearing.test.js
- Steps
- lookups.test.js
- Design
- stt-bridge.test.js
- deflate.js
- cfactory-write.test.js
- gitlab.js
- verify verify.test.js
- rfactory.test.js
- cfactory.js
- state
- inflate.js
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- tts.test.js
- createInvestigationManager
- createShareManager
- handleConnect
- protocol.js
- hashLink
- schedule.test.js
- proxy.js
- Design
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- createRecord
- Design
- takeInventory
- test cfactory.test.js
- agent/call.js
- proxy.test.js
- profiles.test.js
- bot bot/package.json
- review.js
- trees.js
- logging.js
- live-view.test.js
- checkFacts
- Display
- refresh.js
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- run.js
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- Steps
- rfactory-client.js
- desktop desktop/package.json
- web/test/notes.test.js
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
- ok
- k3d gate.sh
- listen
- meeting-browser.test.js
- des.js
- web/test/actions.test.js
- vnc.test.js
- failed
- boundary.test.js
- gateway.test.js
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- How the bot hears
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- H264Decoder
- k3d k11.sh
- k3d mk-tls.sh
- client.test.js
- verify liveview.sh
- createHearing
- client.js
- Spec: one live test call with 5-10 team members talking to Factory
- GestureHandler
- createCfactorySource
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
- Design
- grants.test.js
- md5.js
- TightDecoder
- readiness.sh
- RFB
- agent-tools.test.js
- desktop-routes.test.js
- eyes
- ollama-standup.js
- lifecycle.js
- Socket
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- open
- Intent: run a Claude terminal from the call, and show it
- meeting.js
- agent-endpoint.test.js
- Intent: run RFactory in the factory cluster like the other Factory services
- desktop.test.js
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- github-read.js
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Voice shortcut "Factory, what's next?" (#111)
- bootstrap-secrets.test.sh
- effects.js
- Intent: Meeting agent web app for the Factories
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- portraits
- index.js
- source-guard.test.js
- github-web.test.js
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
- Intent: Count quoted sentences in spoken answers
- assert-signature-location.sh
- openai-responses.test.js
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- gitlab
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
- createMeetings
- projectId
- check-egress.sh
- uncertain
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- callevents.js
- Intent: redact credentials that wrap across log lines
- ref_node_fs
- Steps
- Keyboard
- Plan: cleanup day for the p620 RFactory pod leftovers
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- scope.js
- blocked
- avatars.test.js
- Design
- profile.test.js
- Design
- share-desktop.test.js
- Design
- protocol.test.js
- loadRoles
- items.test.js
- Design
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- ref_node_http
- Design
- `e2e-*` cleanup operator runbook
- reads.js
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Steps
- Steps
- k14 results: agent workspace desktops on k3d with KubeVirt
- Node
- Spec: One test-stage watch per project call
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Approve Jira follow-ups through the existing action manager
- Steps
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- readme.test.js
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- loadScope
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- Plan: Show Factory's readiness on the project call page
- openai-responses.js
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- Plan: RFactory README and feature list (slice 1)
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- cap
- Plan: Publish approved standup notes through a pull request
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- Intent: in-call agents, the model with live tools, provider chosen per call
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- Spec: RFactory README and feature list (slice 1)
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- inflator.js
- current
- handleCall
- scope.test.js
- pod.test.js
- createProxy
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- actions.js
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- ref_node_crypto
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- Intent: removal script and operator runbook for `e2e-*` cleanup
- scoped
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- stun.test.js
- a
- spoken
- Intent: the first question after the bot joins is heard in Meet captions mode
- Intent: Show Factory's readiness on the project call page
- fill_window
- boundedJson
- @rfactory/core
- Design
- Plan: enforce an egress limit for the RFactory pod
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Intent: Turn standup follow-ups into approved Jira changes
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- loadInvestigations
- speech.test.js
- validNumber
- Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Spec: the bot hears in audio mode, and joins Meet on the first try
- Spec: Approved Jira follow-ups from call notes
- makeTable
- start

## God Nodes (most connected - your core abstractions)
1. `RFB` - 103 edges
2. `makeRedactor()` - 58 edges
3. `createCallManager()` - 51 edges
4. `loadScope()` - 50 edges
5. `createApp()` - 48 edges
6. `createLifecycle()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `Steps` - 38 edges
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
- `Proposed outcome` --references--> `compareAfter()`  [INFERRED]
  intent/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js

## Import Cycles
- None detected.

## Communities (351 total, 37 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (50): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+42 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (17): renderFooter(), actionShim(), ALPHA, assert, base, BETA, card(), Node (+9 more)

### Community 2 - "rfb.js"
Cohesion: 0.06
Nodes (18): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, _buildExtendedClipboardFlags() (+10 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (16): assert, CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createCfactorySource }, { createGrantManager }, { createInvestigationManager }, { EventEmitter } (+8 more)

### Community 4 - "join"
Cohesion: 0.08
Nodes (29): heard(), join(), Candidate causes, and what the code says, How a caption becomes a question today, Problem, Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test (+21 more)

### Community 5 - "cli.test.js"
Cohesion: 0.09
Nodes (15): assert, CLI, { destinationHash, claudeHash }, dir, env, { EventEmitter }, { execFile }, fs (+7 more)

### Community 6 - "claude-cli.js"
Cohesion: 0.10
Nodes (19): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS (+11 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (40): nonce(), createLifecycle(), accept(), allowAccept(), attachAgent(), boot(), callAttach(), cancel() (+32 more)

### Community 8 - "createGrantManager"
Cohesion: 0.25
Nodes (18): binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant(), finishGrant() (+10 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.12
Nodes (22): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+14 more)

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.18
Nodes (11): Branches and worktrees, Corrections to the approved spec, Deviations, Landing record (2026-11-24), Lead steps, in order, Plan: run RFactory in the factory cluster, Rollback, Steps (+3 more)

### Community 11 - "desktop-ui.test.js"
Cohesion: 0.14
Nodes (19): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+11 more)

### Community 12 - "guard.test.js"
Cohesion: 0.06
Nodes (51): binding(), cidrFamily(), command(), createApi(), get(), createGuard(), apply(), counters() (+43 more)

### Community 13 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (19): agentSetup(), assert, baseConfig(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient }, { encode: enc, createDecoder: dec, encode }, { EventEmitter } (+11 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.11
Nodes (19): actionVisible(), action, { actionVisible }, atom(), { CARD_KEY }, invoke(), descriptions, freshness (+11 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.11
Nodes (22): assert, { build, hashOf, compare, compareAfter, main, takeInventory }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake() (+14 more)

### Community 17 - "redact.js"
Cohesion: 0.15
Nodes (23): base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans() (+15 more)

### Community 18 - "runner.js"
Cohesion: 0.11
Nodes (23): clearInterval(), createK8s(), { bridgeViewOnly }, clientStatus(), createHandler(), { createK8s }, { createLifecycle }, createUpgrade() (+15 more)

### Community 19 - "avatar-renderer.test.js"
Cohesion: 0.12
Nodes (10): source, commit, path, repo, assert, { buildRendererSource }, { chromium }, fs (+2 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (30): assert, boardData, { createApp, makeLogin }, fakeBrain, fs, GH_KEYS, ghItems, { handleCall } (+22 more)

### Community 21 - "destination.js"
Cohesion: 0.11
Nodes (19): checkClaudeModel(), { createHash }, destinationHash(), fs, path, createBrain(), turn(), { destinationHash } (+11 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.12
Nodes (12): installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt(), approvedM01 (+4 more)

### Community 23 - "Profiles"
Cohesion: 0.17
Nodes (5): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }

### Community 24 - "github.test.js"
Cohesion: 0.09
Nodes (17): { Client }, { execFile }, { promisify }, READ_TOOLS, RECORDED, { StdioClientTransport }, assert, conn() (+9 more)

### Community 25 - "agents.test.js"
Cohesion: 0.08
Nodes (21): Plan decisions (new here; the owner approves them with this plan), agents, assert, cards, { Client }, compose(), { createApp, composeAgents, composeWrites, refuseKeyEnv }, fs (+13 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.12
Nodes (18): checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, { reviewCard, ACTIVE }, sentence(), toMarkdown() (+10 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.12
Nodes (25): ageOf(), approveClaude(), causes(), { checkFacts }, { connect }, { createBrain }, { createCfactorySource }, { createClaudeBrain, ARGV: CLAUDE_ARGV } (+17 more)

### Community 28 - "createCallManager"
Cohesion: 0.13
Nodes (42): projectProviders(), Deviations (Codex review of the approved plan, 2026-11-17), Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+34 more)

### Community 29 - "toModel"
Cohesion: 0.09
Nodes (32): tools(), toModel(), ask(), fetch(), raw(), web(), Problem, Decisions carried over from the approved spec (+24 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.12
Nodes (14): assert, { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main }, { EventEmitter }, fs, { hashOf, takeInventory, main: inventoryMain }, makeHarness(), makeWorld(), nodePath (+6 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (30): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+22 more)

### Community 32 - "makeRedactor"
Cohesion: 0.13
Nodes (26): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+18 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.08
Nodes (20): assert, fs, path, root, test, assert, { makeRedactor }, test (+12 more)

### Community 34 - "hearing.test.js"
Cohesion: 0.25
Nodes (8): assert, { createHearing }, fakeClock(), headlineRequests, noteRequests, setup(), test, unchanged

### Community 35 - "Steps"
Cohesion: 0.18
Nodes (10): event(), exec(), Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Steps (+2 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.09
Nodes (18): createLookups(), FACTORY, GITHUB, JIRA, { mapCard }, specs, { STATES }, validate() (+10 more)

### Community 37 - "Design"
Cohesion: 0.14
Nodes (13): A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design (+5 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (33): deflate(), deflateEnd(), deflateInit(), deflateInit2(), deflateReset(), deflateResetKeep(), deflateSetDictionary(), DeflateState() (+25 more)

### Community 40 - "cfactory-write.test.js"
Cohesion: 0.10
Nodes (16): assert, bareBlocked, bareStarted, before, card, { createCfactoryWriter, createNotesPublicationSink }, { createHash }, fs (+8 more)

### Community 41 - "gitlab.js"
Cohesion: 0.15
Nodes (12): { boundedJson, validNumber }, createGitlabSource(), LIST_QUERY, { mapGitlab }, { validGitlabProject }, project(), assert, { createGitlabSource } (+4 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.10
Nodes (19): assert, beats(), CHECKS, fs, http, INPUT, { join }, LIB (+11 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (23): app(), assert, BIN, cli(), run(), signedIn(), start(), { createApp } (+15 more)

### Community 44 - "cfactory.js"
Cohesion: 0.10
Nodes (21): COLUMNS, projectBoard(), { repositoryOf }, STAGES, { Client }, repositoryOf(), STATE, { StreamableHTTPClientTransport } (+13 more)

### Community 45 - "state"
Cohesion: 0.06
Nodes (49): idle(), captions(), releaseAttempt(), code(), number(), bash(), Decisions (approved intent and spec), Deviations (+41 more)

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
Cohesion: 0.11
Nodes (12): { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport }, assert, { Client }, { createLookupEndpoint }, { DESKTOP }, http (+4 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.13
Nodes (32): build(), canon(), codes(), compare(), { createCfactorySource }, { createHash }, factoryObservations(), facts() (+24 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.14
Nodes (10): botName(), path, run(), assert, { EventEmitter }, fs, os, path (+2 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (45): ACTION_HEADERS, ago(), clear(), clock(), decide(), el(), fill(), grantRefresh (+37 more)

### Community 53 - "tts.test.js"
Cohesion: 0.13
Nodes (15): assert, { createTts }, { EventEmitter }, fs, os, { PassThrough }, path, test (+7 more)

### Community 54 - "createInvestigationManager"
Cohesion: 0.07
Nodes (63): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+55 more)

### Community 55 - "createShareManager"
Cohesion: 0.12
Nodes (34): safe(), createShareManager(), approve(), cleanup(), close(), emit(), endCall(), expire() (+26 more)

### Community 56 - "handleConnect"
Cohesion: 0.22
Nodes (16): checkedAddresses(), addresses(), answerDns(), handleConnect(), handleForward(), serve(), drain(), inRange() (+8 more)

### Community 57 - "protocol.js"
Cohesion: 0.13
Nodes (26): label(), stopShare(), board(), boolean(), columns, count(), hosts(), identity (+18 more)

### Community 58 - "hashLink"
Cohesion: 0.21
Nodes (13): hashLink(), fakeClock(), finishSpeech(), flush(), lookupCall(), pairingCall(), request(), settle() (+5 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (18): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+10 more)

### Community 60 - "proxy.js"
Cohesion: 0.19
Nodes (11): addressBits(), BASE_PROTECTED, crypto, dgram, dnsReply(), fs, http, ipv6Bytes() (+3 more)

### Community 61 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+5 more)

### Community 62 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.15
Nodes (13): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, Evidence, Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card` (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.14
Nodes (13): dependencies, @rfactory/core, devDependencies, playwright-core, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.17
Nodes (13): createReaper(), leaseStale(), tick(), fs, main(), assert, { createReaper }, fake() (+5 more)

### Community 66 - "createRecord"
Cohesion: 0.12
Nodes (22): revalidate(), action(), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests (+14 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "takeInventory"
Cohesion: 0.10
Nodes (26): compareAfter(), takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Done when, Evidence (+18 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.10
Nodes (10): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), { makeRedactor }, reply() (+2 more)

### Community 70 - "agent/call.js"
Cohesion: 0.06
Nodes (35): createCallWorker(), { createShare, callLaunchArgs }, fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS } (+27 more)

### Community 71 - "proxy.test.js"
Cohesion: 0.13
Nodes (11): assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard, os (+3 more)

### Community 72 - "profiles.test.js"
Cohesion: 0.15
Nodes (12): admin, assert, fakeK8s(), fixture(), fs, { hkdfSync }, MASTER, os (+4 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "review.js"
Cohesion: 0.15
Nodes (17): discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES (+9 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "logging.js"
Cohesion: 0.12
Nodes (4): HextileDecoder, DataChannel, rawChannelProps, ReadyStates

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (11): assert, client(), clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net (+3 more)

### Community 78 - "checkFacts"
Cohesion: 0.05
Nodes (42): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+34 more)

### Community 80 - "refresh.js"
Cohesion: 0.18
Nodes (13): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+5 more)

### Community 81 - "Design"
Cohesion: 0.06
Nodes (32): gateway(), Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome (+24 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.15
Nodes (12): dependencies, playwright-core, @vibeconferencing/calls, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.06
Nodes (46): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+38 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (15): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+7 more)

### Community 85 - "run.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), { source }, { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor } (+4 more)

### Community 86 - "web/call.js"
Cohesion: 0.07
Nodes (29): CAPTION_WAKE, NOTE, NOTES, SELF_NAMES, WAKE, toWhisperLanguage(), WHISPER_LANGUAGES, assert (+21 more)

### Community 87 - "core/package.json"
Cohesion: 0.14
Nodes (13): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+5 more)

### Community 88 - "rfactory.js"
Cohesion: 0.19
Nodes (15): argumentsFor(), { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE, { parseArgs } (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.16
Nodes (27): run(), abandon(), afterJoin(), discardOpen(), findCaptionDismiss(), idleAvatar(), newGate(), onAudio() (+19 more)

### Community 90 - "Design"
Cohesion: 0.09
Nodes (20): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, AI disclosure, Alternatives rejected (+12 more)

### Community 91 - "Steps"
Cohesion: 0.11
Nodes (17): hashPayload(), notesHash(), Decisions carried over (approved intent and spec), Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests, Approval (2026-11-27) (+9 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.15
Nodes (11): action, events, fields(), investigation, item, readEvent(), refusalReasons, scalar() (+3 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.18
Nodes (10): dependencies, playwright-core, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "web/test/notes.test.js"
Cohesion: 0.05
Nodes (63): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), { checkNote, sentence, headline, toMarkdown, notesHash }, createNotesManager(), approve(), awaiting(), discard(), download(), edit() (+55 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.10
Nodes (20): { boundedJson }, createJiraWriter(), numericId(), { Readable }, adf, assert, binding, context (+12 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+4 more)

### Community 98 - "Steps"
Cohesion: 0.11
Nodes (30): headline(), comments(), mapCard(), buildStandup(), { FAILED, mapCard }, freshnessNote(), speakNextCards(), speakStandupHeadline() (+22 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.12
Nodes (24): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+16 more)

### Community 100 - "Websock"
Cohesion: 0.10
Nodes (4): fbUpdateRequest(), decodeUTF8(), encodeUTF8(), Websock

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
Nodes (10): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+2 more)

### Community 108 - "server.js"
Cohesion: 0.10
Nodes (40): mapJira(), Steps, Steps, 5. The web app and the page (`web/server.js`, `web/public/app.js`), What is true today (checked in this worktree), renderItem(), createReads(), composeAgents() (+32 more)

### Community 109 - "ok"
Cohesion: 0.11
Nodes (20): guestHelper(), poll(), advance(), ok(), hello(), Waking the bot, Affected users and systems, Constraints (+12 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "listen"
Cohesion: 0.09
Nodes (23): base(), listen(), Scope fields (`RFACTORY_SCOPE_FILE`), Agents (MCP), Deployment, Feature list, How the bot hears, Licence (+15 more)

### Community 112 - "meeting-browser.test.js"
Cohesion: 0.12
Nodes (16): peer(), assert, { chromium }, { createApp }, { createCallManager }, { createMeetings }, { createNotesManager }, { createRecord } (+8 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.12
Nodes (15): append(), approve(), assert, binding, create, { createActionManager }, elevationFixture(), { hashPayload } (+7 more)

### Community 115 - "vnc.test.js"
Cohesion: 0.15
Nodes (13): bridgeViewOnly(), createFilter(), assert, { createFilter, bridgeViewOnly }, { Duplex }, fbReq, run(), session (+5 more)

### Community 116 - "failed"
Cohesion: 0.07
Nodes (40): failed(), commit(), Decisions carried over (approved intent and spec), Gates, Plan: Show the CFactory board in the call, Rollback, Steps, Tests (+32 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.11
Nodes (12): assert, { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor } (+4 more)

### Community 118 - "gateway.test.js"
Cohesion: 0.13
Nodes (9): assert, base, { createGateway }, fs, { loadScope }, { makeRedactor }, os, path (+1 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "How the bot hears"
Cohesion: 0.14
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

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

### Community 127 - "client.test.js"
Cohesion: 0.14
Nodes (11): assert, { createHandler, createUpgrade }, { createRunnerClient }, { execFileSync }, fs, https, os, { PassThrough, Duplex } (+3 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "createHearing"
Cohesion: 0.12
Nodes (20): createHearing(), checkFactsDetailed(), exact(), Decisions (the approved intent and spec, including the spec's amendment), Deviations, Plan: call the bot "Factory" (with natural share phrasings, #63), Rollback, Steps (+12 more)

### Community 130 - "client.js"
Cohesion: 0.17
Nodes (10): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, connect(), handshake(), main() (+2 more)

### Community 131 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 133 - "createCfactorySource"
Cohesion: 0.39
Nodes (9): createCfactorySource(), call(), connect(), view(), freshness(), scopedCards(), withClient(), within() (+1 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.09
Nodes (29): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), ranges (+21 more)

### Community 135 - "browser.js"
Cohesion: 0.08
Nodes (5): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode

### Community 136 - "rfactory-auth.js"
Cohesion: 0.19
Nodes (11): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, logout(), { randomUUID }, readSession() (+3 more)

### Community 137 - "jira.test.js"
Cohesion: 0.11
Nodes (23): STATES, { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject() (+15 more)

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

### Community 157 - "Design"
Cohesion: 0.15
Nodes (12): 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 5. What an agent sees: the wrapper, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected, Decisions (2026-11-27) (+4 more)

### Community 158 - "grants.test.js"
Cohesion: 0.29
Nodes (6): allows(), assert, { createGrantManager, allows }, crypto, fixture(), test

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "RFB"
Cohesion: 0.06
Nodes (9): clientEncodings(), extendedPointerEvent(), keyEvent(), pointerEvent(), QEMUExtendedKeyEvent(), RFB, setDesktopSize(), xvpOp() (+1 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.13
Nodes (13): start(), createAgentTools(), agent, assert, clock, { createAgentTools }, error(), { makeRedactor } (+5 more)

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.10
Nodes (28): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+20 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "ollama-standup.js"
Cohesion: 0.16
Nodes (11): { checkFacts }, count(), fs, main(), path, { setup }, setup(), CLAIM (+3 more)

### Community 167 - "lifecycle.js"
Cohesion: 0.10
Nodes (16): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+8 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "open"
Cohesion: 0.33
Nodes (14): announce(), decideShare(), handleShare(), loadShares(), renderShare(), shareStoreOf(), validProviders(), wireProjectCall() (+6 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "meeting.js"
Cohesion: 0.29
Nodes (10): endpoint(), get(), labels, listSources(), projectLink(), questionStates, recapStates, refresh() (+2 more)

### Community 175 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (12): agents, assert, { Client }, { createAgentEndpoint }, fake, http, names, request() (+4 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "desktop.test.js"
Cohesion: 0.07
Nodes (34): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+26 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "github-read.js"
Cohesion: 0.32
Nodes (6): createGithubRead(), newest(), request(), repoUrl(), { TextDecoder }, 2. The connection: Jira Cloud's REST API, directly

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Intent: Show the Factories in the call"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.11
Nodes (15): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "effects.js"
Cohesion: 0.16
Nodes (12): deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES, 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`) (+4 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.08
Nodes (20): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+12 more)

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
Cohesion: 0.06
Nodes (42): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+34 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.18
Nodes (10): Source adapters, assert, fs, git(), guard, os, path, repo() (+2 more)

### Community 197 - "github-web.test.js"
Cohesion: 0.10
Nodes (23): connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { connect: defaultConnect }, createGithubSource() (+15 more)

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

### Community 208 - "Intent: Count quoted sentences in spoken answers"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome

### Community 210 - "openai-responses.test.js"
Cohesion: 0.12
Nodes (11): createLookupEndpoint(), answer, assert, config, { createLookupEndpoint }, { createLookups }, { destinationHash }, fixture() (+3 more)

### Community 211 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "gitlab"
Cohesion: 0.40
Nodes (5): gitlab(), Alternatives rejected, Risks, Spec: Standalone GitLab standup on the web page (slice S3 of #2), Verification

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

### Community 237 - "createMeetings"
Cohesion: 0.12
Nodes (28): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+20 more)

### Community 238 - "projectId"
Cohesion: 0.45
Nodes (10): oidc(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), failure() (+2 more)

### Community 240 - "uncertain"
Cohesion: 0.09
Nodes (22): uncertain(), Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only) (+14 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "callevents.js"
Cohesion: 0.29
Nodes (5): filter(), GREETING, HEARING, LOG_CLASSES, STATES

### Community 244 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.14
Nodes (11): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome, Decisions carried over (approved intent and spec), Deviations (+3 more)

### Community 245 - "ref_node_fs"
Cohesion: 0.06
Nodes (28): fs, os, path, fs, assert, { createK8s }, fs, http (+20 more)

### Community 246 - "Steps"
Cohesion: 0.36
Nodes (11): Steps, 4. Web server and page (`web/server.js`, `web/public/app.js`), handleAction(), loadActions(), loadPanels(), loadReview(), openPage(), renderActions() (+3 more)

### Community 247 - "Keyboard"
Cohesion: 0.09
Nodes (12): DOMKeyTable, Keyboard, codepoints, getKey(), getKeycode(), getKeysym(), _capturedElemChanged(), _captureObserver (+4 more)

### Community 248 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.20
Nodes (9): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+1 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "scope.js"
Cohesion: 0.10
Nodes (27): { checkOpenAiDestination, checkClaudeModel }, CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), { makeRedactor } (+19 more)

### Community 252 - "blocked"
Cohesion: 0.09
Nodes (21): mapGitlab(), Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome (+13 more)

### Community 253 - "avatars.test.js"
Cohesion: 0.20
Nodes (8): assert, crypto, dir, fs, ids, manifest, path, test

### Community 254 - "Design"
Cohesion: 0.25
Nodes (8): 3. The Jira adapter (new `core/src/sources/jira.js`), 4. Status rules (`core/src/items.js`, new `mapJira`), 6. What does not change, 7. Who sees what, 8. #2's spec, Decisions carried over from the approved intent, Deferred, Design

### Community 255 - "profile.test.js"
Cohesion: 0.24
Nodes (7): createProfile(), readHead(), assert, { createProfile }, KEY, setup(), { test }

### Community 256 - "Design"
Cohesion: 0.18
Nodes (10): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+2 more)

### Community 257 - "share-desktop.test.js"
Cohesion: 0.24
Nodes (7): createShareDesktop(), schedule(), stopPolling(), assert, { createShareDesktop }, setup(), test

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "protocol.test.js"
Cohesion: 0.18
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 260 - "loadRoles"
Cohesion: 0.19
Nodes (10): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+2 more)

### Community 261 - "items.test.js"
Cohesion: 0.13
Nodes (13): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), assert, gitlabScope (+5 more)

### Community 262 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Control-channel additions (an additive change to #3), Design, Order and dependencies, Proposing, approving, stopping, Risks, Spec: Show the CFactory board in the call, The constraint that shapes it (+2 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "ref_node_http"
Cohesion: 0.14
Nodes (8): http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, http, [portA, portB], state

### Community 265 - "Design"
Cohesion: 0.20
Nodes (8): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Spec: Standalone mode, with a choice of source and brain

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "reads.js"
Cohesion: 0.23
Nodes (11): C2. Shared reads (`web/reads.js`), { buildStandup, speakStandupHeadline }, bind(), listProjects(), describe(), { mapCard }, refusal(), repositoriesOf() (+3 more)

### Community 268 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 269 - "Steps"
Cohesion: 0.18
Nodes (20): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Steps, Tests, Alternatives rejected (+12 more)

### Community 270 - "Steps"
Cohesion: 0.20
Nodes (11): Decisions (2026-11-28), Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Steps, Tests, grantStatus(), pairingContext() (+3 more)

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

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
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve Jira follow-ups through the existing action manager, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 277 - "Steps"
Cohesion: 0.22
Nodes (8): setCameraRenderer(), ctx(), Steps, Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.15
Nodes (10): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests, Alternatives considered, Design, Risks (+2 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "loadScope"
Cohesion: 0.07
Nodes (36): loadScope(), listTools(), When the bot starts to hear (Meet captions), Decisions (2026-11-27), Decisions carried over from the approved spec, Decisions for this plan, Deviations from the spec (approved with this plan), Open questions (+28 more)

### Community 285 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.25
Nodes (6): Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions?, Run 2 (Chrome) against the pass criteria, Runs, Verdict: **pass**

### Community 286 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Tests

### Community 288 - "openai-responses.js"
Cohesion: 0.20
Nodes (9): checkOpenAiDestination(), { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path (+1 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.22
Nodes (9): Address Factory in a call, Avatar and shared view, Choose a listening mode, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes, RFactory user guide (+1 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "Plan: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests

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

### Community 298 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 299 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.29
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.15
Nodes (13): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Credential provisioning, Jira follow-ups, Meeting workspaces, Opt-in and `jira_write` binding, RFactory operator guide (+5 more)

### Community 302 - "Common requests during a call"
Cohesion: 0.33
Nodes (6): Common requests during a call, Proposed board changes (actions), Read-only investigation, Read-only lookup, Screen share, Standup

### Community 303 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome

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

### Community 308 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 313 - "current"
Cohesion: 0.09
Nodes (31): inScope(), Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome, Deviations (+23 more)

### Community 314 - "handleCall"
Cohesion: 0.39
Nodes (9): formatProvider(), handleCall(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderLimits(), renderNote() (+1 more)

### Community 315 - "scope.test.js"
Cohesion: 0.20
Nodes (10): assert, { destinationHash }, fixture(), fs, jiraWriteFixture(), { loadScope, resolveListen, projectProviders }, { makeRedactor }, os (+2 more)

### Community 316 - "pod.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, os, path, realPod, { spawnSync }, test

### Community 317 - "createProxy"
Cohesion: 0.39
Nodes (7): createApi(), get(), createProxy(), entryFor(), snapshot(), watch(), limiter()

### Community 318 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 319 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2), Post-merge, Review triage, Rollback, Tests

### Community 320 - "e2e-remove.js"
Cohesion: 0.12
Nodes (36): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, { createCfactorySource, boundedFetch }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+28 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "actions.js"
Cohesion: 0.22
Nodes (8): { closeEvidence }, recover(), { deriveEffects, describe }, ELEVATED_ACTIONS, FINAL, { randomUUID }, recoverActions(), { validate, hashPayload, canonical }

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "ref_node_crypto"
Cohesion: 0.32
Nodes (6): RFC-6455, attachLiveView(), { bridgeViewOnly }, crypto, wsFrame(), wsReader()

### Community 326 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Proposed outcome

### Community 327 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 328 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "stun.test.js"
Cohesion: 0.29
Nodes (4): assert, dgram, { stunProbe }, test

### Community 332 - "spoken"
Cohesion: 0.32
Nodes (7): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, firstSentences(), spoken()

### Community 333 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Proposed outcome

### Community 334 - "Intent: Show Factory's readiness on the project call page"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show Factory's readiness on the project call page, Open questions, Problem, Proposed outcome

### Community 335 - "fill_window"
Cohesion: 0.43
Nodes (8): deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), fill_window(), flush_block_only(), longest_match()

### Community 336 - "boundedJson"
Cohesion: 0.57
Nodes (7): apply(), execute(), issueMatches(), get(), request(), safeText(), boundedJson()

### Community 337 - "@rfactory/core"
Cohesion: 0.11
Nodes (10): @rfactory/core, { hashPayload }, { randomUUID }, assert, { chromium }, { createApp }, { loadRoles }, { makeRedactor } (+2 more)

### Community 338 - "Design"
Cohesion: 0.14
Nodes (13): 11. Not in this slice, 1. The switch, 2. Hearing a note, 4. The notes of a call, 6. Approving and downloading, 8. The spoken headline, 9. The record, Alternatives rejected (+5 more)

### Community 339 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests

### Community 340 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.33
Nodes (5): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Tests

### Community 343 - "loadInvestigations"
Cohesion: 0.38
Nodes (7): decided(), decideInvestigation(), handleInvestigation(), investigationStateText(), investigationStoreOf(), loadInvestigations(), renderInvestigation()

### Community 344 - "speech.test.js"
Cohesion: 0.40
Nodes (4): toSpeech(), assert, test, { toSpeech }

### Community 345 - "validNumber"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 346 - "Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.33
Nodes (5): Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Rollback

### Community 347 - "Spec: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 351 - "makeTable"
Cohesion: 0.67
Nodes (3): crc32(), makeTable(), read_buf()

### Community 352 - "start"
Cohesion: 0.50
Nodes (4): bindingFor(), startWithProviders(), viewFor(), start()

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2744 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Websock` connect `Websock` to `Cursor`, `rfb.js`, `logging.js`, `loadScope`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.07080200501253132 - nodes in this community are weakly interconnected._
- **Why does `Display` connect `Display` to `rfb.js`, `failed`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0928030303030303 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `cfactory-write.js`, `Steps`, `redact.js`, `destination.js`, `core/test/notes.test.js`, `rfactory-standup.js`, `loadScope`, `toModel`, `ref_node_assert`, `lookups.test.js`, `ollama-standup.js`, `cfactory-write.test.js`, `rfactory.test.js`, `cfactory.js`, `desktop.test.js`, `e2e-inventory.js`, `hashLink`, `scope.test.js`, `Plan: a read-only standup from one Jira project, on the page (first slice of #59)`, `e2e-remove.js`, `test cfactory.test.js`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `Design`, `openai-responses.test.js`, `run.js`, `bot run()`, `Steps`, `core/test/actions.test.js`, `server.js`, `Intent: redact credentials that wrap across log lines`, `gateway.test.js`, `Steps`, `scope.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0603921568627451 - nodes in this community are weakly interconnected._