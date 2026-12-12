# Graph Report - 60-removal-runbook  (2026-12-12)

## Corpus Check
- 425 files · ~714,239 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 5068 nodes · 9272 edges · 335 communities (297 shown, 38 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1499 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6efaf13a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- web/test/notes.test.js
- createCallManager
- takeInventory
- createLifecycle
- createGrantManager
- .off
- Plan: run RFactory in the factory cluster
- test desktop-ui.test.js
- guard.test.js
- ._handleMouse
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner runner.js
- e2e-remove.js
- test server.test.js
- cli.test.js
- avatar-state.test.js
- Profiles
- github-web.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- join
- server.js
- avatar-renderer.test.js
- share.js
- claude-cli.test.js
- ref_node_assert
- tts.test.js
- How the bot hears
- lookups.js
- createHearing
- stt-bridge.test.js
- deflate.js
- cfactory-write.js
- kyverno-scope.test.js
- verify verify.test.js
- rfactory.test.js
- listen
- state
- inflate.js
- verify net.sh
- verify profiles.sh
- Intent: removal script and operator runbook for `e2e-*` cleanup
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- e2e-remove.test.js
- createInvestigationManager
- `e2e-*` cleanup operator runbook
- handleConnect
- runner protocol.js
- kubevirt.test.js
- schedule.test.js
- proxy.js
- Design
- captions
- @rfactory/core
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- web/call.js
- cfactory-write.test.js
- test cfactory.test.js
- agent/call.js
- proxy.test.js
- profiles.test.js
- bot bot/package.json
- Steps
- trees.js
- runner k8s-lifecycle.test.js
- live-view.test.js
- createHearing
- Display
- running
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- @rfactory/core
- RFB
- core/package.json
- rfactory.js
- bot run()
- Design
- gateway.test.js
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- createShareManager
- Spec: an approved, read-only Claude investigation from the call
- Design
- el
- lookups.test.js
- Websock
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- jira.test.js
- Design
- verify lifecycle.sh
- Design
- vnc.test.js
- share.test.js
- k3d gate.sh
- ref_node_stream
- cli.test.js
- des.js
- Design
- Design
- protocol.test.js
- boundary.test.js
- checkFacts
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- desktop-routes.test.js
- Design
- verify e2e.sh
- H264Context
- k3d k11.sh
- k3d mk-tls.sh
- claude-cli.js
- verify liveview.sh
- Plan: Phase 3, act on the Factories from the call
- client.test.js
- Spec: one live test call with 5-10 team members talking to Factory
- GestureHandler
- createRecord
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
- util.js
- web/test/actions.test.js
- check-egress.test.sh
- Steps
- createActionManager
- md5.js
- TightDecoder
- readiness.sh
- Spec: call the bot "Factory"
- readme.test.js
- desktop-routes.test.js
- eyes
- scoped
- flush
- Socket
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Design
- Intent: run a Claude terminal from the call, and show it
- k14 results: agent workspace desktops on k3d with KubeVirt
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
- core/test/actions.test.js
- Intent: Meeting agent web app for the Factories
- Intent: Standalone mode, without the Factories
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
- cfactory.js
- assert-signature-location.sh
- openai-responses.test.js
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- createShare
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
- Intent: in-call agents, the model with live tools, provider chosen per call
- failure
- check-egress.sh
- observer.js
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- callevents.js
- Design
- Spec: RFactory README and feature list (slice 1)
- notes-publication.js
- Keyboard
- effects.js
- meeting-browser.test.js
- Intent: a user guide and a feature list for RFactory
- scope.js
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- loadScope
- Steps
- Plan: A face for the bot that talks when it speaks
- share-desktop.test.js
- createProxy
- Steps
- loadRoles
- ref_node_crypto
- Design
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- origin
- createCfactorySource
- meeting.js
- cfactory.js
- web/notes.js
- Steps
- createControl
- Intent: redact credentials that wrap across log lines
- Design
- Intent: see why Meet refuses the call bot, and recover from it
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Give every Factory meeting a project workspace
- Plan: enforce an egress limit for the RFactory pod
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- loadPanels
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- blocked
- Plan: Phase 0, the Linux call test
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- deflator.js
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- Plan: RFactory README and feature list (slice 1)
- Steps
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Publish approved standup notes through a pull request
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- Plan: redact credentials that wrap across log lines
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- loadShares
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- Plan: see why Meet refuses the call bot, and recover from it
- Decisions (carried from the approved intent and spec)
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- lookup-endpoint.test.js
- Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- gateway.js
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Plan: project-aware calls, slice B (writes for every project)
- actions.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- ref_node_fs
- Spec: Phase 3, act on the Factories from the call
- a
- grants.test.js
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- Spec: Establish a desktop startup latency baseline
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- createGithubRead
- makeTable
- standup.test.js
- cap
- gateway.js

## God Nodes (most connected - your core abstractions)
1. `RFB` - 103 edges
2. `makeRedactor()` - 57 edges
3. `createCallManager()` - 47 edges
4. `createLifecycle()` - 46 edges
5. `createApp()` - 44 edges
6. `loadScope()` - 40 edges
7. `createInvestigationManager()` - 38 edges
8. `Steps` - 38 edges
9. `Steps` - 37 edges
10. `run()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Risks` --references--> `failureReport()`  [INFERRED]
  spec/2026-11-26-1-zoom-guest-calls.md → bot/run.js
- `Proposed outcome` --references--> `compareAfter()`  [INFERRED]
  intent/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- `Findings this design rests on (checked 2026-11-19)` --references--> `code()`  [INFERRED]
  spec/2026-11-19-18-claude-terminals.md → core/bin/e2e-inventory.js
- ``core/tools/e2e-remove.js`` --references--> `takeInventory()`  [INFERRED]
  docs/e2e-removal-runbook.md → core/bin/e2e-inventory.js
- `Decisions carried over (approved intent and spec)` --references--> `hashPayload()`  [INFERRED]
  plan/2026-11-19-18-claude-terminals.md → core/src/actions/allowlist.js

## Import Cycles
- None detected.

## Communities (335 total, 38 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (50): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+42 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (15): renderFooter(), ALPHA, assert, base, BETA, card(), Node, notesShim() (+7 more)

### Community 2 - "rfb.js"
Cohesion: 0.06
Nodes (16): CopyRectDecoder, HextileDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings (+8 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (15): assert, CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createGrantManager }, { createInvestigationManager }, { EventEmitter }, fs (+7 more)

### Community 4 - "web/test/notes.test.js"
Cohesion: 0.13
Nodes (16): approveFor(), assert, { createHash }, { createNotesManager }, KEYS, { loadRoles }, { makeRedactor }, noteIds() (+8 more)

### Community 5 - "createCallManager"
Cohesion: 0.16
Nodes (32): Steps, Steps, createCallManager(), addressed(), answer(), armQuiet(), askMeeting(), audio() (+24 more)

### Community 6 - "takeInventory"
Cohesion: 0.09
Nodes (29): compareAfter(), factoryObservations(), takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), phase() (+21 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (39): 8. Problems we hit, createLifecycle(), accept(), allowAccept(), attachAgent(), boot(), callAttach(), cancel() (+31 more)

### Community 8 - "createGrantManager"
Cohesion: 0.23
Nodes (20): allows(), binding(), createGrantManager(), check(), clearCode(), clearGrant(), emit(), endCall() (+12 more)

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.18
Nodes (11): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Lead steps, in order, Plan: run RFactory in the factory cluster, Rollback, Steps (+3 more)

### Community 11 - "test desktop-ui.test.js"
Cohesion: 0.09
Nodes (21): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+13 more)

### Community 12 - "guard.test.js"
Cohesion: 0.06
Nodes (51): binding(), cidrFamily(), command(), createApi(), get(), createGuard(), apply(), counters() (+43 more)

### Community 13 - "._handleMouse"
Cohesion: 0.15
Nodes (5): extendedPointerEvent(), keyEvent(), pointerEvent(), QEMUExtendedKeyEvent(), clientToElement()

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (19): agentSetup(), assert, baseConfig(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient }, { encode: enc, createDecoder: dec, encode }, { EventEmitter } (+11 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.07
Nodes (28): action, atom(), { CARD_KEY }, createAgentTools(), invoke(), descriptions, freshness, investigation (+20 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.12
Nodes (22): assert, { build, hashOf, compare, compareAfter, main, takeInventory }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake() (+14 more)

### Community 17 - "makeRedactor"
Cohesion: 0.13
Nodes (26): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), makeRedactor() (+18 more)

### Community 18 - "runner runner.js"
Cohesion: 0.06
Nodes (36): clearInterval(), createK8s(), fs, assert, { createK8s }, fs, http, { inClusterConfig } (+28 more)

### Community 19 - "e2e-remove.js"
Cohesion: 0.12
Nodes (36): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, { createCfactorySource, boundedFetch }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+28 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (29): assert, boardData, { createApp, makeLogin }, fakeBrain, fs, GH_KEYS, ghItems, { handleCall } (+21 more)

### Community 21 - "cli.test.js"
Cohesion: 0.11
Nodes (20): checkClaudeModel(), { createHash }, destinationHash(), fs, path, resolveDestination(), createBrain(), turn() (+12 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.10
Nodes (15): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), { source }, stateFactory(), createState() (+7 more)

### Community 24 - "github-web.test.js"
Cohesion: 0.05
Nodes (39): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+31 more)

### Community 25 - "agents.test.js"
Cohesion: 0.09
Nodes (20): composeAgents(), agents, assert, cards, { Client }, compose(), { createApp, composeAgents, composeWrites, refuseKeyEnv }, fs (+12 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.13
Nodes (20): hashPayload(), checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, notesHash(), { reviewCard, ACTIVE } (+12 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.07
Nodes (35): { checkFacts }, count(), fs, main(), path, { setup }, ageOf(), approveClaude() (+27 more)

### Community 28 - "join"
Cohesion: 0.07
Nodes (29): join(), pull(), Captions vs own transcription, Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), Intent: the first question after the bot joins is heard in Meet captions mode (+21 more)

### Community 29 - "server.js"
Cohesion: 0.09
Nodes (42): Steps, Steps, @rfactory/core, append(), { buildStandup, speakStandupHeadline }, createReads(), bind(), listProjects() (+34 more)

### Community 30 - "avatar-renderer.test.js"
Cohesion: 0.08
Nodes (18): assert, { buildRendererSource }, { chromium }, fs, path, test, connect(), handshake() (+10 more)

### Community 31 - "share.js"
Cohesion: 0.14
Nodes (13): { randomBytes }, { viewerRoute, URL_BOARD, ORIGIN }, assert, board(), browser, column(), open(), { test } (+5 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (26): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+18 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.06
Nodes (30): toSpeech(), assert, { checkFacts, checkFactsDetailed }, snapshot, test, assert, fs, path (+22 more)

### Community 34 - "tts.test.js"
Cohesion: 0.12
Nodes (15): assert, { createTts }, { EventEmitter }, fs, os, { PassThrough }, path, test (+7 more)

### Community 35 - "How the bot hears"
Cohesion: 0.14
Nodes (13): Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback, Web server environment variables (+5 more)

### Community 36 - "lookups.js"
Cohesion: 0.15
Nodes (11): FACTORY, GITHUB, JIRA, { mapCard }, specs, { STATES }, validate(), { validPath, validNumber } (+3 more)

### Community 37 - "createHearing"
Cohesion: 0.09
Nodes (22): CAPTION_WAKE, createHearing(), heard(), NOTE, NOTES, SELF_NAMES, WAKE, assert (+14 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (13): installSttBridge(), assert, event(), fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender (+5 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (39): deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd(), deflateInit() (+31 more)

### Community 40 - "cfactory-write.js"
Cohesion: 0.13
Nodes (21): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+13 more)

### Community 41 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.10
Nodes (19): assert, beats(), CHECKS, fs, http, INPUT, { join }, LIB (+11 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (23): app(), assert, BIN, cli(), run(), signedIn(), start(), { createApp } (+15 more)

### Community 44 - "listen"
Cohesion: 0.08
Nodes (24): base(), listen(), Scope fields (`RFACTORY_SCOPE_FILE`), Agents (MCP), Deployment, Feature list, How the bot hears, Jira (+16 more)

### Community 45 - "state"
Cohesion: 0.06
Nodes (50): idle(), code(), action(), web(), bash(), Waves, Steps, Decisions (approved intent and spec) (+42 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (24): adler32(), inflate_fast(), fixedtables(), inflate(), inflateInit2(), inflateReset(), inflateReset2(), inflateResetKeep() (+16 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (17): BP, connect(), deadline_left(), hello(), mk_target(), mkp(), NIP, node_ip() (+9 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.23
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 50 - "e2e-inventory.js"
Cohesion: 0.14
Nodes (31): build(), canon(), codes(), compare(), { createCfactorySource }, { createHash }, facts(), fail() (+23 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.08
Nodes (20): { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor }, os, path (+12 more)

### Community 52 - "app.js"
Cohesion: 0.09
Nodes (28): ACTION_HEADERS, grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf(), investigationStores, loadInvestigations() (+20 more)

### Community 53 - "e2e-remove.test.js"
Cohesion: 0.12
Nodes (14): assert, { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main }, { EventEmitter }, fs, { hashOf, takeInventory, main: inventoryMain }, makeHarness(), makeWorld(), nodePath (+6 more)

### Community 54 - "createInvestigationManager"
Cohesion: 0.07
Nodes (63): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+55 more)

### Community 55 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 56 - "handleConnect"
Cohesion: 0.22
Nodes (16): checkedAddresses(), addresses(), answerDns(), handleConnect(), handleForward(), serve(), drain(), inRange() (+8 more)

### Community 57 - "runner protocol.js"
Cohesion: 0.13
Nodes (21): nonce(), { buildPolicy }, { createDecoder, tag, encode, LANGUAGE }, crypto, net, { nonce: newNonce }, { StringDecoder }, board() (+13 more)

### Community 58 - "kubevirt.test.js"
Cohesion: 0.13
Nodes (13): octets(), parseCmdline(), assert, { createAgent }, { createCallWorker }, { createControl }, { dial }, { encode, createDecoder } (+5 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (19): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+11 more)

### Community 60 - "proxy.js"
Cohesion: 0.19
Nodes (11): addressBits(), BASE_PROTECTED, crypto, dgram, dnsReply(), fs, http, ipv6Bytes() (+3 more)

### Community 61 - "Design"
Cohesion: 0.17
Nodes (15): label(), stopShare(), hosts(), Decisions carried over from the approved spec, Deviations from the spec (for approval with this plan), Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3) (+7 more)

### Community 62 - "captions"
Cohesion: 0.11
Nodes (22): afterJoin(), captions(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: the first question after the bot joins is heard in Meet captions mode, Rollback, Steps (+14 more)

### Community 63 - "@rfactory/core"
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
Nodes (14): createPublications(), canRead(), confirm(), destination(), eligible(), list(), preview(), reconcile() (+6 more)

### Community 67 - "web/call.js"
Cohesion: 0.09
Nodes (31): projectProviders(), BOT_CMD, { buildStandup, speakStandupHeadline }, { checkClaudeModel }, { checkFacts, checkFactsDetailed }, announceProvider(), emitLimits(), lookupAnswer() (+23 more)

### Community 68 - "cfactory-write.test.js"
Cohesion: 0.10
Nodes (16): assert, bareBlocked, bareStarted, before, card, { createCfactoryWriter, createNotesPublicationSink }, { createHash }, fs (+8 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.11
Nodes (10): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), { makeRedactor }, reply() (+2 more)

### Community 70 - "agent/call.js"
Cohesion: 0.15
Nodes (14): createCallWorker(), { createShare, callLaunchArgs }, fs, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS }, { EventEmitter } (+6 more)

### Community 71 - "proxy.test.js"
Cohesion: 0.13
Nodes (11): assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard, os (+3 more)

### Community 72 - "profiles.test.js"
Cohesion: 0.15
Nodes (12): admin, assert, fakeK8s(), fixture(), fs, { hkdfSync }, MASTER, os (+4 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "Steps"
Cohesion: 0.16
Nodes (16): discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES (+8 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "runner k8s-lifecycle.test.js"
Cohesion: 0.19
Nodes (9): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+1 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (11): assert, client(), clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net (+3 more)

### Community 78 - "createHearing"
Cohesion: 0.07
Nodes (35): guestHelper(), checkFactsDetailed(), hello(), exact(), Waking the bot, Affected users and systems, Constraints, Decisions (2026-11-28) (+27 more)

### Community 80 - "running"
Cohesion: 0.06
Nodes (46): headline(), projectBoard(), inScope(), mapCard(), repositoryOf(), buildStandup(), source(), Steps (+38 more)

### Community 81 - "Design"
Cohesion: 0.06
Nodes (32): gateway(), Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome (+24 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.15
Nodes (12): dependencies, playwright-core, @vibeconferencing/calls, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.06
Nodes (44): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+36 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (17): poll(), advance(), assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined() (+9 more)

### Community 85 - "@rfactory/core"
Cohesion: 0.16
Nodes (12): approve(), assert, binding, callOf(), { createShareManager }, { loadRoles }, { makeRedactor }, projectView() (+4 more)

### Community 86 - "RFB"
Cohesion: 0.06
Nodes (5): clientEncodings(), enableContinuousUpdates(), RFB, setDesktopSize(), xvpOp()

### Community 87 - "core/package.json"
Cohesion: 0.10
Nodes (17): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+9 more)

### Community 88 - "rfactory.js"
Cohesion: 0.19
Nodes (15): argumentsFor(), { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE, { parseArgs } (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.16
Nodes (27): run(), abandon(), discardOpen(), failureReport(), findCaptionDismiss(), idleAvatar(), newGate(), onAudio() (+19 more)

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

### Community 95 - "createShareManager"
Cohesion: 0.31
Nodes (19): createShareManager(), approve(), cleanup(), close(), emit(), endCall(), expire(), frameFor() (+11 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+4 more)

### Community 98 - "el"
Cohesion: 0.27
Nodes (12): ago(), clear(), el(), fill(), loadReviewCard(), render(), renderReview(), renderReviewCard() (+4 more)

### Community 99 - "lookups.test.js"
Cohesion: 0.14
Nodes (9): createLookups(), assert, card, { createCfactorySource }, { createGithubRead, validPath, repoUrl }, { createLookups, FACTORY, GITHUB, JIRA, validate }, lookup(), { makeRedactor } (+1 more)

### Community 100 - "Websock"
Cohesion: 0.10
Nodes (6): clientFence(), fbUpdateRequest(), pixelFormat(), decodeUTF8(), encodeUTF8(), Websock

### Community 101 - "k3d k14-env.sh"
Cohesion: 0.44
Nodes (9): app_sync(), argo(), desktops(), env_of(), kc(), kubectl(), runner_restart(), k14-env.sh script (+1 more)

### Community 102 - "verify handover.sh"
Cohesion: 0.42
Nodes (8): fixture_reached(), hits(), open_page(), page_loaded(), session_of(), handover.sh script, trap_page(), wait_attached()

### Community 103 - "Intent: project-aware calls"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: project-aware calls, Open questions, Problem, Proposed outcome

### Community 104 - "jira.test.js"
Cohesion: 0.18
Nodes (9): assert, base64, { createJiraSource, createJiraRead }, issue(), rows(), scope, start(), test (+1 more)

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

### Community 109 - "share.test.js"
Cohesion: 0.18
Nodes (8): assert, browser, { createShare, titleFor, callLaunchArgs, installCaptureGuard }, http, pick(), { test }, { URL_BOARD }, titleFor()

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "ref_node_stream"
Cohesion: 0.17
Nodes (10): assert, { createVmSpawn }, { Duplex }, { test }, createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough } (+2 more)

### Community 112 - "cli.test.js"
Cohesion: 0.09
Nodes (15): assert, CLI, { destinationHash, claudeHash }, dir, env, { EventEmitter }, { execFile }, fs (+7 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "Design"
Cohesion: 0.13
Nodes (14): 11. Not in this slice, 1. The switch, 2. Hearing a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline, 9. The record (+6 more)

### Community 115 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Answers to the intent's open questions, Design, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network, Persistent profiles (+3 more)

### Community 116 - "protocol.test.js"
Cohesion: 0.18
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 117 - "boundary.test.js"
Cohesion: 0.11
Nodes (12): assert, { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor } (+4 more)

### Community 118 - "checkFacts"
Cohesion: 0.07
Nodes (35): checkFacts(), summarise(), toModel(), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps (+27 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "desktop-routes.test.js"
Cohesion: 0.18
Nodes (9): assert, { createApp }, { createDesktop }, grant, { loadRoles }, { makeRedactor }, open, roles (+1 more)

### Community 122 - "Design"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), Verification (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "H264Context"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

### Community 125 - "k3d k11.sh"
Cohesion: 0.50
Nodes (4): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "claude-cli.js"
Cohesion: 0.12
Nodes (16): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS (+8 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "Plan: Phase 3, act on the Factories from the call"
Cohesion: 0.33
Nodes (5): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests

### Community 130 - "client.test.js"
Cohesion: 0.10
Nodes (16): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, assert, { createHandler, createUpgrade }, { createRunnerClient } (+8 more)

### Community 131 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 133 - "createRecord"
Cohesion: 0.21
Nodes (13): Decisions carried over (approved intent and spec), Gates, Plan: Show the CFactory board in the call, Rollback, Steps, Tests, createRecord(), files() (+5 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.06
Nodes (42): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+34 more)

### Community 135 - "browser.js"
Cohesion: 0.06
Nodes (8): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode, DataChannel, rawChannelProps, ReadyStates

### Community 136 - "rfactory-auth.js"
Cohesion: 0.20
Nodes (10): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, logout(), { randomUUID }, saveSession() (+2 more)

### Community 137 - "jira.test.js"
Cohesion: 0.20
Nodes (15): mapJira(), STATES, { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues() (+7 more)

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

### Community 154 - "util.js"
Cohesion: 0.11
Nodes (10): DOMKeyTable, codepoints, getKey(), getKeycode(), getKeysym(), _capturedElemChanged(), _captureObserver, _captureProxy() (+2 more)

### Community 155 - "web/test/actions.test.js"
Cohesion: 0.12
Nodes (12): approve(), assert, binding, create, { createActionManager }, { hashPayload }, { loadRoles }, { makeRedactor } (+4 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.27
Nodes (9): calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), PATH, run() (+1 more)

### Community 157 - "Steps"
Cohesion: 0.11
Nodes (22): commit(), Deviations, C5. Tools and wrapper (`web/agent-tools.js`), 1. Keys and the scope file (decisions 1, 8), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines (+14 more)

### Community 158 - "createActionManager"
Cohesion: 0.29
Nodes (16): createActionManager(), approve(), emit(), endCall(), expire(), finish(), list(), live() (+8 more)

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 163 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.17
Nodes (19): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+11 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "scoped"
Cohesion: 0.24
Nodes (15): decide(), decided(), decideInvestigation(), decideShare(), loadReview(), localTime(), renderAction(), run() (+7 more)

### Community 167 - "flush"
Cohesion: 0.27
Nodes (10): fakeClock(), finishSpeech(), flush(), lookupCall(), pairingCall(), request(), settle(), setup() (+2 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "Design"
Cohesion: 0.13
Nodes (16): Landing record (2026-11-24), Live check results (step 12), Design, Effects are derived, not trusted, Execution: re-check, claim, record, dispatch once, Keys and switches, Pending actions and approval, Reading CFactory's results (+8 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.11
Nodes (16): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+8 more)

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
Nodes (28): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+20 more)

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

### Community 186 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "core/test/actions.test.js"
Cohesion: 0.11
Nodes (27): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+19 more)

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
Cohesion: 0.09
Nodes (25): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+17 more)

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

### Community 208 - "cfactory.js"
Cohesion: 0.22
Nodes (6): COLUMNS, { repositoryOf }, STAGES, { Client }, STATE, { StreamableHTTPClientTransport }

### Community 210 - "openai-responses.test.js"
Cohesion: 0.06
Nodes (27): checkOpenAiDestination(), { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path (+19 more)

### Community 211 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "createShare"
Cohesion: 0.47
Nodes (9): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+1 more)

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

### Community 237 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome

### Community 238 - "failure"
Cohesion: 0.41
Nodes (11): oidc(), readSession(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request() (+3 more)

### Community 240 - "observer.js"
Cohesion: 0.24
Nodes (9): MEET_GUEST, [chrome, dir], close(), controller, endWatch, fs, path, stop() (+1 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "callevents.js"
Cohesion: 0.29
Nodes (5): filter(), GREETING, HEARING, LOG_CLASSES, STATES

### Community 244 - "Design"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Spec: Standalone mode, with a choice of source and brain

### Community 245 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 246 - "notes-publication.js"
Cohesion: 0.22
Nodes (7): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, outcomes, RECORD_ERROR, STALE

### Community 248 - "effects.js"
Cohesion: 0.32
Nodes (7): deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES

### Community 249 - "meeting-browser.test.js"
Cohesion: 0.12
Nodes (16): peer(), assert, { chromium }, { createApp }, { createCallManager }, { createMeetings }, { createNotesManager }, { createRecord } (+8 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "scope.js"
Cohesion: 0.09
Nodes (22): source, commit, path, repo, { checkOpenAiDestination, checkClaudeModel }, CLAUDE, DESTINATIONS, fs (+14 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome

### Community 253 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 254 - "loadScope"
Cohesion: 0.07
Nodes (38): loadScope(), Decisions (2026-11-27), Decisions carried over from the approved spec, Decisions for this plan, Deviations from the spec (approved with this plan), Open questions, Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2), Rollback (+30 more)

### Community 255 - "Steps"
Cohesion: 0.22
Nodes (15): formatProvider(), handleCall(), handleNotes(), loadMeetings(), loadNotes(), notesStoreOf(), postNote(), renderLimits() (+7 more)

### Community 256 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.25
Nodes (7): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, Timing and "never frozen"

### Community 257 - "share-desktop.test.js"
Cohesion: 0.24
Nodes (7): createShareDesktop(), schedule(), stopPolling(), assert, { createShareDesktop }, setup(), test

### Community 258 - "createProxy"
Cohesion: 0.39
Nodes (7): createApi(), get(), createProxy(), entryFor(), snapshot(), watch(), limiter()

### Community 259 - "Steps"
Cohesion: 0.17
Nodes (12): setCameraRenderer(), revalidate(), ctx(), Steps, Steps, Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback (+4 more)

### Community 260 - "loadRoles"
Cohesion: 0.13
Nodes (15): loadRoles(), has(), rolesOf(), assert, { loadRoles }, test, Decisions carried over from the approved spec, Decisions for this plan (+7 more)

### Community 261 - "ref_node_crypto"
Cohesion: 0.25
Nodes (5): fs, LABEL, { randomUUID, hkdfSync }, { hashPayload }, { randomUUID }

### Community 262 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Control-channel additions (an additive change to #3), Design, Order and dependencies, Proposing, approving, stopping, Risks, Spec: Show the CFactory board in the call, The constraint that shapes it (+2 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "origin"
Cohesion: 0.29
Nodes (10): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+2 more)

### Community 265 - "createCfactorySource"
Cohesion: 0.36
Nodes (10): createCfactorySource(), call(), connect(), view(), comments(), freshness(), scopedCards(), withClient() (+2 more)

### Community 266 - "meeting.js"
Cohesion: 0.15
Nodes (19): endpoint(), checked(), gone(), number(), 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead) (+11 more)

### Community 267 - "cfactory.js"
Cohesion: 0.17
Nodes (12): assert, callTool(), card(), { createCfactorySource }, { encode }, { makeRedactor }, { projectBoard }, redactor (+4 more)

### Community 268 - "web/notes.js"
Cohesion: 0.25
Nodes (7): { checkNote, sentence, headline, toMarkdown, notesHash }, endCall(), startCall(), sweep(), { createPublications, repositoriesOf }, repositoriesOf(), { randomUUID }

### Community 269 - "Steps"
Cohesion: 0.18
Nodes (18): pageLeft(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest (+10 more)

### Community 270 - "createControl"
Cohesion: 0.43
Nodes (7): capText(), createControl(), applyHosts(), closePage(), page(), start(), originOf()

### Community 271 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 272 - "Design"
Cohesion: 0.20
Nodes (9): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks, Spec: project-aware calls (+1 more)

### Community 273 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: see why Meet refuses the call bot, and recover from it, Open questions, Problem, Proposed outcome

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.22
Nodes (9): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 9. Rollback (+1 more)

### Community 276 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Tests

### Community 277 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.29
Nodes (6): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Tests

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.25
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "loadPanels"
Cohesion: 0.70
Nodes (5): handleAction(), loadActions(), loadPanels(), renderActions(), storeOf()

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "blocked"
Cohesion: 0.06
Nodes (37): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+29 more)

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests, closeIntake()

### Community 288 - "deflator.js"
Cohesion: 0.36
Nodes (4): Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, inflateInit(), ZStream()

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

### Community 293 - "Steps"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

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

### Community 298 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

### Community 299 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.29
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.29
Nodes (7): Cluster deployment, Components, Meeting workspaces, RFactory operator guide, Roles, Scopes, Troubleshooting calls

### Community 302 - "Common requests during a call"
Cohesion: 0.33
Nodes (6): Common requests during a call, Proposed board changes (actions), Read-only investigation, Read-only lookup, Screen share, Standup

### Community 303 - "Plan: redact credentials that wrap across log lines"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Deviations, Plan: redact credentials that wrap across log lines, Rollback, Tests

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

### Community 308 - "loadShares"
Cohesion: 0.83
Nodes (4): handleShare(), loadShares(), renderShare(), shareStoreOf()

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 312 - "Plan: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.33
Nodes (5): Deviations, Plan: see why Meet refuses the call bot, and recover from it, Rollback, Steps, Tests

### Community 313 - "Decisions (carried from the approved intent and spec)"
Cohesion: 0.29
Nodes (6): Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Tests

### Community 314 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 315 - "lookup-endpoint.test.js"
Cohesion: 0.11
Nodes (11): assert, { Client }, { createLookupEndpoint }, { DESKTOP }, http, { StreamableHTTPClientTransport }, test, tools (+3 more)

### Community 316 - "Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest

### Community 317 - "gateway.js"
Cohesion: 0.33
Nodes (5): DESKTOP, { mapGithub, summarise, STATES }, NAMES, { origin }, SCHEMAS

### Community 318 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (5): Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 319 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 320 - "actions.js"
Cohesion: 0.33
Nodes (5): { closeEvidence }, { deriveEffects, describe }, FINAL, { randomUUID }, { validate, hashPayload, canonical }

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "ref_node_fs"
Cohesion: 0.06
Nodes (30): fs, os, path, assert, { createProfile }, KEY, { test }, fs (+22 more)

### Community 324 - "Spec: Phase 3, act on the Factories from the call"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Phase 3, act on the Factories from the call, Verification

### Community 326 - "grants.test.js"
Cohesion: 0.33
Nodes (5): assert, { createGrantManager, allows }, crypto, fixture(), test

### Community 327 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (14): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Deviations, Open questions (+6 more)

### Community 328 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.40
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "createGithubRead"
Cohesion: 0.67
Nodes (4): createGithubRead(), newest(), request(), repoUrl()

### Community 331 - "makeTable"
Cohesion: 0.67
Nodes (3): crc32(), makeTable(), read_buf()

### Community 335 - "standup.test.js"
Cohesion: 0.20
Nodes (8): { FAILED, mapCard }, speakStandupHeadline(), assert, build(), { buildStandup, speakStandupHeadline }, freshness(), { makeRedactor }, test

### Community 336 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 338 - "gateway.js"
Cohesion: 0.15
Nodes (11): FAIL, failing(), labelNames(), logins(), mapGithub(), assert, jiraScope, { mapGithub, mapJira, summarise } (+3 more)

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2569 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.07080200501253132 - nodes in this community are weakly interconnected._
- **Why does `Websock` connect `Websock` to `.off`, `rfb.js`, `RFB`, `browser.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08817204301075268 - nodes in this community are weakly interconnected._
- **Why does `Steps` connect `server.js` to `Steps`, `createRecord`, `.off`, `makeRedactor`, `agents.test.js`, `core/test/notes.test.js`, `blocked`, `Steps`, `createActionManager`, `listen`, `state`, `createInvestigationManager`, `web/call.js`, `Plan: an MCP server for agents, slice A: read RFactory with a read key`, `Steps`, `running`, `createShareManager`, `failure`, `checkFacts`, `loadScope`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05649350649350649 - nodes in this community are weakly interconnected._