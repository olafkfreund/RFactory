# Graph Report - 28-card-descriptions  (2026-12-17)

## Corpus Check
- 508 files · ~844,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 10, .nix 6, .lock 1)

## Summary
- 6164 nodes · 10663 edges · 385 communities (352 shown, 33 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1373 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c09f0e2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- podSelector
- cli.test.js
- claude-cli.test.js
- createLifecycle
- createGrantManager
- cfactory-write.js
- Plan: run RFactory in the factory cluster
- desktop.js
- containers
- rules
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- containers
- runner.js
- podSelector
- server.test.js
- destination.js
- avatar-state.test.js
- proxy.js
- github-web.test.js
- agents.test.js
- core/test/notes.test.js
- steps
- createHearing
- Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)
- e2e-remove.test.js
- share.test.js
- createPublications
- ref_node_assert
- hearing.test.js
- test/board.test.js
- lookups.test.js
- captions
- stt-bridge.test.js
- deflate.js
- reads.js
- gitlab.js
- verify.test.js
- rfactory.test.js
- cfactory.js
- Plan: one live test call with 5-10 team members talking to Factory
- inflate.js
- verify net.sh
- verify profiles.sh
- providers
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- items.test.js
- Plan: project-aware calls, slice A (project-aware reads)
- createInvestigationManager
- proxy.js
- protocol.js
- Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest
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
- spec
- Spec: One test-stage watch per project call
- bot bot/package.json
- createMeetings
- trees.js
- createInvestigationManager
- live-view.test.js
- checkFacts
- Display
- ref_node_crypto
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- spec
- web/call.js
- core/package.json
- steps
- bot run()
- Design
- Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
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
- server.js
- Design
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- meeting-browser.test.js
- des.js
- web/test/actions.test.js
- logging.js
- Design
- ref_node_fs
- Design
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- Debug
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- H264Decoder
- k11.sh
- k3d mk-tls.sh
- openai-responses.test.js
- verify liveview.sh
- web/test/notes.test.js
- client.test.js
- with
- GestureHandler
- net.js
- lifecycle.js
- web/notes.js
- rfactory-auth.js
- jira.test.js
- crypto.js
- u8ArrayToBigInt
- Cursor
- startup-timing.js
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- cfactory.js
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- points
- vm-call.js
- Spec: call the bot "Factory"
- check-egress.test.sh
- scoped
- gateway.test.js
- md5.js
- TightDecoder
- readiness.sh
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- agent-tools.test.js
- desktop-routes.js
- anchors
- name
- k8s-lifecycle.test.js
- project
- teams-tap-spike.js
- greet
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- el
- Intent: run a Claude terminal from the call, and show it
- Plan: RFactory README and feature list (slice 1)
- Plan: Approve Jira follow-ups through the existing action manager
- Intent: run RFactory in the factory cluster like the other Factory services
- gateway.test.js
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
- effects.js
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Design
- createCfactorySource
- spec
- hard
- ports
- anchors
- createProxy
- rbac.yaml
- Role rfactory-runner
- Design
- anchors
- afterJoin
- spec
- Avatar portraits
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- web/notes.js
- steps
- Service rfactory-proxy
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
- loadScope
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- Steps
- Deployment rfactory-runner
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- Design
- Intent: the first question after the bot joins is heard in Meet captions mode
- Design
- Plan: Approve durable card descriptions from the call
- loadRoles
- containers
- scope.test.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- RFB
- Plan: one live test call with 5-10 team members talking to Factory
- `e2e-*` cleanup operator runbook
- containers
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- guard.test.js
- createCallManager
- Design
- spec
- observer.js
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Intent: in-call agents, the model with live tools, provider chosen per call
- Spec: RFactory README and feature list (slice 1)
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
- handleCall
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
- Deployment rfactory-proxy
- metadata
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- handleCall
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- storageclass.yaml
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- Socket
- callevents.js
- stt
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- protocol.test.js
- Intent: Enforce an egress limit for the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- Plan: enforce an egress limit for the RFactory pod
- namespace.yaml
- metadata
- ref_node_stream
- createRecord
- steps
- roleRef
- loadActions
- Intent: Turn standup follow-ups into approved Jira changes
- join
- Plan: Give every Factory meeting a project workspace
- C5. Tools and wrapper (`web/agent-tools.js`)
- makeRedactor
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Deployment rfactory-runner
- Design
- subjects
- Spec: Approved Jira follow-ups from call notes
- promote
- shell-browser.test.js
- containers
- containers
- observer.js
- meta
- deflator.js
- Plan: `rfactory` CLI, slice A: sign in, read, join and leave
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- crypto.js
- securityContext
- Plan: project-aware calls, slice A (project-aware reads)
- Design
- env
- namespace.yaml
- permissions
- Intent: Answer "Factory, what's next?" from the project's ready queue
- Spec: the bot hears in audio mode, and joins Meet on the first try
- Spec: Show Factory's readiness on the project call page
- Spec: Approve durable card descriptions from the call
- ports
- spec
- securityContext
- web
- Design
- Spec: Establish a desktop startup latency baseline
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- cap
- createApi
- readRows

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 60 edges
3. `loadScope()` - 51 edges
4. `createCallManager()` - 51 edges
5. `createLifecycle()` - 46 edges
6. `createApp()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `run()` - 36 edges
10. `createActionManager()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Alternatives rejected` --references--> `afterJoin()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Risks` --references--> `failureReport()`  [INFERRED]
  spec/2026-11-26-1-zoom-guest-calls.md → bot/run.js
- `Steps` --references--> `event()`  [INFERRED]
  plan/2026-11-21-16-own-speech-to-text.md → bot/test/stt-bridge.test.js
- `Post-merge` --references--> `compareAfter()`  [INFERRED]
  plan/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- `Deviations` --references--> `readInventoryConfig()`  [INFERRED]
  plan/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (385 total, 33 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (13): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+5 more)

### Community 2 - "rfb.js"
Cohesion: 0.05
Nodes (11): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+3 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.05
Nodes (32): hashLink(), assert, bindingFor(), cardMeeting(), CLAUDE_CHOICE, deferred(), endCall(), { EventEmitter } (+24 more)

### Community 4 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 5 - "cli.test.js"
Cohesion: 0.10
Nodes (12): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+4 more)

### Community 6 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (14): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS, LOOKUP_SYSTEM_PROMPT, NOTE_SYSTEM_PROMPT (+6 more)

### Community 7 - "createLifecycle"
Cohesion: 0.09
Nodes (40): findVeth(), nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot() (+32 more)

### Community 8 - "createGrantManager"
Cohesion: 0.18
Nodes (22): binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant(), finishGrant() (+14 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.08
Nodes (22): assert, bareBlocked, bareStarted, before, card, createArgs, { createHash }, creationTarget (+14 more)

### Community 10 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.20
Nodes (14): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+6 more)

### Community 11 - "desktop.js"
Cohesion: 0.09
Nodes (19): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+11 more)

### Community 12 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 13 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.06
Nodes (24): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+16 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.09
Nodes (25): actionVisible(), { closeEvidence }, ELEVATED_ACTIONS, FINAL, { hasAllowedFields, validate, previewableText, hashPayload, canonical }, { mayCreateDescriptionIssue, deriveEffects, describe, cardWriteNeedsElevation, DESCRIPTION_CONFLICT, DESCRIPTION_UNCONFIRMED }, { parseIssueRef }, { randomUUID } (+17 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 18 - "runner.js"
Cohesion: 0.06
Nodes (41): clearInterval(), createK8s(), assert, fs, http, os, path, test (+33 more)

### Community 19 - "podSelector"
Cohesion: 0.08
Nodes (25): Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps, Tests (+17 more)

### Community 20 - "server.test.js"
Cohesion: 0.05
Nodes (27): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, http, items (+19 more)

### Community 21 - "destination.js"
Cohesion: 0.10
Nodes (29): ageOf(), approveClaude(), causes(), destinationLine(), exitFor(), fail(), main(), parse() (+21 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+4 more)

### Community 23 - "proxy.js"
Cohesion: 0.09
Nodes (16): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }, admin, assert, fakeK8s() (+8 more)

### Community 24 - "github-web.test.js"
Cohesion: 0.07
Nodes (32): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+24 more)

### Community 25 - "agents.test.js"
Cohesion: 0.08
Nodes (24): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+16 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.13
Nodes (19): hashPayload(), checkNote(), closeEvidence(), headline(), KINDS, notesHash(), sentence(), toMarkdown() (+11 more)

### Community 27 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 28 - "createHearing"
Cohesion: 0.14
Nodes (38): Steps, Steps, Steps, createCallManager(), addressed(), answer(), armQuiet(), askMeeting() (+30 more)

### Community 29 - "Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)"
Cohesion: 0.08
Nodes (21): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+13 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.13
Nodes (13): assert, { EventEmitter }, fixture(), fs, makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (29): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+21 more)

### Community 32 - "createPublications"
Cohesion: 0.14
Nodes (22): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+14 more)

### Community 33 - "ref_node_assert"
Cohesion: 0.05
Nodes (30): assert, fs, path, root, test, assert, fs, path (+22 more)

### Community 34 - "hearing.test.js"
Cohesion: 0.12
Nodes (19): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+11 more)

### Community 35 - "test/board.test.js"
Cohesion: 0.17
Nodes (15): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, shareCard(), repositoryOf(), assert (+7 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.12
Nodes (11): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), validPath(), assert (+3 more)

### Community 37 - "captions"
Cohesion: 0.15
Nodes (12): Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design, E. Docs (+4 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 40 - "reads.js"
Cohesion: 0.19
Nodes (12): C5. Tools and wrapper (`web/agent-tools.js`), { buildStandup, speakStandupHeadline }, bind(), listProjects(), standupBody(), describe(), { mapCard }, refusal() (+4 more)

### Community 41 - "gitlab.js"
Cohesion: 0.25
Nodes (6): project(), assert, json(), meta, source(), test

### Community 42 - "verify.test.js"
Cohesion: 0.07
Nodes (22): clienthello(), manifests(), media(), net, assert, CHECKS, FakeWorker, fixtureDir() (+14 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "cfactory.js"
Cohesion: 0.11
Nodes (9): assert, { Client }, http, { StreamableHTTPClientTransport }, test, tools, http, [portA, portB] (+1 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (30): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.13
Nodes (11): Steps, botName(), path, run(), assert, { EventEmitter }, fs, JoinError (+3 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "items.test.js"
Cohesion: 0.06
Nodes (32): tools(), FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab() (+24 more)

### Community 54 - "Plan: project-aware calls, slice A (project-aware reads)"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

### Community 55 - "createInvestigationManager"
Cohesion: 0.07
Nodes (60): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+52 more)

### Community 56 - "proxy.js"
Cohesion: 0.16
Nodes (15): addressBits(), BASE_PROTECTED, checkedAddresses(), crypto, dgram, dnsReply(), fs, http (+7 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.22
Nodes (8): nameAllowed(), target(), Approved spec decisions, Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Rollback

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "openai-responses.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.10
Nodes (24): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), stopShare() (+16 more)

### Community 62 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.10
Nodes (21): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, Evidence, Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card` (+13 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.09
Nodes (25): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+17 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "Profiles"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "takeInventory"
Cohesion: 0.17
Nodes (14): takeInventory(), compareBeforePhase(), preCheck(), Deviations, Done when, Evidence, Plan: `e2e-*` removal script (dry-run by default), offline tests, and operator runbook, Post-merge (+6 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.13
Nodes (6): assert, callTool(), invReplies(), invWith(), reply(), test

### Community 70 - "agent/call.js"
Cohesion: 0.07
Nodes (28): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+20 more)

### Community 71 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 72 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "createMeetings"
Cohesion: 0.18
Nodes (15): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+7 more)

### Community 75 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 76 - "createInvestigationManager"
Cohesion: 0.12
Nodes (15): 1. Keys and the scope file (decisions 1, 8), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment (+7 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 78 - "checkFacts"
Cohesion: 0.06
Nodes (38): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+30 more)

### Community 79 - "Display"
Cohesion: 0.12
Nodes (41): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+33 more)

### Community 80 - "ref_node_crypto"
Cohesion: 0.06
Nodes (32): assert, crypto, dir, fs, ids, manifest, path, test (+24 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 86 - "web/call.js"
Cohesion: 0.07
Nodes (36): CLAUDE, projectProviders(), toWhisperLanguage(), WHISPER_LANGUAGES, assert, test, Alternatives rejected, Design (+28 more)

### Community 87 - "core/package.json"
Cohesion: 0.10
Nodes (19): bin, rfactory, dependencies, @modelcontextprotocol/sdk@1.32.2, openai@7.57.0, engines, node, license (+11 more)

### Community 88 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 89 - "bot run()"
Cohesion: 0.17
Nodes (26): run(), abandon(), discardOpen(), failureReport(), findCaptionDismiss(), idleAvatar(), newGate(), onAudio() (+18 more)

### Community 90 - "Design"
Cohesion: 0.09
Nodes (21): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, AI disclosure, Alternatives rejected (+13 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.15
Nodes (12): action, events, fields(), investigation, item, readEvent(), refusalReasons, scalar() (+4 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.23
Nodes (20): createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting(), canPropose(), discard(), download() (+12 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.12
Nodes (16): adf, assert, binding, context, create, credentials, fetch(), fixture() (+8 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.12
Nodes (16): checkClaudeHome(), hasOverride(), Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover (+8 more)

### Community 98 - "reviewCard"
Cohesion: 0.15
Nodes (18): toSpeech(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, test, assert (+10 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.09
Nodes (24): compareAfter(), compareAfterPhase(), Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome (+16 more)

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
Cohesion: 0.20
Nodes (30): Steps, 3. Call and server wiring (`web/call.js`, `web/server.js`), createActionManager(), agreedRepository(), approve(), refuseElevation(), checkElevation(), detachCallEntries() (+22 more)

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
Cohesion: 0.09
Nodes (52): Steps, Steps, Steps, Steps, Steps, Steps, @rfactory/core, 5. The web app and the page (`web/server.js`, `web/public/app.js`) (+44 more)

### Community 109 - "Design"
Cohesion: 0.09
Nodes (23): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, NOTE, NOTES (+15 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.17
Nodes (11): 1. The service: `rfactory-stt`, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21), Owner decisions taken with this spec (2026-11-21) (+3 more)

### Community 112 - "meeting-browser.test.js"
Cohesion: 0.08
Nodes (28): peer(), Steps, createRecord(), files(), lastEntries(), prune(), unfinished(), unfinishedInvestigations() (+20 more)

### Community 113 - "des.js"
Cohesion: 0.10
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.09
Nodes (15): assert, binding, create, descriptionFixture(), editFixture(), elevationFixture(), { hashPayload }, hold() (+7 more)

### Community 115 - "logging.js"
Cohesion: 0.13
Nodes (5): HextileDecoder, Error(), DataChannel, rawChannelProps, ReadyStates

### Community 116 - "Design"
Cohesion: 0.33
Nodes (16): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+8 more)

### Community 117 - "ref_node_fs"
Cohesion: 0.04
Nodes (39): assert, cp, fs, os, path, test, assert, fixture() (+31 more)

### Community 118 - "Design"
Cohesion: 0.12
Nodes (11): parseDns(), assert, auth(), entry, { EventEmitter }, fs, guard, os (+3 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "Debug"
Cohesion: 0.11
Nodes (20): Deviations from the spec (approved with this plan), Decisions (2026-11-27), Decisions (copied from the approved intent and spec), Deviations from the spec (approved with this plan), Final review deviations from this plan, Open questions, Plan: a read-only standup from one Jira project, on the page (first slice of #59), Rollback (+12 more)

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

### Community 127 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (16): fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http, { ListToolsRequestSchema, CallToolRequestSchema } (+8 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "web/test/notes.test.js"
Cohesion: 0.15
Nodes (15): approveFor(), assert, { createHash }, ended(), KEYS, { loadRoles }, { makeRedactor }, noteIds() (+7 more)

### Community 130 - "client.test.js"
Cohesion: 0.11
Nodes (12): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+4 more)

### Community 131 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 133 - "net.js"
Cohesion: 0.17
Nodes (15): cidr(), contains(), ipValue(), net, preview(), validatePreview(), Decisions carried over from the approved spec, Facts checked in the real repos (+7 more)

### Community 134 - "lifecycle.js"
Cohesion: 0.13
Nodes (18): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+10 more)

### Community 135 - "web/notes.js"
Cohesion: 0.12
Nodes (14): { checkNote, sentence, headline, toMarkdown, notesHash }, endCall(), startCall(), sweep(), { hashPayload }, BUSY, { createHash, randomUUID }, FORBIDDEN (+6 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.15
Nodes (27): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+19 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (21): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+13 more)

### Community 139 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 141 - "startup-timing.js"
Cohesion: 0.12
Nodes (13): ADMISSION, BROWSER, CACHE, CAPTURE_ERRORS, ENDINGS, fs, KUBE, { performance } (+5 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "cfactory.js"
Cohesion: 0.16
Nodes (12): { Client }, inScope(), mapCard(), parseIssueRef(), STATE, { StreamableHTTPClientTransport }, Approved decisions (copied from the spec, so this plan stands alone), Plan: Review and standup from the board (#28, slice 1) (+4 more)

### Community 153 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 154 - "vm-call.js"
Cohesion: 0.40
Nodes (5): createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough }, { randomUUID, createHash }

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "scoped"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 158 - "gateway.test.js"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (14): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Decisions carried over (intent and spec, approved 2026-11-27), Deviations (+6 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.14
Nodes (12): createAgentTools(), agent, assert, clock, liveGrant(), { makeRedactor }, noBy(), result() (+4 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.15
Nodes (18): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+10 more)

### Community 165 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f04

### Community 166 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 167 - "k8s-lifecycle.test.js"
Cohesion: 0.22
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 168 - "project"
Cohesion: 0.20
Nodes (13): attemptNumber(), capture(), correlate(), keep(), main(), matches(), parse(), positive() (+5 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "greet"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "el"
Cohesion: 0.23
Nodes (15): ago(), clear(), clock(), day(), el(), fill(), loadMeetings(), loadReviewCard() (+7 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "Plan: RFactory README and feature list (slice 1)"
Cohesion: 0.14
Nodes (14): 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure), 8. `core/src/sources/cfactory.js` (+6 more)

### Community 175 - "Plan: Approve Jira follow-ups through the existing action manager"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "gateway.test.js"
Cohesion: 0.08
Nodes (20): createGateway(), call(), numberFrom(), snapshot(), DESKTOP, NAMES, SCHEMAS, STATES (+12 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "makeRedactor"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.09
Nodes (19): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+11 more)

### Community 182 - "ZRLEDecoder"
Cohesion: 0.12
Nodes (15): spawn(), after(), assert, { EventEmitter }, fs, os, { PassThrough }, path (+7 more)

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Intent: Show the Factories in the call"
Cohesion: 0.05
Nodes (35): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+27 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.08
Nodes (21): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+13 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "startup-timing.test.js"
Cohesion: 0.35
Nodes (11): connect(), handshake(), main(), out(), runPage(), { isIPv4 }, parseCookies(), parseOrigin() (+3 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.10
Nodes (17): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+9 more)

### Community 190 - "share-desktop.test.js"
Cohesion: 0.05
Nodes (33): Affected users and systems, Constraints, Intent: Standalone web standup from one local Git clone, Open questions, Problem, Proposed outcome, Alternatives rejected, Brains (+25 more)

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
Cohesion: 0.06
Nodes (57): eyes, maxDrop, mesh, anchors, file, sha256, anchors, file (+49 more)

### Community 195 - "index.js"
Cohesion: 0.07
Nodes (35): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+27 more)

### Community 196 - "logging.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 197 - "github-web.test.js"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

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
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "effects.js"
Cohesion: 0.22
Nodes (12): cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor() (+4 more)

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

### Community 215 - "createCfactorySource"
Cohesion: 0.26
Nodes (13): createCfactorySource(), call(), connect(), view(), comments(), freshness(), scopedCards(), withClient() (+5 more)

### Community 216 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 217 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 218 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 219 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 220 - "createProxy"
Cohesion: 0.33
Nodes (12): createProxy(), addresses(), answerDns(), entryFor(), handleConnect(), handleForward(), serve(), drain() (+4 more)

### Community 221 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 222 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

### Community 223 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 224 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 225 - "afterJoin"
Cohesion: 0.22
Nodes (11): afterJoin(), captions(), Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: the first question after the bot joins is heard in Meet captions mode, Rollback, Steps (+3 more)

### Community 226 - "spec"
Cohesion: 0.18
Nodes (11): podAntiAffinity, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, nodeSelector, serviceAccountName, volumes, spec (+3 more)

### Community 227 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 237 - "web/notes.js"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 238 - "steps"
Cohesion: 0.27
Nodes (11): GITHUB_TOKEN, steps, steps, env, id, if, name, run (+3 more)

### Community 239 - "Service rfactory-proxy"
Cohesion: 0.20
Nodes (10): Service rfactory-proxy, app.kubernetes.io/name, app.kubernetes.io/name, matchLabels, apiVersion, kind, spec, clusterIP (+2 more)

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
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Share one selected Factory card after approval, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 244 - "Design"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Standalone web standup from one local Git clone, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 245 - "shares.test.js"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Let an MCP agent propose a card action, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 246 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.14
Nodes (11): source, commit, path, repo, { CALL_EVENTS }, crypto, fs, os (+3 more)

### Community 247 - "agent-endpoint.test.js"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

### Community 248 - "RFactory"
Cohesion: 0.13
Nodes (26): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+18 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.07
Nodes (43): idle(), setCameraRenderer(), checkClaudeModel(), checkOpenAiDestination(), DESTINATIONS, fs, LISTEN, loadJiraWriteBindings() (+35 more)

### Community 252 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome

### Community 253 - "Steps"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 254 - "Deployment rfactory-runner"
Cohesion: 0.20
Nodes (9): apiVersion, kind, Deployment rfactory-runner, Service rfactory-runner, Service rfactory-runner-api, apiVersion, kind, apiVersion (+1 more)

### Community 255 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 256 - "Design"
Cohesion: 0.17
Nodes (11): 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design, Open questions (+3 more)

### Community 257 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.20
Nodes (9): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem (+1 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "Plan: Approve durable card descriptions from the call"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve durable card descriptions from the call, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 260 - "loadRoles"
Cohesion: 0.18
Nodes (11): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+3 more)

### Community 261 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 262 - "scope.test.js"
Cohesion: 0.30
Nodes (11): get(), labels, link(), listSources(), projectLink(), questionStates, recapStates, refresh() (+3 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "RFB"
Cohesion: 0.08
Nodes (3): RFB, clientToElement(), Warn()

### Community 265 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.15
Nodes (13): wait(), bash(), read(), readiness(), Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Open questions (+5 more)

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 268 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.22
Nodes (9): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+1 more)

### Community 269 - "guard.test.js"
Cohesion: 0.08
Nodes (35): binding(), cidrFamily(), command(), createApi(), createGuard(), apply(), counters(), heartbeat() (+27 more)

### Community 270 - "createCallManager"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 271 - "Design"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "spec"
Cohesion: 0.22
Nodes (7): count(), fs, main(), path, CLAIM, COUNT, WORDS

### Community 273 - "observer.js"
Cohesion: 0.28
Nodes (8): [chrome, dir], close(), controller, endWatch, fs, path, stop(), stopped

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome

### Community 277 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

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
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.12
Nodes (14): Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests, Deviations, Done when, Evidence (+6 more)

### Community 285 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.15
Nodes (9): anchors, file, sha256, f17, assert, { chromium }, fs, path (+1 more)

### Community 288 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.33
Nodes (14): announce(), decideShare(), handleShare(), loadShares(), renderShare(), shareStoreOf(), validProviders(), wireProjectCall() (+6 more)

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
Cohesion: 0.17
Nodes (11): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design (+3 more)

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

### Community 298 - "handleCall"
Cohesion: 0.39
Nodes (9): formatProvider(), handleCall(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderLimits(), renderNote() (+1 more)

### Community 299 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.09
Nodes (19): Affected users and systems, Constraints, Intent: Propose a backlog card from an approved standup action item, Open questions, Problem, Proposed outcome, Approval (2026-11-27), Choices made in this plan (for approval with it) (+11 more)

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome

### Community 301 - "RFactory operator guide"
Cohesion: 0.13
Nodes (15): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Credential provisioning, Jira follow-ups, Local Git clone, Meeting workspaces, Opt-in and `jira_write` binding (+7 more)

### Community 302 - "rbac.yaml"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Propose a backlog card from an approved standup action item, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 303 - "Role rfactory-runner"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve Jira follow-ups through the existing action manager, Post-merge, Review triage, Rollback, Steps (+1 more)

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
Cohesion: 0.13
Nodes (15): Agents (MCP), Approved Jira follow-ups from call notes, Deployment, Elevated builds, Feature list, GitLab, How the bot hears, Jira (+7 more)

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
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 313 - "current"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 314 - "Design"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 316 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 317 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 318 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.25
Nodes (7): Decisions (2026-11-27), Decisions (approved intent and spec), Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 319 - "handleCall"
Cohesion: 0.13
Nodes (15): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 320 - "e2e-remove.js"
Cohesion: 0.13
Nodes (34): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, comparePartial(), defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+26 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 327 - "callevents.js"
Cohesion: 0.25
Nodes (6): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES

### Community 328 - "stt"
Cohesion: 0.25
Nodes (8): stt, digest, if, needs, outputs, runs-on, timeout-minutes, outputs

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "protocol.test.js"
Cohesion: 0.17
Nodes (6): assert, fs, net, os, path, { test }

### Community 331 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome

### Community 332 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification

### Community 333 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests

### Community 334 - "namespace.yaml"
Cohesion: 0.29
Nodes (6): argocd.argoproj.io/sync-options, apiVersion, kind, metadata, annotations, name

### Community 335 - "metadata"
Cohesion: 0.33
Nodes (7): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata

### Community 336 - "ref_node_stream"
Cohesion: 0.33
Nodes (12): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+4 more)

### Community 337 - "createRecord"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "steps"
Cohesion: 0.12
Nodes (15): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline (+7 more)

### Community 339 - "roleRef"
Cohesion: 0.57
Nodes (7): roleRef, roleRef, roleRef, roleRef, apiGroup, kind, name

### Community 340 - "loadActions"
Cohesion: 0.39
Nodes (9): decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions(), renderJiraAction() (+1 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "join"
Cohesion: 0.06
Nodes (42): guestHelper(), releaseAttempt(), checkFactsDetailed(), join(), addInitScript(), Affected users and systems, Constraints, Decisions (2026-11-28) (+34 more)

### Community 343 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.28
Nodes (6): createGithubRead(), newest(), request(), repoUrl(), { TextDecoder }, 2. The connection: Jira Cloud's REST API, directly

### Community 344 - "C5. Tools and wrapper (`web/agent-tools.js`)"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Release the speech queue when a lookup cue is cancelled, Open questions, Problem, Proposed outcome

### Community 345 - "makeRedactor"
Cohesion: 0.05
Nodes (63): pageLeft(), leftConfirmed(), watchLeft(), revalidate(), base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans() (+55 more)

### Community 346 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 347 - "Deployment rfactory-runner"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 348 - "Design"
Cohesion: 0.33
Nodes (5): Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 349 - "subjects"
Cohesion: 0.57
Nodes (7): subjects, subjects, subjects, subjects, kind, name, namespace

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 351 - "promote"
Cohesion: 0.29
Nodes (7): GITOPS_PAT, promote, env, if, needs, runs-on, timeout-minutes

### Community 352 - "shell-browser.test.js"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Release the speech queue when a lookup cue is cancelled, Verification

### Community 353 - "containers"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show Factory's readiness on the project call page, Open questions, Problem, Proposed outcome

### Community 354 - "containers"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 355 - "observer.js"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose a card action, Verification

### Community 356 - "meta"
Cohesion: 0.29
Nodes (7): jobs, meta, if, outputs, runs-on, timeout-minutes, tag

### Community 357 - "deflator.js"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

### Community 358 - "Plan: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.29
Nodes (6): Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Steps, Tests

### Community 359 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 361 - "securityContext"
Cohesion: 0.33
Nodes (6): type, runAsNonRoot, runAsUser, seccompProfile, sysctls, securityContext

### Community 362 - "Plan: project-aware calls, slice A (project-aware reads)"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 363 - "Design"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification

### Community 364 - "env"
Cohesion: 0.33
Nodes (6): env, GITOPS_PATH, GITOPS_REPO, SIGNER_IDENTITY, STT_IMAGE, WEB_IMAGE

### Community 366 - "permissions"
Cohesion: 0.53
Nodes (6): attestations, contents, id-token, packages, permissions, permissions

### Community 367 - "Intent: Answer "Factory, what's next?" from the project's ready queue"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome

### Community 368 - "Spec: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 369 - "Spec: Show Factory's readiness on the project call page"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Show Factory's readiness on the project call page, Verification

### Community 370 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 371 - "ports"
Cohesion: 0.40
Nodes (5): name, port, protocol, targetPort, ports

### Community 372 - "spec"
Cohesion: 0.40
Nodes (5): spec, strategy, template, type, metadata

### Community 373 - "securityContext"
Cohesion: 0.40
Nodes (5): type, runAsNonRoot, runAsUser, seccompProfile, securityContext

### Community 374 - "web"
Cohesion: 0.40
Nodes (5): web, if, needs, runs-on, timeout-minutes

### Community 375 - "Design"
Cohesion: 0.40
Nodes (5): 1. The bot reports a failed join (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Design, The intent's open questions

### Community 376 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.40
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 377 - "Role rfactory-proxy"
Cohesion: 0.50
Nodes (4): Role rfactory-proxy, apiVersion, kind, metadata

### Community 378 - "RoleBinding rfactory-proxy"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-proxy, apiVersion, kind, metadata

### Community 379 - "RoleBinding rfactory-runner"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-runner, apiVersion, kind, metadata

### Community 380 - "RoleBinding rfactory-reaper"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-reaper, apiVersion, kind, metadata

### Community 381 - "Role rfactory-guard"
Cohesion: 0.50
Nodes (4): Role rfactory-guard, apiVersion, kind, metadata

### Community 382 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 384 - "readRows"
Cohesion: 1.00
Nodes (3): readRows(), push(), receiveLine()

## Knowledge Gaps
- **35 isolated node(s):** `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY`, `VERIFY_CA`, `VERIFY_NODE_CLI` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3143 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `agent-endpoint.test.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **What connects `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `cfactory-write.js`, `destination.js`, `core/test/notes.test.js`, `Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)`, `createPublications`, `hearing.test.js`, `test/board.test.js`, `lookups.test.js`, `rfactory.test.js`, `gateway.test.js`, `e2e-inventory.js`, `e2e-remove.js`, `test cfactory.test.js`, `bot run()`, `reviewCard`, `core/test/actions.test.js`, `server.js`, `ref_node_fs`, `Intent: Enforce an egress limit for the RFactory pod`, `RFactory`, `loadScope`, `openai-responses.test.js`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0896551724137931 - nodes in this community are weakly interconnected._
- **Why does `RFB` connect `RFB` to `rfb.js`, `Websock`, `Plan: one live test call with 5-10 team members talking to Factory`, `logging.js`, `agent-endpoint.test.js`, `RSAAESAuthenticationState`, `Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.046464646464646465 - nodes in this community are weakly interconnected._