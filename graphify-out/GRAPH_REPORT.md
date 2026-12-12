# Graph Report - 26-cli-approvals  (2026-12-12)

## Corpus Check
- 423 files · ~702,487 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 4996 nodes · 9092 edges · 332 communities (298 shown, 34 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1465 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bc55dd6b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- web/test/notes.test.js
- createCallManager
- claude-cli.js
- createLifecycle
- createGrantManager
- avatar-renderer.test.js
- Plan: run RFactory in the factory cluster
- test desktop-ui.test.js
- guard.test.js
- RFB
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner runner.js
- cfactory-write.js
- test server.test.js
- destination.js
- avatar-state.test.js
- scope.test.js
- github-web.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- join
- server.js
- cap
- share.js
- claude-cli.test.js
- ref_node_assert
- tts.test.js
- createHearing
- lookups.test.js
- captions
- stt-bridge.test.js
- deflate.js
- cfactory-write.test.js
- kyverno-scope.test.js
- verify verify.test.js
- rfactory.test.js
- speak
- .text
- inflate.js
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- refresh.js
- createInvestigationManager
- guard.js
- createProxy
- runner protocol.js
- cli.test.js
- schedule.test.js
- proxy.js
- Design
- agent-tools.test.js
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- loadScope
- kubevirt.test.js
- test cfactory.test.js
- agent/call.js
- proxy.test.js
- ref_node_crypto
- bot bot/package.json
- openai-responses.js
- trees.js
- runner k8s-lifecycle.test.js
- live-view.test.js
- checkFacts
- Display
- Steps
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- createShareManager
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- gateway.test.js
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- ref_node_fs
- Spec: an approved, read-only Claude investigation from the call
- Design
- el
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- Websock
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- Design
- verify lifecycle.sh
- Design
- vnc.test.js
- net.js
- k3d gate.sh
- main
- ref_node_path
- des.js
- Spec: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- @rfactory/core
- standup.test.js
- boundary.test.js
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- shell-browser.test.js
- k14 results: agent workspace desktops on k3d with KubeVirt
- verify e2e.sh
- logging.js
- k3d k11.sh
- k3d mk-tls.sh
- Plan: project-aware calls, slice B (writes for every project)
- verify liveview.sh
- How the bot hears
- client.test.js
- Spec: one live test call with 5-10 team members talking to Factory
- GestureHandler
- test/board.test.js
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
- Keyboard
- Spec: call the bot "Factory"
- check-egress.test.sh
- Design
- share.test.js
- md5.js
- TightDecoder
- readiness.sh
- createApp
- readme.test.js
- desktop-routes.js
- eyes
- scoped
- Design
- Socket
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- protocol.test.js
- Intent: run a Claude terminal from the call, and show it
- notes-publication.js
- agent-endpoint.test.js
- Intent: run RFactory in the factory cluster like the other Factory services
- desktop.test.js
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- meetings.test.js
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Intent: Review and control the Factories from the standup and the bot
- bootstrap-secrets.test.sh
- allowlist.js
- Intent: Meeting agent web app for the Factories
- Intent: Standalone mode, without the Factories
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- portraits
- index.js
- source-guard.test.js
- desktop-routes.test.js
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
- hearing.test.js
- assert-signature-location.sh
- openai-responses.test.js
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Standalone mode S1: end-to-end results (#2 step 10)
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
- failure
- check-egress.sh
- .expired
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- callevents.js
- run.js
- reads.js
- observer.js
- createClaudeBrain
- core/test/actions.test.js
- cfactory.js
- Intent: a user guide and a feature list for RFactory
- scope.js
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- Intent: in-call agents, the model with live tools, provider chosen per call
- handleCall
- Design
- share-desktop.test.js
- createShare
- Design
- loadRoles
- Plan: signed-in CLI decisions
- Spec: Show the CFactory board in the call
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- createGuard
- RFactory
- running
- Deviations from the spec revision (Codex re-check and plan review, for approval with this plan)
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Steps
- Plan: A face for the bot that talks when it speaks
- ollama-standup.js
- origin
- createCfactorySource
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Give every Factory meeting a project workspace
- ok
- Plan: Measure the desktop startup baseline
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- loadPanels
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Steps
- Plan: Phase 0, the Linux call test
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- a
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- validLink
- Intent: see why Meet refuses the call bot, and recover from it
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Intent: the first question after the bot joins is heard in Meet captions mode
- Plan: Publish approved standup notes through a pull request
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- Intent: decide on existing proposals from the signed-in CLI
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- deflator.js
- Spec: signed-in CLI decisions
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- lookup-endpoint.js
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- Spec: the bot hears in audio mode, and joins Meet on the first try
- renderNotes
- ref_node_http
- Spec: Agent workspace, a disposable desktop per call
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- Plan: Show the CFactory board in the call
- Spec: Phase 1b, a voice standup in Google Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Intent: redact credentials that wrap across log lines
- Design
- gateway.js
- grants.test.js
- Spec: Establish a desktop startup latency baseline
- compare

## God Nodes (most connected - your core abstractions)
1. `RFB` - 103 edges
2. `makeRedactor()` - 54 edges
3. `createCallManager()` - 47 edges
4. `createLifecycle()` - 46 edges
5. `createApp()` - 46 edges
6. `loadScope()` - 40 edges
7. `createInvestigationManager()` - 40 edges
8. `Steps` - 38 edges
9. `Steps` - 37 edges
10. `run()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Steps` --references--> `event()`  [INFERRED]
  plan/2026-11-21-16-own-speech-to-text.md → bot/test/stt-bridge.test.js
- `Findings this design rests on (checked 2026-11-19)` --references--> `code()`  [INFERRED]
  spec/2026-11-19-18-claude-terminals.md → core/bin/e2e-inventory.js
- `Decisions carried over (approved intent and spec)` --references--> `hashPayload()`  [INFERRED]
  plan/2026-11-19-18-claude-terminals.md → core/src/actions/allowlist.js
- `3. Tests` --references--> `createHearing()`  [INFERRED]
  spec/2026-11-26-62-bot-name-factory.md → core/src/call/hearing.js
- `Meeting workspaces` --references--> `origin()`  [INFERRED]
  docs/operator-guide.md → core/src/desktop/session.js

## Import Cycles
- None detected.

## Communities (332 total, 34 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (50): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+42 more)

### Community 1 - "app.test.js"
Cohesion: 0.08
Nodes (20): Steps, openPage(), renderFooter(), renderItem(), wireCall(), ALPHA, assert, base (+12 more)

### Community 2 - "rfb.js"
Cohesion: 0.06
Nodes (18): CopyRectDecoder, HextileDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings (+10 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (23): assert, CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createGrantManager }, { createInvestigationManager }, { EventEmitter }, fakeClock() (+15 more)

### Community 4 - "web/test/notes.test.js"
Cohesion: 0.13
Nodes (16): approveFor(), assert, { createHash }, { createNotesManager }, KEYS, { loadRoles }, { makeRedactor }, noteIds() (+8 more)

### Community 5 - "createCallManager"
Cohesion: 0.13
Nodes (43): runner(), Steps, Steps, Steps, Steps, createCallManager(), addressed(), announceProvider() (+35 more)

### Community 6 - "claude-cli.js"
Cohesion: 0.10
Nodes (19): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS (+11 more)

### Community 7 - "createLifecycle"
Cohesion: 0.11
Nodes (36): createLifecycle(), accept(), allowAccept(), attachAgent(), boot(), callAttach(), cancel(), cancelNow() (+28 more)

### Community 8 - "createGrantManager"
Cohesion: 0.23
Nodes (20): allows(), binding(), createGrantManager(), check(), clearCode(), clearGrant(), emit(), endCall() (+12 more)

### Community 9 - "avatar-renderer.test.js"
Cohesion: 0.13
Nodes (11): assert, { buildRendererSource }, { chromium }, fs, path, test, connect(), handshake() (+3 more)

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.20
Nodes (10): Branches and worktrees, Corrections to the approved spec, Deviations, Lead steps, in order, Plan: run RFactory in the factory cluster, Rollback, Steps, Tests (+2 more)

### Community 11 - "test desktop-ui.test.js"
Cohesion: 0.09
Nodes (21): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+13 more)

### Community 12 - "guard.test.js"
Cohesion: 0.13
Nodes (14): assert, { buildPolicy }, cniResult(), entry, { execFileSync }, fake(), fs, https (+6 more)

### Community 13 - "RFB"
Cohesion: 0.05
Nodes (10): clientEncodings(), enableContinuousUpdates(), extendedPointerEvent(), keyEvent(), pointerEvent(), QEMUExtendedKeyEvent(), RFB, setDesktopSize() (+2 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (19): agentSetup(), assert, baseConfig(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient }, { encode: enc, createDecoder: dec, encode }, { EventEmitter } (+11 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.12
Nodes (17): action, atom(), { CARD_KEY }, invoke(), descriptions, freshness, investigation, lookup (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.11
Nodes (23): assert, { build, hashOf, compare, compareAfter, main }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake() (+15 more)

### Community 17 - "makeRedactor"
Cohesion: 0.10
Nodes (32): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), makeRedactor() (+24 more)

### Community 18 - "runner runner.js"
Cohesion: 0.06
Nodes (37): clearInterval(), createK8s(), fs, assert, { createK8s }, fs, http, { inClusterConfig } (+29 more)

### Community 19 - "cfactory-write.js"
Cohesion: 0.14
Nodes (19): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+11 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (29): assert, boardData, { createApp, makeLogin }, fakeBrain, fs, GH_KEYS, ghItems, { handleCall } (+21 more)

### Community 21 - "destination.js"
Cohesion: 0.10
Nodes (20): checkClaudeModel(), checkOpenAiDestination(), { createHash }, destinationHash(), fs, path, resolveDestination(), turn() (+12 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.11
Nodes (14): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), { source }, stateFactory(), createState() (+6 more)

### Community 23 - "scope.test.js"
Cohesion: 0.12
Nodes (14): source, commit, path, repo, projectProviders(), assert, { destinationHash }, fixture() (+6 more)

### Community 24 - "github-web.test.js"
Cohesion: 0.05
Nodes (40): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+32 more)

### Community 25 - "agents.test.js"
Cohesion: 0.09
Nodes (20): composeAgents(), agents, assert, cards, { Client }, compose(), { createApp, composeAgents, composeWrites, refuseKeyEnv }, fs (+12 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.13
Nodes (20): hashPayload(), checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, notesHash(), { reviewCard, ACTIVE } (+12 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.13
Nodes (23): ageOf(), approveClaude(), causes(), { checkFacts }, { connect }, { createBrain }, { createCfactorySource }, { createClaudeBrain, ARGV: CLAUDE_ARGV } (+15 more)

### Community 28 - "join"
Cohesion: 0.07
Nodes (37): releaseAttempt(), code(), heard(), join(), Candidate causes, and what the code says, How a caption becomes a question today, Problem, Steps (+29 more)

### Community 29 - "server.js"
Cohesion: 0.09
Nodes (23): cliDecisionAuthorized(), { createRemoteJWKSet, jwtVerify }, realmKeys, { cliDecisionAuthorized }, { createMeetings, meetingMember, UUID }, { createReads, refusal, describe, CARD_KEY }, { createVmSpawn, platformOf }, DESKTOP_STATIC (+15 more)

### Community 30 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 31 - "share.js"
Cohesion: 0.13
Nodes (14): nonce(), { randomBytes }, { viewerRoute, URL_BOARD, ORIGIN }, assert, board(), browser, column(), open() (+6 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (16): claudeHash(), assert, { claudeHash, checkClaudeHome }, { createClaudeBrain }, { EventEmitter }, fs, lookup, lookupBrain() (+8 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.06
Nodes (31): assert, crypto, dir, fs, ids, manifest, path, test (+23 more)

### Community 34 - "tts.test.js"
Cohesion: 0.11
Nodes (13): assert, { createTts }, { EventEmitter }, fs, os, { PassThrough }, path, test (+5 more)

### Community 35 - "createHearing"
Cohesion: 0.06
Nodes (42): guestHelper(), createHearing(), checkFactsDetailed(), exact(), Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs (+34 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.08
Nodes (23): FACTORY, GITHUB, JIRA, { mapCard }, specs, { STATES }, validate(), { validPath, validNumber } (+15 more)

### Community 37 - "captions"
Cohesion: 0.10
Nodes (23): afterJoin(), captions(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: the first question after the bot joins is heard in Meet captions mode, Rollback, Steps (+15 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (11): installSttBridge(), assert, event(), fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender (+3 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (38): deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd(), deflateInit2() (+30 more)

### Community 40 - "cfactory-write.test.js"
Cohesion: 0.10
Nodes (16): assert, bareBlocked, bareStarted, before, card, { createCfactoryWriter, createNotesPublicationSink }, { createHash }, fs (+8 more)

### Community 41 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.10
Nodes (19): assert, beats(), CHECKS, fs, http, INPUT, { join }, LIB (+11 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.08
Nodes (29): app(), assert, BIN, cli(), run(), signedIn(), start(), { createActionManager } (+21 more)

### Community 44 - "speak"
Cohesion: 0.08
Nodes (27): play(), base(), Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps, Tests (+19 more)

### Community 45 - ".text"
Cohesion: 0.07
Nodes (37): idle(), outcome(), listen(), action(), web(), bash(), Scope fields (`RFACTORY_SCOPE_FILE`), Deviations from the spec (for approval with this plan) (+29 more)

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
Cohesion: 0.17
Nodes (8): assert, { Client }, { createLookupEndpoint }, { DESKTOP }, http, { StreamableHTTPClientTransport }, test, tools

### Community 50 - "e2e-inventory.js"
Cohesion: 0.17
Nodes (22): build(), codes(), { createCfactorySource }, { createHash }, fail(), FIXED, fs, keyOf() (+14 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.14
Nodes (10): botName(), path, run(), assert, { EventEmitter }, fs, os, path (+2 more)

### Community 52 - "app.js"
Cohesion: 0.09
Nodes (32): ACTION_HEADERS, decide(), decided(), decideInvestigation(), decideShare(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE (+24 more)

### Community 53 - "refresh.js"
Cohesion: 0.17
Nodes (13): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+5 more)

### Community 54 - "createInvestigationManager"
Cohesion: 0.07
Nodes (63): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+55 more)

### Community 55 - "guard.js"
Cohesion: 0.20
Nodes (13): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, fs, https (+5 more)

### Community 56 - "createProxy"
Cohesion: 0.24
Nodes (18): checkedAddresses(), get(), createProxy(), addresses(), answerDns(), entryFor(), handleConnect(), handleForward() (+10 more)

### Community 57 - "runner protocol.js"
Cohesion: 0.27
Nodes (15): board(), boolean(), columns, count(), hosts(), identity, log(), login() (+7 more)

### Community 58 - "cli.test.js"
Cohesion: 0.09
Nodes (15): assert, CLI, { destinationHash, claudeHash }, dir, env, { EventEmitter }, { execFile }, fs (+7 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.12
Nodes (21): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+13 more)

### Community 60 - "proxy.js"
Cohesion: 0.17
Nodes (14): addressBits(), BASE_PROTECTED, crypto, dgram, dnsReply(), fs, http, inRange() (+6 more)

### Community 61 - "Design"
Cohesion: 0.14
Nodes (14): label(), 8. Problems we hit, control(), Decisions carried over from the approved spec, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step) (+6 more)

### Community 62 - "agent-tools.test.js"
Cohesion: 0.13
Nodes (13): start(), createAgentTools(), agent, assert, clock, { createAgentTools }, error(), { makeRedactor } (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.12
Nodes (16): jose, dependencies, jose, @rfactory/core, devDependencies, playwright-core, engines, node (+8 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.17
Nodes (13): createReaper(), leaseStale(), tick(), fs, main(), assert, { createReaper }, fake() (+5 more)

### Community 66 - "blocked"
Cohesion: 0.28
Nodes (17): Problem, Problem, createPublications(), blocked(), canRead(), confirm(), destination(), eligible() (+9 more)

### Community 67 - "loadScope"
Cohesion: 0.06
Nodes (43): setCameraRenderer(), loadScope(), projectBoard(), inScope(), repositoryOf(), listTools(), ctx(), Decisions carried over from the approved spec and intent (+35 more)

### Community 68 - "kubevirt.test.js"
Cohesion: 0.13
Nodes (13): octets(), parseCmdline(), assert, { createAgent }, { createCallWorker }, { createControl }, { dial }, { encode, createDecoder } (+5 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.10
Nodes (10): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), { makeRedactor }, reply() (+2 more)

### Community 70 - "agent/call.js"
Cohesion: 0.14
Nodes (15): createCallWorker(), { createShare, callLaunchArgs }, fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS } (+7 more)

### Community 71 - "proxy.test.js"
Cohesion: 0.12
Nodes (12): createApi(), assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard (+4 more)

### Community 72 - "ref_node_crypto"
Cohesion: 0.09
Nodes (17): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }, admin, assert, fakeK8s() (+9 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "openai-responses.js"
Cohesion: 0.20
Nodes (9): { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path, validTokens() (+1 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "runner k8s-lifecycle.test.js"
Cohesion: 0.10
Nodes (16): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+8 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (11): assert, client(), clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net (+3 more)

### Community 78 - "checkFacts"
Cohesion: 0.05
Nodes (44): compareAfter(), checkFacts(), CLAIM, COUNT, { summarise }, WORDS, summarise(), assert (+36 more)

### Community 80 - "Steps"
Cohesion: 0.08
Nodes (30): headline(), discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun() (+22 more)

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
Nodes (17): poll(), advance(), assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined() (+9 more)

### Community 85 - "createShareManager"
Cohesion: 0.31
Nodes (19): createShareManager(), approve(), cleanup(), close(), emit(), endCall(), expire(), frameFor() (+11 more)

### Community 86 - "web/call.js"
Cohesion: 0.07
Nodes (26): CAPTION_WAKE, NOTE, NOTES, SELF_NAMES, WAKE, BOT_CMD, { buildStandup, speakStandupHeadline }, { checkClaudeModel } (+18 more)

### Community 87 - "core/package.json"
Cohesion: 0.14
Nodes (13): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+5 more)

### Community 88 - "rfactory.js"
Cohesion: 0.19
Nodes (15): argumentsFor(), DECISIONS, { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.17
Nodes (24): run(), abandon(), discardOpen(), findCaptionDismiss(), idleAvatar(), newGate(), onAudio(), onLine() (+16 more)

### Community 90 - "Design"
Cohesion: 0.14
Nodes (13): AI disclosure, Alternatives rejected, Cost, Design, Evidence this spec rests on, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices (+5 more)

### Community 91 - "gateway.test.js"
Cohesion: 0.13
Nodes (9): assert, base, { createGateway }, fs, { loadScope }, { makeRedactor }, os, path (+1 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.13
Nodes (13): action, events, fields(), investigation, item, project, readEvent(), refusalReasons (+5 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.18
Nodes (10): dependencies, playwright-core, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.25
Nodes (18): createNotesManager(), approve(), awaiting(), discard(), download(), edit(), emit(), find() (+10 more)

### Community 95 - "ref_node_fs"
Cohesion: 0.08
Nodes (19): fs, os, path, createStt(), transcribe(), fs, assert, fs (+11 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+4 more)

### Community 98 - "el"
Cohesion: 0.24
Nodes (14): ago(), clear(), clock(), el(), fill(), loadMeetings(), loadReviewCard(), render() (+6 more)

### Community 99 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (5): Decisions (2026-11-27), Open questions, Plan: a read-only standup from one Jira project, on the page (first slice of #59), Rollback, Tests

### Community 100 - "Websock"
Cohesion: 0.11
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
Cohesion: 0.07
Nodes (39): Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Tests, { closeEvidence }, createActionManager() (+31 more)

### Community 105 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+2 more)

### Community 108 - "vnc.test.js"
Cohesion: 0.12
Nodes (19): bridgeViewOnly(), createFilter(), assert, { createFilter, bridgeViewOnly }, { Duplex }, fbReq, run(), session (+11 more)

### Community 109 - "net.js"
Cohesion: 0.27
Nodes (10): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+2 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "main"
Cohesion: 0.21
Nodes (11): Deviations from the spec (approved with this plan), Final review deviations from this plan, main(), makeLogin(), refuseJiraEnv(), createTts(), say(), fs (+3 more)

### Community 112 - "ref_node_path"
Cohesion: 0.07
Nodes (33): peer(), createRecord(), append(), files(), lastEntries(), prune(), unfinishedInvestigations(), unfinishedShares() (+25 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "Spec: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Decisions (2026-11-27), Open questions, Risks, Spec: standup notes, slice 1: dictated notes, review on the page, a Markdown download

### Community 115 - "@rfactory/core"
Cohesion: 0.13
Nodes (15): @rfactory/core, { hashPayload }, { randomUUID }, approve(), assert, binding, callOf(), { createShareManager } (+7 more)

### Community 116 - "standup.test.js"
Cohesion: 0.29
Nodes (6): assert, build(), { buildStandup, speakStandupHeadline }, freshness(), { makeRedactor }, test

### Community 117 - "boundary.test.js"
Cohesion: 0.11
Nodes (12): assert, { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor } (+4 more)

### Community 118 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.15
Nodes (12): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Open questions, Plan: an MCP server for agents, slice A: read RFactory with a read key, Plan decisions (new here; the owner approves them with this plan) (+4 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (4): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin, encodeUTF8()

### Community 121 - "shell-browser.test.js"
Cohesion: 0.18
Nodes (7): assert, { chromium }, { createApp }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 122 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.22
Nodes (9): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "logging.js"
Cohesion: 0.09
Nodes (6): H264Context, H264Decoder, H264Parser, DataChannel, rawChannelProps, ReadyStates

### Community 125 - "k3d k11.sh"
Cohesion: 0.50
Nodes (4): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "How the bot hears"
Cohesion: 0.15
Nodes (13): hello(), Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy (+5 more)

### Community 130 - "client.test.js"
Cohesion: 0.10
Nodes (16): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, assert, { createHandler, createUpgrade }, { createRunnerClient } (+8 more)

### Community 131 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 133 - "test/board.test.js"
Cohesion: 0.17
Nodes (12): assert, callTool(), card(), { createCfactorySource }, { encode }, { makeRedactor }, { projectBoard }, redactor (+4 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.10
Nodes (23): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), ranges (+15 more)

### Community 135 - "browser.js"
Cohesion: 0.08
Nodes (5): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode

### Community 136 - "rfactory-auth.js"
Cohesion: 0.18
Nodes (11): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, logout(), { randomUUID }, saveSession() (+3 more)

### Community 137 - "jira.test.js"
Cohesion: 0.12
Nodes (23): mapJira(), { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject() (+15 more)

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

### Community 154 - "Keyboard"
Cohesion: 0.09
Nodes (12): DOMKeyTable, Keyboard, codepoints, getKey(), getKeycode(), getKeysym(), _capturedElemChanged(), _captureObserver (+4 more)

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.27
Nodes (9): calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), PATH, run() (+1 more)

### Community 157 - "Design"
Cohesion: 0.15
Nodes (12): 3. Shared reads (the one control API), 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected, Decisions (2026-11-27) (+4 more)

### Community 158 - "share.test.js"
Cohesion: 0.18
Nodes (8): assert, browser, { createShare, titleFor, callLaunchArgs, installCaptureGuard }, http, pick(), { test }, { URL_BOARD }, titleFor()

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "createApp"
Cohesion: 0.29
Nodes (12): 5. The web app and the page (`web/server.js`, `web/public/app.js`), composeStandalone(), createApp(), meetingRoute(), snapshot(), meetingSnapshot(), standaloneStandup(), keepAlive() (+4 more)

### Community 163 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 164 - "desktop-routes.js"
Cohesion: 0.17
Nodes (19): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+11 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "scoped"
Cohesion: 0.40
Nodes (10): loadReview(), localTime(), run(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule() (+2 more)

### Community 167 - "Design"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Source adapters (+1 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.29
Nodes (6): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Proposed outcome

### Community 172 - "protocol.test.js"
Cohesion: 0.18
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "notes-publication.js"
Cohesion: 0.12
Nodes (14): { checkNote, sentence, headline, toMarkdown, notesHash }, endCall(), startCall(), sweep(), { createPublications, repositoriesOf }, BUSY, { createHash, randomUUID }, FORBIDDEN (+6 more)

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

### Community 180 - "meetings.test.js"
Cohesion: 0.12
Nodes (13): fs, meetingMember(), path, { randomUUID }, assert, { createMeetings, KEEP_MS }, fixture(), fs (+5 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome

### Community 182 - "ZRLEDecoder"
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Intent: Show the Factories in the call"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "allowlist.js"
Cohesion: 0.20
Nodes (15): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+7 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome

### Community 190 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome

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
Nodes (38): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+30 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 197 - "desktop-routes.test.js"
Cohesion: 0.18
Nodes (9): assert, { createApp }, { createDesktop }, grant, { loadRoles }, { makeRedactor }, open, roles (+1 more)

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

### Community 208 - "hearing.test.js"
Cohesion: 0.25
Nodes (8): assert, { createHearing }, fakeClock(), headlineRequests, noteRequests, setup(), test, unchanged

### Community 210 - "openai-responses.test.js"
Cohesion: 0.12
Nodes (13): createLookupEndpoint(), createLookups(), lookup(), answer, assert, config, { createLookupEndpoint }, { createLookups } (+5 more)

### Community 211 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Standalone mode S1: end-to-end results (#2 step 10)"
Cohesion: 0.20
Nodes (8): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass**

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
Cohesion: 0.37
Nodes (15): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+7 more)

### Community 238 - "failure"
Cohesion: 0.41
Nodes (11): oidc(), readSession(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request() (+3 more)

### Community 240 - ".expired"
Cohesion: 0.06
Nodes (34): Landing record (2026-11-24), Live check results (step 12), Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests (+26 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "callevents.js"
Cohesion: 0.29
Nodes (5): filter(), GREETING, HEARING, LOG_CLASSES, STATES

### Community 244 - "run.js"
Cohesion: 0.17
Nodes (10): { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor }, os, path (+2 more)

### Community 245 - "reads.js"
Cohesion: 0.21
Nodes (13): C2. Shared reads (`web/reads.js`), { buildStandup, speakStandupHeadline }, createReads(), bind(), listProjects(), describe(), { mapCard }, refusal() (+5 more)

### Community 246 - "observer.js"
Cohesion: 0.28
Nodes (8): [chrome, dir], close(), controller, endWatch, fs, path, stop(), stopped

### Community 247 - "createClaudeBrain"
Cohesion: 0.49
Nodes (10): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+2 more)

### Community 248 - "core/test/actions.test.js"
Cohesion: 0.13
Nodes (17): INVESTIGATION_LIMITS, deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES (+9 more)

### Community 249 - "cfactory.js"
Cohesion: 0.20
Nodes (7): COLUMNS, { repositoryOf }, STAGES, boundedFetch(), { Client }, STATE, { StreamableHTTPClientTransport }

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "scope.js"
Cohesion: 0.11
Nodes (18): { checkOpenAiDestination, checkClaudeModel }, CLAUDE, DESTINATIONS, fs, LISTEN, { makeRedactor }, name(), openAiKey() (+10 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.29
Nodes (6): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Proposed outcome

### Community 253 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 254 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome

### Community 255 - "handleCall"
Cohesion: 0.36
Nodes (8): formatProvider(), handleCall(), renderLimits(), validProviders(), wireProjectCall(), open(), refresh(), send()

### Community 256 - "Design"
Cohesion: 0.20
Nodes (9): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks, Spec: project-aware calls (+1 more)

### Community 257 - "share-desktop.test.js"
Cohesion: 0.24
Nodes (7): createShareDesktop(), schedule(), stopPolling(), assert, { createShareDesktop }, setup(), test

### Community 258 - "createShare"
Cohesion: 0.47
Nodes (9): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+1 more)

### Community 259 - "Design"
Cohesion: 0.18
Nodes (10): 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 3. Pairing code and bot display (`bot/run.js`, `bot/avatar/renderer.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+2 more)

### Community 260 - "loadRoles"
Cohesion: 0.16
Nodes (12): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+4 more)

### Community 261 - "Plan: signed-in CLI decisions"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: signed-in CLI decisions, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 262 - "Spec: Show the CFactory board in the call"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Show the CFactory board in the call, Verification

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "createGuard"
Cohesion: 0.35
Nodes (12): createApi(), get(), createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server() (+4 more)

### Community 265 - "RFactory"
Cohesion: 0.20
Nodes (10): Agents (MCP), Deployment, Feature list, How the bot hears, Jira, Licence, RFactory, Roles (+2 more)

### Community 266 - "running"
Cohesion: 0.11
Nodes (29): endpoint(), source(), Approved decisions (copied from the spec, so this plan stands alone), Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order) (+21 more)

### Community 267 - "Deviations from the spec revision (Codex re-check and plan review, for approval with this plan)"
Cohesion: 0.22
Nodes (7): findVeth(), wait(), Decisions carried over from the approved spec revision, Deviations from the spec revision (Codex re-check and plan review, for approval with this plan), Plan: desktops as KubeVirt VMs in the k3d cluster (#3, revision), Rollback, Tests

### Community 268 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests, closeIntake()

### Community 269 - "Steps"
Cohesion: 0.12
Nodes (23): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Approved spec decisions, Decisions (2026-11-28), Deviations (+15 more)

### Community 270 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.25
Nodes (7): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, Timing and "never frozen"

### Community 271 - "ollama-standup.js"
Cohesion: 0.29
Nodes (6): { checkFacts }, count(), fs, main(), path, { setup }

### Community 272 - "origin"
Cohesion: 0.27
Nodes (11): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), stopShare() (+3 more)

### Community 273 - "createCfactorySource"
Cohesion: 0.36
Nodes (10): createCfactorySource(), call(), connect(), view(), comments(), freshness(), scopedCards(), withClient() (+2 more)

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.22
Nodes (9): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 9. Rollback (+1 more)

### Community 276 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Tests

### Community 277 - "ok"
Cohesion: 0.22
Nodes (8): ok(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests

### Community 278 - "Plan: Measure the desktop startup baseline"
Cohesion: 0.40
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "loadPanels"
Cohesion: 0.36
Nodes (9): handleAction(), handleShare(), loadActions(), loadPanels(), loadShares(), renderActions(), renderShare(), shareStoreOf() (+1 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Steps"
Cohesion: 0.08
Nodes (41): tools(), toModel(), commit(), ask(), raw(), Problem, Waves, Decisions carried over from the approved spec (+33 more)

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Proposed outcome

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.20
Nodes (10): Address Factory in a call, Avatar and shared view, Choose a listening mode, CLI approvals and decisions, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes (+2 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "validLink"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 293 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: see why Meet refuses the call bot, and recover from it, Open questions, Problem, Proposed outcome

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

### Community 298 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Proposed outcome

### Community 299 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.29
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.18
Nodes (11): CLI approvals and decisions, Cluster deployment, Components, Meeting workspaces, Prerequisites and gate, RFactory operator guide, Roles, Roles, audit fields, and refusals (+3 more)

### Community 302 - "Common requests during a call"
Cohesion: 0.33
Nodes (6): Common requests during a call, Proposed board changes (actions), Read-only investigation, Read-only lookup, Screen share, Standup

### Community 303 - "Intent: decide on existing proposals from the signed-in CLI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: decide on existing proposals from the signed-in CLI, Open questions, Problem, Proposed outcome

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

### Community 308 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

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

### Community 313 - "Spec: signed-in CLI decisions"
Cohesion: 0.29
Nodes (5): Alternatives rejected, Design, Risks, Spec: signed-in CLI decisions, Verification

### Community 314 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 315 - "lookup-endpoint.js"
Cohesion: 0.15
Nodes (9): http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport } (+1 more)

### Community 316 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

### Community 317 - "Spec: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 318 - "renderNotes"
Cohesion: 0.67
Nodes (6): handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderNote(), renderNotes()

### Community 319 - "ref_node_http"
Cohesion: 0.29
Nodes (3): http, [portA, portB], state

### Community 320 - "Spec: Agent workspace, a disposable desktop per call"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Agent workspace, a disposable desktop per call, Verification

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "Plan: Show the CFactory board in the call"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Gates, Plan: Show the CFactory board in the call, Rollback, Tests

### Community 324 - "Spec: Phase 1b, a voice standup in Google Meet"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Phase 1b, a voice standup in Google Meet, Verification

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 332 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 335 - "Design"
Cohesion: 0.14
Nodes (13): 3. The Jira adapter (new `core/src/sources/jira.js`), 6. What does not change, 7. Who sees what, 8. #2's spec, Alternatives rejected, Approval (2026-11-27), Decisions carried over from the approved intent, Deferred (+5 more)

### Community 338 - "gateway.js"
Cohesion: 0.11
Nodes (17): DESKTOP, { mapGithub, summarise, STATES }, NAMES, { origin }, SCHEMAS, FAIL, failing(), labelNames() (+9 more)

### Community 340 - "grants.test.js"
Cohesion: 0.33
Nodes (5): assert, { createGrantManager, allows }, crypto, fixture(), test

### Community 341 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.40
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 342 - "compare"
Cohesion: 0.83
Nodes (4): canon(), compare(), facts(), hashOf()

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2544 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Websock` connect `Websock` to `Cursor`, `rfb.js`, `logging.js`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.07080200501253132 - nodes in this community are weakly interconnected._
- **Why does `Display` connect `Display` to `rfb.js`, `.text`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08412698412698413 - nodes in this community are weakly interconnected._
- **Why does `Steps` connect `Steps` to `createCallManager`, `running`, `Cursor`, `makeRedactor`, `agents.test.js`, `core/test/notes.test.js`, `createApp`, `speak`, `.text`, `createInvestigationManager`, `allowlist.js`, `loadScope`, `checkFacts`, `Steps`, `createShareManager`, `createActionManager`, `failure`, `ref_node_path`, `reads.js`, `Plan: an MCP server for agents, slice A: read RFactory with a read key`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05513784461152882 - nodes in this community are weakly interconnected._