# Graph Report - 60-removal-runbook  (2026-12-12)

## Corpus Check
- 425 files · ~709,072 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 10, .nix 6, .css 4)

## Summary
- 5055 nodes · 9237 edges · 324 communities (283 shown, 41 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 1494 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6c7539ff`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- web/test/notes.test.js
- createCallManager
- compareAfter
- createLifecycle
- createGrantManager
- Websock
- Plan: run RFactory in the factory cluster
- test desktop-ui.test.js
- guard.test.js
- RFB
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
- github.test.js
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- join
- server.js
- running
- share.js
- claude-cli.test.js
- ref_node_assert
- tts.test.js
- checkFactsDetailed
- lookups.test.js
- investigations.test.js
- stt-bridge.test.js
- deflate.js
- cfactory-write.test.js
- kyverno-scope.test.js
- verify verify.test.js
- rfactory.test.js
- Spec: the bot hears the call itself (its own speech-to-text)
- state
- inflate.js
- verify net.sh
- verify profiles.sh
- openai-responses.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- e2e-remove.test.js
- createInvestigationManager
- `e2e-*` cleanup operator runbook
- handleConnect
- runner protocol.js
- logging.js
- schedule.test.js
- proxy.js
- Design
- github-web.test.js
- @rfactory/core
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- Steps
- index.js
- test cfactory.test.js
- agent/call.js
- proxy.test.js
- profiles.test.js
- bot bot/package.json
- Steps
- trees.js
- runner k8s-lifecycle.test.js
- live-view.test.js
- checkFacts
- Display
- Design
- gateway
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- Design
- Design
- core/package.json
- rfactory.js
- bot run()
- Design
- gateway.test.js
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- avatar-renderer.test.js
- Spec: an approved, read-only Claude investigation from the call
- Design
- el
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- .rQwait
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- web/test/actions.test.js
- Design
- verify lifecycle.sh
- Design
- vnc.test.js
- createActionManager
- k3d gate.sh
- ref_node_stream
- meeting-browser.test.js
- des.js
- Design
- shares.test.js
- avatars.test.js
- boundary.test.js
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- shell-browser.test.js
- Intent: the first question after the bot joins is heard in Meet captions mode
- verify e2e.sh
- H264Context
- k3d k11.sh
- k3d mk-tls.sh
- H264Decoder
- verify liveview.sh
- speak
- client.test.js
- Spec: one live test call with 5-10 team members talking to Factory
- GestureHandler
- cfactory.js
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
- Spec: call the bot "Factory"
- check-egress.test.sh
- C5. Tools and wrapper (`web/agent-tools.js`)
- share.test.js
- md5.js
- TightDecoder
- readiness.sh
- Plan: A face for the bot that talks when it speaks
- readme.test.js
- desktop-routes.test.js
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
- ref_node_crypto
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
- agent.test.js
- source-guard.test.js
- ref_node_fs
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
- createHearing
- assert-signature-location.sh
- openai-responses.test.js
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Intent: Enforce an egress limit for the RFactory pod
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
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- callevents.js
- run.js
- Intent: removal script and operator runbook for `e2e-*` cleanup
- observer.js
- Keyboard
- effects.js
- ref_node_path
- Intent: a user guide and a feature list for RFactory
- web/call.js
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- 2. `core/bin/e2e-inventory.js`: the pure part (codex)
- refuseKeyEnv
- Steps
- Design
- share-desktop.test.js
- createShare
- Design
- loadRoles
- Plan: Agent workspace, a disposable desktop per call (#3)
- Design
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- events.js
- RFactory
- meeting.js
- lifecycle.js
- .expired
- Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- renderNotes
- ref_node_os
- origin
- createCfactorySource
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Give every Factory meeting a project workspace
- Plan: enforce an egress limit for the RFactory pod
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Steps
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Steps
- Plan: Phase 0, the Linux call test
- actions.js
- a
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- Plan: RFactory README and feature list (slice 1)
- Intent: see why Meet refuses the call bot, and recover from it
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- createProxy
- Plan: Publish approved standup notes through a pull request
- Desktop startup timing baseline
- RFactory operator guide
- Common requests during a call
- Plan: Review and standup from the board (#28, slice 1)
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- loadShares
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- inflator.js
- lookup-endpoint.test.js
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- ref_node_http
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Intent: redact credentials that wrap across log lines
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- gateway.js
- grants.test.js
- makeTable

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
- `3. Tests` --references--> `createHearing()`  [INFERRED]
  spec/2026-11-26-62-bot-name-factory.md → core/src/call/hearing.js

## Import Cycles
- None detected.

## Communities (324 total, 41 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (50): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+42 more)

### Community 1 - "app.test.js"
Cohesion: 0.10
Nodes (13): renderFooter(), ALPHA, assert, base, BETA, Node, notesShim(), page (+5 more)

### Community 2 - "rfb.js"
Cohesion: 0.05
Nodes (22): CopyRectDecoder, HextileDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings (+14 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (23): assert, CLAUDE_CHOICE, { createActionManager }, { createCallManager }, { createGrantManager }, { createInvestigationManager }, { EventEmitter }, fakeClock() (+15 more)

### Community 4 - "web/test/notes.test.js"
Cohesion: 0.14
Nodes (15): approveFor(), assert, { createHash }, { createNotesManager }, KEYS, { loadRoles }, { makeRedactor }, noteIds() (+7 more)

### Community 5 - "createCallManager"
Cohesion: 0.12
Nodes (44): runner(), Steps, Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+36 more)

### Community 6 - "compareAfter"
Cohesion: 0.09
Nodes (28): compareAfter(), takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), phase(), Deviations, Done when (+20 more)

### Community 7 - "createLifecycle"
Cohesion: 0.11
Nodes (37): createLifecycle(), accept(), allowAccept(), attachAgent(), boot(), callAttach(), cancel(), cancelNow() (+29 more)

### Community 8 - "createGrantManager"
Cohesion: 0.23
Nodes (20): allows(), binding(), createGrantManager(), check(), clearCode(), clearGrant(), emit(), endCall() (+12 more)

### Community 9 - "Websock"
Cohesion: 0.12
Nodes (3): Verification, encodeUTF8(), Websock

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 11 - "test desktop-ui.test.js"
Cohesion: 0.09
Nodes (21): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+13 more)

### Community 12 - "guard.test.js"
Cohesion: 0.05
Nodes (55): binding(), cidrFamily(), command(), createApi(), get(), createGuard(), apply(), counters() (+47 more)

### Community 13 - "RFB"
Cohesion: 0.06
Nodes (8): clientEncodings(), extendedPointerEvent(), keyEvent(), pointerEvent(), RFB, setDesktopSize(), xvpOp(), clientToElement()

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (19): agentSetup(), assert, baseConfig(), { createHandler, createUpgrade, inClusterConfig, main }, { createLifecycle }, { createRunnerClient }, { encode: enc, createDecoder: dec, encode }, { EventEmitter } (+11 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.07
Nodes (30): start(), action, atom(), { CARD_KEY }, createAgentTools(), invoke(), descriptions, freshness (+22 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.11
Nodes (24): assert, base(), { build, hashOf, compare, compareAfter, main, takeInventory }, clone(), endpointsOf(), { EventEmitter }, fixture(), fs (+16 more)

### Community 17 - "makeRedactor"
Cohesion: 0.08
Nodes (49): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT (+41 more)

### Community 18 - "runner runner.js"
Cohesion: 0.09
Nodes (27): clearInterval(), { bridgeViewOnly }, clientStatus(), createHandler(), { createK8s }, { createLifecycle }, createUpgrade(), crypto (+19 more)

### Community 19 - "e2e-remove.js"
Cohesion: 0.14
Nodes (29): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, { createCfactorySource, boundedFetch }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+21 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (29): assert, boardData, { createApp, makeLogin }, fakeBrain, fs, GH_KEYS, ghItems, { handleCall } (+21 more)

### Community 21 - "cli.test.js"
Cohesion: 0.05
Nodes (35): checkClaudeModel(), checkOpenAiDestination(), { createHash }, destinationHash(), fs, path, createBrain(), turn() (+27 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.11
Nodes (13): installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt(), approvedM01 (+5 more)

### Community 24 - "github.test.js"
Cohesion: 0.09
Nodes (23): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+15 more)

### Community 25 - "agents.test.js"
Cohesion: 0.09
Nodes (20): composeAgents(), agents, assert, cards, { Client }, compose(), { createApp, composeAgents, composeWrites, refuseKeyEnv }, fs (+12 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.12
Nodes (21): hashPayload(), checkNote(), closeEvidence(), { FAILED }, { hashPayload }, KINDS, notesHash(), { reviewCard, ACTIVE } (+13 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.07
Nodes (37): { checkFacts }, count(), fs, main(), path, { setup }, ageOf(), approveClaude() (+29 more)

### Community 28 - "join"
Cohesion: 0.10
Nodes (21): join(), Decisions, Deviations, Plan: the bot hears in audio mode, and joins Meet on the first try (#67, #68), Rollback, Steps, Tests, 1. Sign-in and proxy path (Decisions 1, 3, 4) (+13 more)

### Community 29 - "server.js"
Cohesion: 0.08
Nodes (43): C2. Shared reads (`web/reads.js`), Deviations from the spec (approved with this plan), Final review deviations from this plan, { buildStandup, speakStandupHeadline }, createReads(), bind(), listProjects(), describe() (+35 more)

### Community 30 - "running"
Cohesion: 0.19
Nodes (16): source(), Approved decisions (copied from the spec, so this plan stands alone), Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests (+8 more)

### Community 31 - "share.js"
Cohesion: 0.13
Nodes (14): nonce(), { randomBytes }, { viewerRoute, URL_BOARD, ORIGIN }, assert, board(), browser, column(), open() (+6 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.06
Nodes (44): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, { checkFacts }, { claudeHash, checkClaudeHome }, createClaudeBrain(), answerTurn(), checkDestination() (+36 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.07
Nodes (26): assert, { checkFacts, checkFactsDetailed }, snapshot, test, assert, fs, path, root (+18 more)

### Community 34 - "tts.test.js"
Cohesion: 0.14
Nodes (14): assert, { createTts }, { EventEmitter }, fs, os, { PassThrough }, path, test (+6 more)

### Community 35 - "checkFactsDetailed"
Cohesion: 0.07
Nodes (33): guestHelper(), checkFactsDetailed(), hello(), Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions (+25 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.08
Nodes (21): cap(), collect(), walk(), FACTORY, GITHUB, JIRA, { mapCard }, specs (+13 more)

### Community 37 - "investigations.test.js"
Cohesion: 0.12
Nodes (19): approve(), assert, binding, { createInvestigationManager }, { createRecord }, fs, { loadRoles }, { makeRedactor } (+11 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, fs, { installSttBridge }, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (39): deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd(), deflateInit() (+31 more)

### Community 40 - "cfactory-write.test.js"
Cohesion: 0.06
Nodes (37): authenticatedClient(), getClient(), invoke(), { boundedFetch }, { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+29 more)

### Community 41 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (16): assert, dir, { firstHost }, fs, path, policies, probeCidrs(), test (+8 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.10
Nodes (19): assert, beats(), CHECKS, fs, http, INPUT, { join }, LIB (+11 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (23): app(), assert, BIN, cli(), run(), signedIn(), start(), { createApp } (+15 more)

### Community 44 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.17
Nodes (11): 1. The service: `rfactory-stt`, 2. In the bot (`bot/run.js`, both deployments): cut speech, send segments, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Design, Measured on p620 (2026-11-21), Owner decisions taken with this spec (2026-11-21) (+3 more)

### Community 45 - "state"
Cohesion: 0.07
Nodes (44): idle(), releaseAttempt(), code(), listen(), web(), bash(), Decisions (approved intent and spec), Deviations (+36 more)

### Community 46 - "inflate.js"
Cohesion: 0.09
Nodes (22): adler32(), inflate_fast(), fixedtables(), inflate(), inflateInit2(), inflateReset2(), inflateSetDictionary(), InflateState() (+14 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (17): BP, connect(), deadline_left(), hello(), mk_target(), mkp(), NIP, node_ip() (+9 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.23
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "openai-responses.js"
Cohesion: 0.14
Nodes (14): { boundedJson }, { checkOpenAiDestination }, fs, instructions, { LOOKUP_LIMIT }, openAiTurn(), path, validTokens() (+6 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (29): build(), canon(), codes(), compare(), { createCfactorySource }, { createHash }, facts(), fail() (+21 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.11
Nodes (13): Steps, Pieces, botName(), path, run(), assert, { EventEmitter }, fs (+5 more)

### Community 52 - "app.js"
Cohesion: 0.09
Nodes (28): ACTION_HEADERS, grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf(), investigationStores, loadInvestigations() (+20 more)

### Community 53 - "e2e-remove.test.js"
Cohesion: 0.12
Nodes (16): assert, { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main }, { EventEmitter }, fixture(), fs, { hashOf, takeInventory }, makeHarness(), makeWorld() (+8 more)

### Community 54 - "createInvestigationManager"
Cohesion: 0.05
Nodes (89): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Decisions carried over (intent and spec, approved 2026-11-27), Open questions, Plan: an MCP server for agents, slice A: read RFactory with a read key (+81 more)

### Community 55 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (17): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification, Later Repository 21 scope-removal procedure (+9 more)

### Community 56 - "handleConnect"
Cohesion: 0.22
Nodes (16): checkedAddresses(), addresses(), answerDns(), handleConnect(), handleForward(), serve(), drain(), inRange() (+8 more)

### Community 57 - "runner protocol.js"
Cohesion: 0.16
Nodes (23): label(), stopShare(), control(), board(), boolean(), columns, count(), exact() (+15 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.12
Nodes (21): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), match(), remove(), save(), fs (+13 more)

### Community 60 - "proxy.js"
Cohesion: 0.19
Nodes (11): addressBits(), BASE_PROTECTED, crypto, dgram, dnsReply(), fs, http, ipv6Bytes() (+3 more)

### Community 61 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 62 - "github-web.test.js"
Cohesion: 0.14
Nodes (12): assert, { connect }, { createGithubSource }, dir, fs, os, path, raw (+4 more)

### Community 63 - "@rfactory/core"
Cohesion: 0.11
Nodes (16): @rfactory/core, dependencies, @rfactory/core, devDependencies, playwright-core, engines, node, playwright-core (+8 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.17
Nodes (13): createReaper(), leaseStale(), tick(), fs, main(), assert, { createReaper }, fake() (+5 more)

### Community 66 - "blocked"
Cohesion: 0.37
Nodes (14): createPublications(), blocked(), canRead(), confirm(), destination(), eligible(), list(), preview() (+6 more)

### Community 67 - "Steps"
Cohesion: 0.22
Nodes (8): setCameraRenderer(), ctx(), Steps, Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 68 - "index.js"
Cohesion: 0.09
Nodes (24): octets(), parseCmdline(), startHeartbeat(), { createCallWorker }, { createControl }, { createProfile }, { dial }, { encode, createDecoder } (+16 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.10
Nodes (12): assert, callTool(), cards, { createCfactorySource, mapCard, inScope }, invReplies(), invWith(), listTools(), { makeRedactor } (+4 more)

### Community 70 - "agent/call.js"
Cohesion: 0.14
Nodes (15): createCallWorker(), { createShare, callLaunchArgs }, fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { createCallWorker, withProxy, MEET_GUEST, TEAMS_CAPTIONS } (+7 more)

### Community 71 - "proxy.test.js"
Cohesion: 0.13
Nodes (11): assert, auth(), { createApi, createProxy, parseHello, checkedAddresses, parseDns }, entry, { EventEmitter }, fs, guard, os (+3 more)

### Community 72 - "profiles.test.js"
Cohesion: 0.12
Nodes (15): fs, LABEL, { randomUUID, hkdfSync }, admin, assert, fakeK8s(), fixture(), fs (+7 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.14
Nodes (13): dependencies, playwright-core, @vibeconferencing/calls, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "Steps"
Cohesion: 0.09
Nodes (29): headline(), discussionNote(), { FAILED }, issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun() (+21 more)

### Community 75 - "trees.js"
Cohesion: 0.16
Nodes (28): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+20 more)

### Community 76 - "runner k8s-lifecycle.test.js"
Cohesion: 0.19
Nodes (9): assert, { createDecoder }, { createLifecycle }, { createUpgrade }, { EventEmitter }, pod, setup(), Socket (+1 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.17
Nodes (10): assert, clientSession, { createApp }, fbUpdate, includes(), { loadRoles }, net, start() (+2 more)

### Community 78 - "checkFacts"
Cohesion: 0.06
Nodes (38): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+30 more)

### Community 80 - "Design"
Cohesion: 0.18
Nodes (10): 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 6. Review (`core/src/review.js`, new, pure), 8. `core/src/sources/cfactory.js`, 9. CFactory issues to file when this spec is approved (slice 2 dependencies), Alternatives rejected, Design (+2 more)

### Community 81 - "gateway"
Cohesion: 0.14
Nodes (14): gateway(), Problem, Network (replaces the approved "Network" section), Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried (+6 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.15
Nodes (12): dependencies, playwright-core, @vibeconferencing/calls, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.06
Nodes (45): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+37 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (17): poll(), advance(), assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined() (+9 more)

### Community 85 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 86 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Profiles, Risks (+4 more)

### Community 87 - "core/package.json"
Cohesion: 0.14
Nodes (13): bin, rfactory, dependencies, @modelcontextprotocol/sdk, openai, engines, node, license (+5 more)

### Community 88 - "rfactory.js"
Cohesion: 0.19
Nodes (15): argumentsFor(), { DEFAULT_URL, createClient, failure, sanitize, targetUrl }, hideToken(), human(), { login, logout, readSession }, main(), MULTILINE, { parseArgs } (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.07
Nodes (47): run(), abandon(), afterJoin(), captions(), discardOpen(), findCaptionDismiss(), idleAvatar(), newGate() (+39 more)

### Community 90 - "Design"
Cohesion: 0.13
Nodes (14): AI disclosure, Alternatives rejected, Cost, Design, Evidence this spec rests on, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices (+6 more)

### Community 91 - "gateway.test.js"
Cohesion: 0.13
Nodes (9): assert, base, { createGateway }, fs, { loadScope }, { makeRedactor }, os, path (+1 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.12
Nodes (14): action, events, fields(), investigation, item, project, readEvent(), refusalReasons (+6 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.18
Nodes (10): dependencies, playwright-core, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.23
Nodes (19): createNotesManager(), approve(), awaiting(), discard(), download(), edit(), emit(), endCall() (+11 more)

### Community 95 - "avatar-renderer.test.js"
Cohesion: 0.18
Nodes (6): assert, { buildRendererSource }, { chromium }, fs, path, test

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+4 more)

### Community 98 - "el"
Cohesion: 0.23
Nodes (15): ago(), clear(), clock(), day(), el(), fill(), loadMeetings(), loadReviewCard() (+7 more)

### Community 99 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (5): Decisions (2026-11-27), Open questions, Plan: a read-only standup from one Jira project, on the page (first slice of #59), Rollback, Tests

### Community 101 - "k3d k14-env.sh"
Cohesion: 0.44
Nodes (9): app_sync(), argo(), desktops(), env_of(), kc(), kubectl(), runner_restart(), k14-env.sh script (+1 more)

### Community 102 - "verify handover.sh"
Cohesion: 0.42
Nodes (8): fixture_reached(), hits(), open_page(), page_loaded(), session_of(), handover.sh script, trap_page(), wait_attached()

### Community 103 - "Intent: project-aware calls"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: project-aware calls, Open questions, Problem, Proposed outcome

### Community 104 - "web/test/actions.test.js"
Cohesion: 0.12
Nodes (12): approve(), assert, binding, create, { createActionManager }, { hashPayload }, { loadRoles }, { makeRedactor } (+4 more)

### Community 105 - "Design"
Cohesion: 0.08
Nodes (21): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification (+13 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks, Spec: redact credentials that wrap across log lines (+2 more)

### Community 108 - "vnc.test.js"
Cohesion: 0.12
Nodes (19): bridgeViewOnly(), createFilter(), assert, { createFilter, bridgeViewOnly }, { Duplex }, fbReq, run(), session (+11 more)

### Community 109 - "createActionManager"
Cohesion: 0.34
Nodes (15): Steps, createActionManager(), approve(), emit(), endCall(), expire(), finish(), list() (+7 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "ref_node_stream"
Cohesion: 0.17
Nodes (10): assert, { createVmSpawn }, { Duplex }, { test }, createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough } (+2 more)

### Community 112 - "meeting-browser.test.js"
Cohesion: 0.12
Nodes (16): peer(), assert, { chromium }, { createApp }, { createCallManager }, { createMeetings }, { createNotesManager }, { createRecord } (+8 more)

### Community 113 - "des.js"
Cohesion: 0.09
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "Design"
Cohesion: 0.12
Nodes (15): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline (+7 more)

### Community 115 - "shares.test.js"
Cohesion: 0.13
Nodes (16): The action record, Switches and record, approve(), assert, binding, callOf(), { createShareManager }, { loadRoles } (+8 more)

### Community 116 - "avatars.test.js"
Cohesion: 0.20
Nodes (8): assert, crypto, dir, fs, ids, manifest, path, test

### Community 117 - "boundary.test.js"
Cohesion: 0.10
Nodes (14): card(), assert, callTool(), { createApp, recordBrain }, { createCallManager }, { createCfactorySource }, { EventEmitter }, fs (+6 more)

### Community 118 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.20
Nodes (9): Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests (+1 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "shell-browser.test.js"
Cohesion: 0.13
Nodes (12): connect(), handshake(), main(), [mode, url], out(), assert, { chromium }, { createApp } (+4 more)

### Community 122 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.22
Nodes (8): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem, Proposed outcome

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 125 - "k3d k11.sh"
Cohesion: 0.50
Nodes (4): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "speak"
Cohesion: 0.09
Nodes (23): event(), exec(), Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally) (+15 more)

### Community 130 - "client.test.js"
Cohesion: 0.10
Nodes (16): createRunnerClient(), call(), fs, https, ROUTE_TIMEOUT_MS, assert, { createHandler, createUpgrade }, { createRunnerClient } (+8 more)

### Community 131 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (10): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+2 more)

### Community 133 - "cfactory.js"
Cohesion: 0.10
Nodes (23): COLUMNS, projectBoard(), { repositoryOf }, STAGES, { Client }, scopedCards(), inScope(), repositoryOf() (+15 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.05
Nodes (45): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+37 more)

### Community 135 - "browser.js"
Cohesion: 0.09
Nodes (5): dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode

### Community 136 - "rfactory-auth.js"
Cohesion: 0.20
Nodes (10): { constants }, { failure, relogin, targetUrl, sanitize }, fs, { homedir }, { isAbsolute, join }, logout(), { randomUUID }, saveSession() (+2 more)

### Community 137 - "jira.test.js"
Cohesion: 0.12
Nodes (22): mapJira(), { boundedJson }, createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject() (+14 more)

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
Cohesion: 0.15
Nodes (5): DOMKeyTable, codepoints, getKey(), getKeycode(), getKeysym()

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.27
Nodes (9): calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), PATH, run() (+1 more)

### Community 157 - "C5. Tools and wrapper (`web/agent-tools.js`)"
Cohesion: 0.10
Nodes (20): commit(), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), C5. Tools and wrapper (`web/agent-tools.js`), 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines (+12 more)

### Community 158 - "share.test.js"
Cohesion: 0.18
Nodes (8): assert, browser, { createShare, titleFor, callLaunchArgs, installCaptureGuard }, http, pick(), { test }, { URL_BOARD }, titleFor()

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.35
Nodes (10): alive(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers(), wait_event() (+2 more)

### Community 162 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.25
Nodes (7): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, Timing and "never frozen"

### Community 163 - "readme.test.js"
Cohesion: 0.25
Nodes (7): assert, fs, missingPaths(), path, readme, root, test

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.10
Nodes (28): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+20 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "scoped"
Cohesion: 0.32
Nodes (12): decide(), decided(), decideInvestigation(), decideShare(), localTime(), scoped(), wireElevation(), changeGrant() (+4 more)

### Community 167 - "Design"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Spec: Standalone mode, with a choice of source and brain

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "protocol.test.js"
Cohesion: 0.18
Nodes (7): assert, fs, { MAX, encode, createDecoder, tag }, net, os, path, { test }

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "notes-publication.js"
Cohesion: 0.12
Nodes (14): { checkNote, sentence, headline, toMarkdown, notesHash }, startCall(), { createPublications, repositoriesOf }, BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, outcomes (+6 more)

### Community 175 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (12): agents, assert, { Client }, { createAgentEndpoint }, fake, http, names, request() (+4 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "desktop.test.js"
Cohesion: 0.16
Nodes (13): createGateway(), call(), numberFrom(), snapshot(), assert, { createGateway }, { createSessions }, { makeRedactor } (+5 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "ref_node_crypto"
Cohesion: 0.12
Nodes (13): fs, meetingMember(), path, { randomUUID }, assert, { createMeetings, KEEP_MS }, fixture(), fs (+5 more)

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
Cohesion: 0.10
Nodes (30): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+22 more)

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

### Community 195 - "agent.test.js"
Cohesion: 0.10
Nodes (23): assert, browser, { createAgent }, { createProfile }, { encode }, http, { startHeartbeat }, { test, mock } (+15 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.18
Nodes (10): Source adapters, assert, fs, git(), guard, os, path, repo() (+2 more)

### Community 197 - "ref_node_fs"
Cohesion: 0.09
Nodes (18): createK8s(), fs, assert, { createK8s }, fs, http, { inClusterConfig }, os (+10 more)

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

### Community 208 - "createHearing"
Cohesion: 0.09
Nodes (22): CAPTION_WAKE, createHearing(), heard(), NOTE, NOTES, SELF_NAMES, WAKE, assert (+14 more)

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

### Community 214 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Proposed outcome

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

### Community 240 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Effects are derived, not trusted, Keys and switches, Pending actions and approval, Reading CFactory's results, Recognising an action request, Risks (+5 more)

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
Cohesion: 0.14
Nodes (12): buildRendererSource(), { source }, { buildRendererSource }, { CALL_EVENTS }, crypto, fs, { installSttBridge }, { makeRedactor } (+4 more)

### Community 245 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 246 - "observer.js"
Cohesion: 0.28
Nodes (8): [chrome, dir], close(), controller, endWatch, fs, path, stop(), stopped

### Community 248 - "effects.js"
Cohesion: 0.32
Nodes (7): deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES

### Community 249 - "ref_node_path"
Cohesion: 0.09
Nodes (24): Decisions carried over (approved intent and spec), Gates, Plan: Show the CFactory board in the call, Rollback, Steps, Tests, createRecord(), append() (+16 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "web/call.js"
Cohesion: 0.04
Nodes (60): source, commit, path, repo, { checkOpenAiDestination, checkClaudeModel }, CLAUDE, DESTINATIONS, fs (+52 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome

### Community 253 - "2. `core/bin/e2e-inventory.js`: the pure part (codex)"
Cohesion: 0.12
Nodes (17): checked(), gone(), number(), 1. `core/src/sources/cfactory.js`: one tenant-wide read (coder), 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead) (+9 more)

### Community 254 - "refuseKeyEnv"
Cohesion: 0.09
Nodes (22): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+14 more)

### Community 255 - "Steps"
Cohesion: 0.24
Nodes (15): Steps, formatProvider(), handleAction(), handleCall(), loadActions(), loadPanels(), renderAction(), renderActions() (+7 more)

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
Cohesion: 0.17
Nodes (11): 1. Call session identity and lifecycle (`web/call.js`), 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 260 - "loadRoles"
Cohesion: 0.19
Nodes (10): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+2 more)

### Community 261 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.29
Nodes (6): Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Tests

### Community 262 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Control-channel additions (an additive change to #3), Design, Order and dependencies, Proposing, approving, stopping, Risks, Spec: Show the CFactory board in the call, The constraint that shapes it (+3 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "events.js"
Cohesion: 0.48
Nodes (5): _capturedElemChanged(), _captureObserver, _captureProxy(), releaseCapture(), setCapture()

### Community 265 - "RFactory"
Cohesion: 0.20
Nodes (10): Agents (MCP), Deployment, Feature list, How the bot hears, Jira, Licence, RFactory, Roles (+2 more)

### Community 266 - "meeting.js"
Cohesion: 0.26
Nodes (12): endpoint(), get(), labels, link(), listSources(), projectLink(), questionStates, recapStates (+4 more)

### Community 267 - "lifecycle.js"
Cohesion: 0.22
Nodes (6): { buildPolicy }, { createDecoder, tag, encode, LANGUAGE }, crypto, net, { nonce: newNonce }, { StringDecoder }

### Community 268 - ".expired"
Cohesion: 0.13
Nodes (13): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests, Waves, Decisions (2026-11-28), Deviations (+5 more)

### Community 269 - "Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Decisions (2026-11-28), Deferred, Design, Open questions, Owner decisions carried over, Risks, Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest

### Community 270 - "renderNotes"
Cohesion: 0.67
Nodes (6): handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderNote(), renderNotes()

### Community 271 - "ref_node_os"
Cohesion: 0.21
Nodes (7): createProfile(), readHead(), assert, { createProfile }, KEY, setup(), { test }

### Community 272 - "origin"
Cohesion: 0.29
Nodes (10): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+2 more)

### Community 273 - "createCfactorySource"
Cohesion: 0.19
Nodes (14): createCfactorySource(), call(), connect(), view(), comments(), freshness(), withClient(), within() (+6 more)

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.22
Nodes (8): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Tests

### Community 277 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.29
Nodes (6): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Tests

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.15
Nodes (10): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests, Alternatives considered, Design, Risks (+2 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Steps"
Cohesion: 0.36
Nodes (9): Steps, Steps, loadReview(), openPage(), renderItem(), run(), wireCall(), composeStandalone() (+1 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Steps"
Cohesion: 0.08
Nodes (26): tools(), ask(), required(), raw(), Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave (+18 more)

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "actions.js"
Cohesion: 0.33
Nodes (5): { closeEvidence }, { deriveEffects, describe }, FINAL, { randomUUID }, { validate, hashPayload, canonical }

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

### Community 298 - "createProxy"
Cohesion: 0.39
Nodes (7): createApi(), get(), createProxy(), entryFor(), snapshot(), watch(), limiter()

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

### Community 303 - "Plan: Review and standup from the board (#28, slice 1)"
Cohesion: 0.40
Nodes (4): Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Tests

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

### Community 312 - "inflator.js"
Cohesion: 0.18
Nodes (7): Inflate, Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, inflateInit(), inflateReset(), inflateResetKeep(), ZStream()

### Community 315 - "lookup-endpoint.test.js"
Cohesion: 0.08
Nodes (17): http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport } (+9 more)

### Community 316 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

### Community 319 - "ref_node_http"
Cohesion: 0.29
Nodes (3): http, [portA, portB], state

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 332 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 335 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 338 - "gateway.js"
Cohesion: 0.09
Nodes (21): DESKTOP, { mapGithub, summarise, STATES }, NAMES, { origin }, SCHEMAS, FAIL, failing(), labelNames() (+13 more)

### Community 340 - "grants.test.js"
Cohesion: 0.33
Nodes (5): assert, { createGrantManager, allows }, crypto, fixture(), test

### Community 343 - "makeTable"
Cohesion: 0.67
Nodes (3): crc32(), makeTable(), read_buf()

## Knowledge Gaps
- **41 isolated node(s):** `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+36 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2566 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Websock` connect `Websock` to `rfb.js`, `.rQwait`, `Keyboard`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `@vibeconferencing/calls`, `playwright-core`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.07080200501253132 - nodes in this community are weakly interconnected._
- **Why does `Steps` connect `createInvestigationManager` to `createCallManager`, `e2e-inventory.test.js`, `makeRedactor`, `agents.test.js`, `core/test/notes.test.js`, `rfactory-standup.js`, `Steps`, `server.js`, `C5. Tools and wrapper (`web/agent-tools.js`)`, `running`, `state`, `core/test/actions.test.js`, `Steps`, `el`, `createActionManager`, `failure`, `Keyboard`, `ref_node_path`, `web/call.js`, `refuseKeyEnv`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0960591133004926 - nodes in this community are weakly interconnected._
- **Why does `Display` connect `Display` to `logging.js`, `rfb.js`, `createInvestigationManager`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04915254237288136 - nodes in this community are weakly interconnected._