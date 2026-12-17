# Graph Report - 28-card-descriptions  (2026-12-17)

## Corpus Check
- 477 files · ~780,103 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 10, .nix 6, .lock 1)

## Summary
- 5816 nodes · 10053 edges · 393 communities (361 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1297 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `086aad19`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- join
- cli.test.js
- claude-cli.test.js
- createLifecycle
- createGrantManager
- cfactory-write.js
- Plan: run RFactory in the factory cluster
- desktop.js
- guard.test.js
- preflight.test.js
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner runner.js
- podSelector
- test server.test.js
- destination.js
- avatar-state.test.js
- proxy.js
- createShareManager
- agents.test.js
- core/test/notes.test.js
- rfactory-standup.js
- createHearing
- server.js
- e2e-remove.test.js
- share.test.js
- createPublications
- containers
- hearing.test.js
- Design
- lookups.test.js
- captions
- stt-bridge.test.js
- deflate.js
- cfactory-write.test.js
- gitlab.js
- verify verify.test.js
- rfactory.test.js
- cfactory.js
- Plan: one live test call with 5-10 team members talking to Factory
- inflate.js
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- ref_node_child_process
- claude-cli.js
- Design
- rules
- protocol.js
- loadScope
- schedule.test.js
- openai-responses.test.js
- Plan: Agent workspace, a disposable desktop per call (#3)
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- Profiles
- Design
- takeInventory
- test cfactory.test.js
- agent/call.js
- web/test/notes.test.js
- containers
- bot bot/package.json
- createMeetings
- trees.js
- createInvestigationManager
- live-view.test.js
- checkFacts
- Display
- standup.test.js
- gateway
- spike spike/package.json
- startup-timing.js
- test run.test.js
- ref_node_fs
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)
- rfactory-client.js
- desktop desktop/package.json
- web/test/notes.test.js
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- Design
- reviewCard
- core/test/actions.test.js
- Websock
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- Design
- verify lifecycle.sh
- Design
- steps
- Design
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- meeting-browser.test.js
- des.js
- ref_node_path
- net.js
- Design
- boundary.test.js
- Design
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- Debug
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- H264Decoder
- k11.sh
- k3d mk-tls.sh
- providers
- verify liveview.sh
- ref_node_assert
- client.test.js
- Spec: one live test call with 5-10 team members talking to Factory
- GestureHandler
- spec
- k8s-policy.js
- browser.js
- rfactory-auth.js
- jira.test.js
- crypto.js
- u8ArrayToBigInt
- Cursor
- spec
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- steps
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- points
- ref_node_crypto
- Spec: call the bot "Factory"
- check-egress.test.sh
- scoped
- gateway.test.js
- md5.js
- TightDecoder
- readiness.sh
- RFB
- agent-tools.test.js
- desktop-routes.js
- eyes
- How the bot hears
- k8s-lifecycle.test.js
- github-web.test.js
- teams-tap-spike.js
- greet
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- investigations.test.js
- Intent: run a Claude terminal from the call, and show it
- Plan: RFactory README and feature list (slice 1)
- Plan: Approve Jira follow-ups through the existing action manager
- Intent: run RFactory in the factory cluster like the other Factory services
- createGateway
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- makeRedactor
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Voice shortcut "Factory, what's next?" (#111)
- bootstrap-secrets.test.sh
- startup-timing.test.js
- Intent: Meeting agent web app for the Factories
- share-desktop.test.js
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- portraits
- index.js
- logging.js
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
- deploy.yml
- with
- mesh
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- createGuard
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
- web/notes.js
- callevents.js
- name
- failed
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Intent: redact credentials that wrap across log lines
- Design
- shares.test.js
- Intent: Enforce an egress limit for the RFactory pod
- agent-endpoint.test.js
- RFactory
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- Intent: Standalone mode, without the Factories
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- Steps
- guard.js
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- Design
- source-guard.test.js
- Design
- el
- loadRoles
- items.test.js
- scope.test.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Design
- k8s-policy.test.js
- `e2e-*` cleanup operator runbook
- Intent: in-call agents, the model with live tools, provider chosen per call
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Steps
- createCallManager
- Design
- spec
- Spec: One test-stage watch per project call
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- grants.js
- hard
- Plan: Measure the desktop startup baseline
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: project-aware calls, slice B (writes for every project)
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- Spec: Approve durable card descriptions from the call
- k14 results: agent workspace desktops on k3d with KubeVirt
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- ports
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Spec: RFactory README and feature list (slice 1)
- Plan: Publish approved standup notes through a pull request
- Desktop startup timing baseline
- RFactory operator guide
- rbac.yaml
- Role rfactory-runner
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- deflator.js
- current
- Design
- scope.test.js
- Plan: cleanup day for the p620 RFactory pod leftovers
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- handleCall
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- actions.js
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- Intent: removal script and operator runbook for `e2e-*` cleanup
- Plan: enforce an egress limit for the RFactory pod
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- a
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- investigations.js
- effects.js
- spec
- ref_node_stream
- createRecord
- steps
- Spec: Establish a desktop startup latency baseline
- run.js
- Intent: Turn standup follow-ups into approved Jira changes
- refuseKeyEnv
- Plan: Give every Factory meeting a project workspace
- C5. Tools and wrapper (`web/agent-tools.js`)
- Service rfactory-proxy
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Deployment rfactory-runner
- Design
- Design
- Spec: Approved Jira follow-ups from call notes
- Node
- shell-browser.test.js
- containers
- containers
- observer.js
- project
- desktop-ui.test.js
- Deployment rfactory-proxy
- metadata
- storageclass.yaml
- stt
- Plan: project-aware calls, slice A (project-aware reads)
- Design
- handleCall
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- crypto.js
- securityContext
- env
- permissions
- Plan: Show the CFactory board in the call
- Plan: Phase 1a, a text standup in the web UI
- Spec: the bot hears in audio mode, and joins Meet on the first try
- ports
- spec
- securityContext
- capture
- web
- loadActions
- loadInvestigations
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- loadShares

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 59 edges
3. `createCallManager()` - 51 edges
4. `loadScope()` - 50 edges
5. `createLifecycle()` - 46 edges
6. `createApp()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `run()` - 36 edges
10. `toModel()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Alternatives rejected` --references--> `afterJoin()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Steps` --references--> `event()`  [INFERRED]
  plan/2026-11-21-16-own-speech-to-text.md → bot/test/stt-bridge.test.js
- `Proposed outcome` --references--> `compareAfter()`  [INFERRED]
  intent/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- `5. Operator runbook (`docs/e2e-removal-runbook.md`)` --references--> `compareAfter()`  [INFERRED]
  spec/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- `Deviations` --references--> `readInventoryConfig()`  [INFERRED]
  plan/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js

## Import Cycles
- None detected.

## Communities (393 total, 32 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (50): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+42 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (16): renderFooter(), actionShim(), ALPHA, assert, base, BETA, card(), Node (+8 more)

### Community 2 - "rfb.js"
Cohesion: 0.05
Nodes (11): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+3 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (24): hashLink(), assert, bindingFor(), CLAUDE_CHOICE, { EventEmitter }, fakeClock(), finishSpeech(), flush() (+16 more)

### Community 4 - "join"
Cohesion: 0.06
Nodes (40): play(), releaseAttempt(), join(), Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet (+32 more)

### Community 5 - "cli.test.js"
Cohesion: 0.10
Nodes (12): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+4 more)

### Community 6 - "claude-cli.test.js"
Cohesion: 0.12
Nodes (26): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+18 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (36): createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), cancel(), cancelNow() (+28 more)

### Community 8 - "createGrantManager"
Cohesion: 0.30
Nodes (16): binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant(), finishGrant() (+8 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.12
Nodes (19): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+11 more)

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 11 - "desktop.js"
Cohesion: 0.30
Nodes (11): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+3 more)

### Community 12 - "guard.test.js"
Cohesion: 0.12
Nodes (13): createApi(), assert, cniResult(), entry, { execFileSync }, fake(), fs, https (+5 more)

### Community 13 - "preflight.test.js"
Cohesion: 0.15
Nodes (14): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+6 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.09
Nodes (15): agentSetup(), assert, baseConfig(), { EventEmitter }, fakeClock(), fs, Guest, http (+7 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), invoke(), descriptions, freshness, investigation, lookup (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.11
Nodes (22): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+14 more)

### Community 17 - "makeRedactor"
Cohesion: 0.13
Nodes (24): base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans() (+16 more)

### Community 18 - "runner runner.js"
Cohesion: 0.06
Nodes (36): clearInterval(), clientStatus(), createHandler(), createUpgrade(), crypto, dgram, fs, https (+28 more)

### Community 19 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 20 - "test server.test.js"
Cohesion: 0.06
Nodes (27): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, http, items (+19 more)

### Community 21 - "destination.js"
Cohesion: 0.12
Nodes (18): checkClaudeModel(), checkOpenAiDestination(), { createHash }, destinationHash(), fs, path, createBrain(), turn() (+10 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+4 more)

### Community 23 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 24 - "createShareManager"
Cohesion: 0.31
Nodes (19): createShareManager(), approve(), cleanup(), close(), emit(), endCall(), expire(), frameFor() (+11 more)

### Community 25 - "agents.test.js"
Cohesion: 0.09
Nodes (18): agents, assert, cards, { Client }, compose(), fs, { loadRoles }, { makeRedactor } (+10 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.16
Nodes (17): hashPayload(), checkNote(), closeEvidence(), headline(), KINDS, notesHash(), sentence(), toMarkdown() (+9 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.15
Nodes (21): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+13 more)

### Community 28 - "createHearing"
Cohesion: 0.10
Nodes (19): CAPTION_WAKE, createHearing(), NOTE, NOTES, SELF_NAMES, WAKE, assert, fakeClock() (+11 more)

### Community 29 - "server.js"
Cohesion: 0.07
Nodes (62): Steps, C2. Shared reads (`web/reads.js`), Steps, Steps, Steps, Steps, Steps, @rfactory/core (+54 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.13
Nodes (13): assert, { EventEmitter }, fixture(), fs, makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (30): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+22 more)

### Community 32 - "createPublications"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 33 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 34 - "hearing.test.js"
Cohesion: 0.18
Nodes (10): heard(), Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions (+2 more)

### Community 35 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.09
Nodes (18): cap(), collect(), walk(), FACTORY, GITHUB, JIRA, specs, validate() (+10 more)

### Community 37 - "captions"
Cohesion: 0.15
Nodes (12): Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design, E. Docs (+4 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 40 - "cfactory-write.test.js"
Cohesion: 0.08
Nodes (22): assert, bareBlocked, bareStarted, before, card, createArgs, { createHash }, creationTarget (+14 more)

### Community 41 - "gitlab.js"
Cohesion: 0.18
Nodes (13): validNumber(), createGitlabSource(), snapshot(), collect(), readDetails(), get(), list(), LIST_QUERY (+5 more)

### Community 42 - "verify verify.test.js"
Cohesion: 0.10
Nodes (19): clienthello(), manifests(), media(), net, assert, CHECKS, fs, http (+11 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "cfactory.js"
Cohesion: 0.06
Nodes (43): COLUMNS, projectBoard(), STAGES, { Client }, createCfactorySource(), call(), connect(), view() (+35 more)

### Community 45 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (11): wait(), web(), bash(), Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Open questions, Plan: one live test call with 5-10 team members talking to Factory (+3 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "lookup-endpoint.test.js"
Cohesion: 0.11
Nodes (9): assert, { Client }, http, { StreamableHTTPClientTransport }, test, tools, http, [portA, portB] (+1 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (30): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.14
Nodes (11): Steps, botName(), path, run(), assert, { EventEmitter }, fs, JoinError (+3 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (33): ACTION_HEADERS, decide(), decided(), decideInvestigation(), decideShare(), grantRefresh, INVESTIGATION_LIVE, investigationStores (+25 more)

### Community 53 - "ref_node_child_process"
Cohesion: 0.13
Nodes (14): after(), assert, { EventEmitter }, fs, os, { PassThrough }, path, test (+6 more)

### Community 54 - "claude-cli.js"
Cohesion: 0.13
Nodes (14): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS, LOOKUP_SYSTEM_PROMPT, NOTE_SYSTEM_PROMPT (+6 more)

### Community 55 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 56 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 57 - "protocol.js"
Cohesion: 0.23
Nodes (16): board(), boolean(), columns, count(), exact(), hosts(), identity, log() (+8 more)

### Community 58 - "loadScope"
Cohesion: 0.08
Nodes (36): CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), name() (+28 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (18): fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http, { ListToolsRequestSchema, CallToolRequestSchema } (+10 more)

### Community 61 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.17
Nodes (12): stopShare(), Decisions carried over from the approved spec, Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Steps (+4 more)

### Community 62 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.13
Nodes (15): isLive(), Affected users and systems, Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when (+7 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "Profiles"
Cohesion: 0.09
Nodes (16): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }, admin, assert, fakeK8s() (+8 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "takeInventory"
Cohesion: 0.15
Nodes (18): compareAfter(), takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Deviations, Done when (+10 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.12
Nodes (6): assert, callTool(), invReplies(), invWith(), reply(), test

### Community 70 - "agent/call.js"
Cohesion: 0.11
Nodes (18): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+10 more)

### Community 71 - "web/test/notes.test.js"
Cohesion: 0.15
Nodes (15): approveFor(), assert, { createHash }, ended(), KEYS, { loadRoles }, { makeRedactor }, noteIds() (+7 more)

### Community 72 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "createMeetings"
Cohesion: 0.14
Nodes (26): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+18 more)

### Community 75 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 76 - "createInvestigationManager"
Cohesion: 0.19
Nodes (32): createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall(), expire(), findRun() (+24 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 78 - "checkFacts"
Cohesion: 0.06
Nodes (42): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+34 more)

### Community 80 - "standup.test.js"
Cohesion: 0.11
Nodes (23): toSpeech(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build(), freshness() (+15 more)

### Community 81 - "gateway"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.js"
Cohesion: 0.11
Nodes (16): ADMISSION, BROWSER, CACHE, CAPTURE_ERRORS, ENDINGS, fs, KUBE, main() (+8 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.09
Nodes (14): createK8s(), fs, assert, fs, http, os, path, test (+6 more)

### Community 86 - "web/call.js"
Cohesion: 0.08
Nodes (25): toWhisperLanguage(), WHISPER_LANGUAGES, assert, test, Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers (+17 more)

### Community 87 - "core/package.json"
Cohesion: 0.10
Nodes (19): bin, rfactory, dependencies, @modelcontextprotocol/sdk@1.32.2, openai@7.57.0, engines, node, license (+11 more)

### Community 88 - "rfactory.js"
Cohesion: 0.26
Nodes (10): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+2 more)

### Community 89 - "bot run()"
Cohesion: 0.14
Nodes (28): run(), abandon(), afterJoin(), discardOpen(), findCaptionDismiss(), guestHelper(), idleAvatar(), newGate() (+20 more)

### Community 90 - "Design"
Cohesion: 0.07
Nodes (26): idle(), setCameraRenderer(), speechLevel(), ctx(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback (+18 more)

### Community 91 - "Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve durable card descriptions from the call, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.14
Nodes (13): action, events, fields(), investigation, item, project, readEvent(), refusalReasons (+5 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "web/test/notes.test.js"
Cohesion: 0.25
Nodes (17): createNotesManager(), approve(), awaiting(), discard(), download(), edit(), emit(), find() (+9 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.15
Nodes (12): adf, assert, binding, context, create, credentials, fixture(), issue (+4 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "reviewCard"
Cohesion: 0.15
Nodes (16): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+8 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.12
Nodes (27): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, INVESTIGATION_FIELDS (+19 more)

### Community 100 - "Websock"
Cohesion: 0.10
Nodes (3): decodeUTF8(), encodeUTF8(), Websock

### Community 101 - "k3d k14-env.sh"
Cohesion: 0.49
Nodes (9): app_sync(), argo(), desktops(), env_of(), kc(), kubectl(), runner_restart(), k14-env.sh script (+1 more)

### Community 102 - "verify handover.sh"
Cohesion: 0.47
Nodes (8): fixture_reached(), hits(), open_page(), page_loaded(), session_of(), handover.sh script, trap_page(), wait_attached()

### Community 103 - "Intent: project-aware calls"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: project-aware calls, Open questions, Problem, Proposed outcome

### Community 104 - "createActionManager"
Cohesion: 0.31
Nodes (19): createActionManager(), approve(), refuseElevation(), checkElevation(), elevationLost(), emit(), enqueue(), finish() (+11 more)

### Community 105 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 109 - "Design"
Cohesion: 0.13
Nodes (14): 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected (+6 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.17
Nodes (11): 1. The service: `rfactory-stt`, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21), Owner decisions taken with this spec (2026-11-21) (+3 more)

### Community 112 - "meeting-browser.test.js"
Cohesion: 0.09
Nodes (20): peer(), fs, path, assert, fs, { makeRedactor }, os, path (+12 more)

### Community 113 - "des.js"
Cohesion: 0.10
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "ref_node_path"
Cohesion: 0.05
Nodes (27): assert, KEY, { test }, assert, binding, create, descriptionFixture(), descriptionWriter() (+19 more)

### Community 115 - "net.js"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

### Community 116 - "Design"
Cohesion: 0.18
Nodes (10): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions, Risks, Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup (+2 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.12
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 118 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Control-channel additions (an additive change to #3), Design, Order and dependencies, Proposing, approving, stopping, Risks, Spec: Show the CFactory board in the call, Switches and record (+4 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.17
Nodes (15): createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), Deviations, Done when (+7 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "H264Decoder"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "ref_node_assert"
Cohesion: 0.05
Nodes (35): assert, fs, path, root, test, assert, fs, path (+27 more)

### Community 130 - "client.test.js"
Cohesion: 0.09
Nodes (17): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+9 more)

### Community 131 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.11
Nodes (19): captions(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: the first question after the bot joins is heard in Meet captions mode, Rollback, Tests, 1. The readiness-check tool (slice 1, code) (+11 more)

### Community 133 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.33
Nodes (9): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+1 more)

### Community 135 - "browser.js"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.22
Nodes (17): { constants }, fs, { homedir }, { isAbsolute, join }, login(), endpoint(), logout(), oidc() (+9 more)

### Community 137 - "jira.test.js"
Cohesion: 0.14
Nodes (19): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+11 more)

### Community 139 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 141 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 153 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 154 - "ref_node_crypto"
Cohesion: 0.08
Nodes (19): assert, crypto, dir, fs, ids, manifest, path, test (+11 more)

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 158 - "gateway.test.js"
Cohesion: 0.17
Nodes (6): assert, base, fs, os, path, test

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "RFB"
Cohesion: 0.08
Nodes (3): RFB, clientToElement(), Warn()

### Community 163 - "agent-tools.test.js"
Cohesion: 0.14
Nodes (12): start(), createAgentTools(), agent, assert, clock, error(), { makeRedactor }, noBy() (+4 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.15
Nodes (18): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+10 more)

### Community 165 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 166 - "How the bot hears"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 167 - "k8s-lifecycle.test.js"
Cohesion: 0.22
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 168 - "github-web.test.js"
Cohesion: 0.15
Nodes (9): assert, dir, fs, os, path, raw, scope, { StdioClientTransport } (+1 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "greet"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "investigations.test.js"
Cohesion: 0.13
Nodes (16): approve(), assert, binding, fs, { loadRoles }, { makeRedactor }, os, path (+8 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "Plan: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests

### Community 175 - "Plan: Approve Jira follow-ups through the existing action manager"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve Jira follow-ups through the existing action manager, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "createGateway"
Cohesion: 0.12
Nodes (22): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+14 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "makeRedactor"
Cohesion: 0.15
Nodes (15): makeRedactor(), toModel(), pemSpans(), agreesWithWindow(), assert, evicted(), longLabel, test (+7 more)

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

### Community 186 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+19 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "share-desktop.test.js"
Cohesion: 0.27
Nodes (6): createShareDesktop(), schedule(), stopPolling(), assert, setup(), test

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
Cohesion: 0.08
Nodes (34): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+26 more)

### Community 196 - "logging.js"
Cohesion: 0.13
Nodes (5): HextileDecoder, Error(), DataChannel, rawChannelProps, ReadyStates

### Community 197 - "github-web.test.js"
Cohesion: 0.10
Nodes (21): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+13 more)

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "RSACipher"
Cohesion: 0.19
Nodes (4): decode(), encode(), RSACipher, _checkWebCodecsH264DecodeSupport()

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

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 211 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "createGuard"
Cohesion: 0.42
Nodes (10): createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server(), status(), stillBound() (+2 more)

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

### Community 237 - "web/notes.js"
Cohesion: 0.13
Nodes (13): { checkNote, sentence, headline, toMarkdown, notesHash }, endCall(), startCall(), sweep(), BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING (+5 more)

### Community 238 - "callevents.js"
Cohesion: 0.29
Nodes (5): filter(), GREETING, HEARING, LOG_CLASSES, STATES

### Community 239 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 240 - "failed"
Cohesion: 0.12
Nodes (15): Alternatives rejected, Design, Effects are derived, not trusted, Execution: re-check, claim, record, dispatch once, Keys and switches, Pending actions and approval, Reading CFactory's results, Recognising an action request (+7 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 244 - "Design"
Cohesion: 0.12
Nodes (16): 10. Intent constraints, and where each is met, 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 5. Routes and the page, 6. Approving and downloading (+8 more)

### Community 245 - "shares.test.js"
Cohesion: 0.16
Nodes (12): assert, binding, callOf(), { loadRoles }, { makeRedactor }, projectView(), proposed(), ready() (+4 more)

### Community 246 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome

### Community 247 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (11): agents, assert, { Client }, fake, http, names, request(), rpc() (+3 more)

### Community 248 - "RFactory"
Cohesion: 0.14
Nodes (14): Agents (MCP), Approved Jira follow-ups from call notes, Deployment, Elevated builds, Feature list, GitLab, How the bot hears, Jira (+6 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.07
Nodes (22): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+14 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome

### Community 253 - "Steps"
Cohesion: 0.16
Nodes (13): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests, Waves, 3. Call and server wiring (`web/call.js`, `web/server.js`) (+5 more)

### Community 254 - "guard.js"
Cohesion: 0.20
Nodes (13): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, findVeth(), fs (+5 more)

### Community 255 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.15
Nodes (12): mapGitlab(), mapItem(), gitlab(), Approved decisions (carried over from intent and spec), Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2) (+4 more)

### Community 256 - "Design"
Cohesion: 0.14
Nodes (14): 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure), 8. `core/src/sources/cfactory.js` (+6 more)

### Community 257 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "el"
Cohesion: 0.23
Nodes (14): ago(), clear(), day(), el(), fill(), loadMeetings(), loadReviewCard(), render() (+6 more)

### Community 260 - "loadRoles"
Cohesion: 0.14
Nodes (14): loadRoles(), has(), rolesOf(), assert, test, Decisions carried over from the approved spec, Decisions for this plan, Deviations (+6 more)

### Community 261 - "items.test.js"
Cohesion: 0.12
Nodes (14): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), createGithubSource(), read() (+6 more)

### Community 262 - "scope.test.js"
Cohesion: 0.29
Nodes (7): assert, fixture(), fs, jiraWriteFixture(), os, path, test

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "Design"
Cohesion: 0.18
Nodes (10): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+2 more)

### Community 265 - "k8s-policy.test.js"
Cohesion: 0.39
Nodes (6): addressBits(), assert, assertPolicySchema(), cidrContains(), input, test

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome

### Community 268 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 269 - "Steps"
Cohesion: 0.13
Nodes (25): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions (+17 more)

### Community 270 - "createCallManager"
Cohesion: 0.11
Nodes (49): projectProviders(), Steps, Steps, Steps, createCallManager(), addressed(), announceProvider(), answer() (+41 more)

### Community 271 - "Design"
Cohesion: 0.25
Nodes (8): 3. State mapping (`core/src/items.js`, new `mapGitlab`), 5. Documentation (`README.md`, `docs/operator-guide.md`), Alternatives rejected, Design, Deviations from parent spec (`spec/2026-11-17-2-standalone-mode.md`), Risks, Spec: Standalone GitLab standup on the web page (slice S3 of #2), Verification

### Community 272 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 273 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "grants.js"
Cohesion: 0.25
Nodes (7): allows(), crypto, SCOPES, assert, crypto, fixture(), test

### Community 277 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 278 - "Plan: Measure the desktop startup baseline"
Cohesion: 0.40
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 285 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 288 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.13
Nodes (15): Address Factory in a call, Avatar and shared view, Choose a listening mode, Common requests during a call, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes (+7 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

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

### Community 298 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 299 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.29
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 301 - "RFactory operator guide"
Cohesion: 0.15
Nodes (13): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Credential provisioning, Jira follow-ups, Meeting workspaces, Opt-in and `jira_write` binding, RFactory operator guide (+5 more)

### Community 302 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 303 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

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

### Community 308 - "Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)"
Cohesion: 0.33
Nodes (6): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), Rollback, Tests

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

### Community 313 - "current"
Cohesion: 0.30
Nodes (11): get(), labels, link(), listSources(), projectLink(), questionStates, recapStates, refresh() (+3 more)

### Community 314 - "Design"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "scope.test.js"
Cohesion: 0.14
Nodes (9): source, commit, path, repo, assert, { chromium }, fs, path (+1 more)

### Community 316 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 317 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 318 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.15
Nodes (12): 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead), Decisions (2026-11-27), Decisions (approved intent and spec), Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script (+4 more)

### Community 319 - "handleCall"
Cohesion: 0.47
Nodes (6): formatProvider(), validProviders(), wireProjectCall(), open(), refresh(), send()

### Community 320 - "e2e-remove.js"
Cohesion: 0.14
Nodes (33): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep(), fail() (+25 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "actions.js"
Cohesion: 0.25
Nodes (7): { closeEvidence }, ELEVATED_ACTIONS, FINAL, { mayCreateDescriptionIssue, deriveEffects, describe, DESCRIPTION_CONFLICT, DESCRIPTION_UNCONFIRMED }, { parseIssueRef }, { randomUUID }, { validate, previewableText, hashPayload, canonical }

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.15
Nodes (14): Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Problem, Proposed outcome, Alternatives rejected (+6 more)

### Community 326 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 327 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 328 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.25
Nodes (8): Decisions (2026-11-27), Decisions (copied from the approved intent and spec), Deviations from the spec (approved with this plan), Final review deviations from this plan, Open questions, Plan: a read-only standup from one Jira project, on the page (first slice of #59), Rollback, Tests

### Community 332 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 333 - "investigations.js"
Cohesion: 0.18
Nodes (11): count(), COUNT_CLAIM, publicEntry(), sentences(), { hashPayload, revalidate, investigationApprovalText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID }, readTests() (+3 more)

### Community 334 - "effects.js"
Cohesion: 0.25
Nodes (10): deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor(), stateOf() (+2 more)

### Community 335 - "spec"
Cohesion: 0.18
Nodes (11): podAntiAffinity, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, nodeSelector, serviceAccountName, volumes, spec (+3 more)

### Community 336 - "ref_node_stream"
Cohesion: 0.33
Nodes (12): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+4 more)

### Community 337 - "createRecord"
Cohesion: 0.15
Nodes (16): Steps, Approval (2026-11-27), Deviations, Open questions, Plan: an MCP server for agents, slice A: read RFactory with a read key, Plan decisions (new here; the owner approves them with this plan), Rollback, Tests (+8 more)

### Community 338 - "steps"
Cohesion: 0.27
Nodes (11): GITHUB_TOKEN, steps, steps, env, id, if, name, run (+3 more)

### Community 339 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.40
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 340 - "run.js"
Cohesion: 0.20
Nodes (7): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate }, TERMINAL

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "refuseKeyEnv"
Cohesion: 0.10
Nodes (21): Deviations from the spec (approved with this plan), Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Steps, Tests, Deviations from the spec (approved with this plan) (+13 more)

### Community 343 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 344 - "C5. Tools and wrapper (`web/agent-tools.js`)"
Cohesion: 0.29
Nodes (8): C1. Scope (`core/src/scope.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), C5. Tools and wrapper (`web/agent-tools.js`), Contracts (fixed; steps refer to them), list(), safe(), list()

### Community 345 - "Service rfactory-proxy"
Cohesion: 0.20
Nodes (10): Service rfactory-proxy, app.kubernetes.io/name, app.kubernetes.io/name, matchLabels, apiVersion, kind, spec, clusterIP (+2 more)

### Community 346 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.25
Nodes (7): Approval (2026-11-27), Choices made in this plan (for approval with it), Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback, Tests

### Community 347 - "Deployment rfactory-runner"
Cohesion: 0.20
Nodes (9): apiVersion, kind, Deployment rfactory-runner, Service rfactory-runner, Service rfactory-runner-api, apiVersion, kind, apiVersion (+1 more)

### Community 348 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 349 - "Design"
Cohesion: 0.20
Nodes (9): 1. The bot reports a failed join (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Alternatives rejected, Design, Risks, Spec: see why Meet refuses the call bot, and recover from it, The intent's open questions (+1 more)

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 352 - "shell-browser.test.js"
Cohesion: 0.20
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 353 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 354 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 355 - "observer.js"
Cohesion: 0.28
Nodes (8): [chrome, dir], close(), controller, endWatch, fs, path, stop(), stopped

### Community 356 - "project"
Cohesion: 0.33
Nodes (9): attemptNumber(), correlate(), keep(), matches(), positive(), project(), sourceOf(), select() (+1 more)

### Community 357 - "desktop-ui.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, { loadRoles }, noop, path, test

### Community 358 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 359 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 360 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 361 - "stt"
Cohesion: 0.25
Nodes (8): stt, digest, if, needs, outputs, runs-on, timeout-minutes, outputs

### Community 362 - "Plan: project-aware calls, slice A (project-aware reads)"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

### Community 363 - "Design"
Cohesion: 0.25
Nodes (7): 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`), Alternatives rejected, Design, Risks, Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Verification

### Community 364 - "handleCall"
Cohesion: 0.46
Nodes (8): handleCall(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderLimits(), renderNote(), renderNotes()

### Community 365 - "namespace.yaml"
Cohesion: 0.29
Nodes (6): argocd.argoproj.io/sync-options, apiVersion, kind, metadata, annotations, name

### Community 366 - "metadata"
Cohesion: 0.33
Nodes (7): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata

### Community 367 - "roleRef"
Cohesion: 0.57
Nodes (7): roleRef, roleRef, roleRef, roleRef, apiGroup, kind, name

### Community 368 - "subjects"
Cohesion: 0.57
Nodes (7): subjects, subjects, subjects, subjects, kind, name, namespace

### Community 369 - "promote"
Cohesion: 0.29
Nodes (7): GITOPS_PAT, promote, env, if, needs, runs-on, timeout-minutes

### Community 370 - "meta"
Cohesion: 0.29
Nodes (7): jobs, meta, if, outputs, runs-on, timeout-minutes, tag

### Community 371 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

### Community 372 - "Plan: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.29
Nodes (6): Deviations, Open questions, Plan: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Rollback, Steps, Tests

### Community 374 - "securityContext"
Cohesion: 0.33
Nodes (6): type, runAsNonRoot, runAsUser, seccompProfile, sysctls, securityContext

### Community 375 - "env"
Cohesion: 0.33
Nodes (6): env, GITOPS_PATH, GITOPS_REPO, SIGNER_IDENTITY, STT_IMAGE, WEB_IMAGE

### Community 376 - "permissions"
Cohesion: 0.53
Nodes (6): attestations, contents, id-token, packages, permissions, permissions

### Community 377 - "Plan: Show the CFactory board in the call"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Gates, Plan: Show the CFactory board in the call, Rollback, Tests

### Community 378 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.33
Nodes (5): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Plan: Phase 1a, a text standup in the web UI, Rollback, Tests

### Community 379 - "Spec: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 380 - "ports"
Cohesion: 0.40
Nodes (5): name, port, protocol, targetPort, ports

### Community 381 - "spec"
Cohesion: 0.40
Nodes (5): spec, strategy, template, type, metadata

### Community 382 - "securityContext"
Cohesion: 0.40
Nodes (5): type, runAsNonRoot, runAsUser, seccompProfile, securityContext

### Community 383 - "capture"
Cohesion: 0.50
Nodes (4): capture(), readRows(), push(), receiveLine()

### Community 384 - "web"
Cohesion: 0.40
Nodes (5): web, if, needs, runs-on, timeout-minutes

### Community 385 - "loadActions"
Cohesion: 0.70
Nodes (5): handleAction(), loadActions(), loadPanels(), renderActions(), storeOf()

### Community 386 - "loadInvestigations"
Cohesion: 0.60
Nodes (5): handleInvestigation(), investigationStateText(), investigationStoreOf(), loadInvestigations(), renderInvestigation()

### Community 387 - "Role rfactory-proxy"
Cohesion: 0.50
Nodes (4): Role rfactory-proxy, apiVersion, kind, metadata

### Community 388 - "RoleBinding rfactory-proxy"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-proxy, apiVersion, kind, metadata

### Community 389 - "RoleBinding rfactory-runner"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-runner, apiVersion, kind, metadata

### Community 390 - "RoleBinding rfactory-reaper"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-reaper, apiVersion, kind, metadata

### Community 391 - "Role rfactory-guard"
Cohesion: 0.50
Nodes (4): Role rfactory-guard, apiVersion, kind, metadata

### Community 392 - "loadShares"
Cohesion: 0.83
Nodes (4): handleShare(), loadShares(), renderShare(), shareStoreOf()

## Knowledge Gaps
- **35 isolated node(s):** `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY`, `VERIFY_CA`, `VERIFY_NODE_CLI` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2953 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.07080200501253132 - nodes in this community are weakly interconnected._
- **Why does `loadScope()` connect `loadScope` to `scope.test.js`, `claude-cli.test.js`, `destination.js`, `rfactory-standup.js`, `server.js`, `gateway.test.js`, `How the bot hears`, `makeRedactor`, `Plan: `e2e-*` cleanup, first slice: the read-only inventory script`, `Plan: a read-only standup from one Jira project, on the page (first slice of #59)`, `createRecord`, `web/call.js`, `refuseKeyEnv`, `Design`, `Design`, `Design`, `failed`, `Intent: Standalone mode, without the Factories`, `Steps`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0907258064516129 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `claude-cli.test.js`, `scope.test.js`, `cfactory-write.js`, `Steps`, `makeRedactor`, `destination.js`, `core/test/notes.test.js`, `rfactory-standup.js`, `server.js`, `gateway.test.js`, `lookups.test.js`, `cfactory-write.test.js`, `rfactory.test.js`, `cfactory.js`, `createGateway`, `e2e-inventory.js`, `loadScope`, `openai-responses.test.js`, `e2e-remove.js`, `test cfactory.test.js`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `standup.test.js`, `run.js`, `refuseKeyEnv`, `bot run()`, `core/test/actions.test.js`, `Intent: Standalone mode, without the Factories`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.046464646464646465 - nodes in this community are weakly interconnected._