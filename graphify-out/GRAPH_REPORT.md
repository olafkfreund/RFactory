# Graph Report - RFactory  (2026-12-17)

## Corpus Check
- 474 files · ~785,353 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 8, .nix 6, .graphql 1)

## Summary
- 5629 nodes · 9373 edges · 381 communities (364 shown, 17 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1228 edges (avg confidence: 0.91)
- Token cost: 316,908 input · 0 output

## Graph Freshness
- Built from commit: `fa1529df`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- Design
- runner.js
- test/call.test.js
- checkFacts
- createCallManager
- claude-cli.js
- gateway.js
- agent.test.js
- core/package.json
- run.js
- desktop.js
- guard.test.js
- running
- runner.test.js
- k8s-policy.js
- join
- github.test.js
- rfactory-standup.js
- speak
- server.test.js
- cli.test.js
- avatar-state.test.js
- Profiles
- gateway.test.js
- Steps
- Steps
- rfactory-standup.js
- How the bot hears
- cfactory-write.test.js
- lookups.test.js
- viewer/board.test.js
- claude-cli.test.js
- avatar-renderer.test.js
- tts.test.js
- client.test.js
- profiles.test.js
- Plan: run RFactory in the factory cluster
- stt-bridge.test.js
- client.test.js
- createRecord
- proxy.test.js
- verify.test.js
- desktop-routes.js
- speak
- Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner
- Intent: Propose a backlog card from an approved standup action item
- verify net.sh
- verify profiles.sh
- lookup-endpoint.test.js
- project
- spike hello-call.test.js
- viewer/board.test.js
- boundedJson
- proxy.test.js
- agent.test.js
- proxy.test.js
- protocol.js
- web/test/actions.test.js
- Plan: Agent workspace, a disposable desktop per call (#3)
- encode
- lifecycle.js
- share-desktop.test.js
- Design
- Plan: Agent workspace, a disposable desktop per call (#3)
- reaper reaper.test.js
- jira-write.js
- checkFacts
- refresh.js
- test cfactory.test.js
- agent.test.js
- facts.js
- pod.test.js
- bot bot/package.json
- Design
- profiles.test.js
- Design
- meeting-browser.test.js
- Design
- client.js
- ref_node_stream
- Design
- spike spike/package.json
- profile.test.js
- test run.test.js
- ref_node_fs
- web/call.js
- core/package.json
- Intent: the bot hears the call itself (its own speech-to-text)
- bot run()
- desktop.test.js
- Design
- test/board.test.js
- desktop desktop/package.json
- Design
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- lookup-endpoint.js
- cfactory-write.js
- Intent: in-call agents, the model with live tools, provider chosen per call
- live-view.test.js
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- protocol.test.js
- Spec: the bot hears the call itself (its own speech-to-text)
- verify lifecycle.sh
- Design
- ollama-standup.js
- Design
- k3d gate.sh
- gateway.js
- ref_node_assert
- rfactory.js
- shell-browser.test.js
- ref_node_http
- createMeetings
- boundary.test.js
- createActionManager
- Intent: call the bot "Factory"
- gateway.test.js
- Intent: see why Meet refuses the call bot, and recover from it
- Spec: in-call agents, slice 1: live read-only lookups
- verify e2e.sh
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- k11.sh
- k3d mk-tls.sh
- a
- verify liveview.sh
- Plan: Phase 3, act on the Factories from the call
- fake-github-mcp.js
- Spec: Phase 3, act on the Factories from the call
- logSafeWindow
- profiles.js
- ref_node_net
- ref_node_os
- rfactory-auth.js
- jira.test.js
- local-git.test.js
- meetings.test.js
- hashLink
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- ref_node_child_process
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- Node
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- Spec: call the bot "Factory"
- check-egress.test.sh
- Spec: one live test call with 5-10 team members talking to Factory
- Plan: Give every Factory meeting a project workspace
- connect
- readme.test.js
- stt.test.js
- takeInventory
- Desktop VMs on the k3d factory cluster
- desktop-routes.js
- tts.js
- with
- Design
- Socket
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- Intent: run a Claude terminal from the call, and show it
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- createGateway
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- spec/2026-11-17-2-standalone-mode.md
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- tts.test.js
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
- agent-endpoint.test.js
- index.js
- source-guard.test.js
- Plan: cleanup day for the p620 RFactory pod leftovers
- desktop-routes.test.js
- theme.js
- desktop-ui.test.js
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- Design
- bootstrap-secrets.sh
- createHearing
- assert-signature-location.sh
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Plan: Agent workspace, a disposable desktop per call (#3)
- pod.test.js
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Standalone mode S1: end-to-end results (#2 step 10)
- spec
- hard
- ports
- net.js
- rbac.yaml
- Role rfactory-runner
- Design
- Spec: Publish approved standup notes to Confluence
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- scope.test.js
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Socket
- scoped
- actions-record.test.js
- cardMeeting
- stt.test.js
- linear.test.js
- Intent: redact credentials that wrap across log lines
- Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- Plan: Read the current call's elevation grant over MCP
- Plan: Phase 1a, a text standup in the web UI
- shell-browser.test.js
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Standalone web standup from one local Git clone
- Plan: Let an MCP agent propose a card action
- createGuard
- validNumber
- allowlist.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- makeRedactor
- Intent: Answer "Factory, what's next?" from the project's ready queue
- Plan: Measure and test one desktop boot saving
- Plan: Require elevation for card edits that can start a build
- How the bot hears
- a
- protocol.test.js
- Design
- containers
- loadRoles
- items.test.js
- meeting.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Plan: Approve durable card descriptions from the call
- Plan: one live test call with 5-10 team members talking to Factory
- `e2e-*` cleanup operator runbook
- containers
- Spec: RFactory README and feature list (slice 1)
- guard.test.js
- Plan: run RFactory in the factory cluster
- k14 results: agent workspace desktops on k3d with KubeVirt
- Plan: project-aware calls, slice B (writes for every project)
- Plan: Publish approved standup notes to Confluence
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- readRows
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Plan: redact credentials that wrap across log lines
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: Release the speech queue when a lookup cue is cancelled
- Plan: Phase 0, the Linux call test
- redactString
- README.md
- wireProjectCall
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- Plan: rebuild and pin the runner and guest images (#134)
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- Intent: Require elevation for card edits that can start a build
- RFactory operator guide
- Plan: Propose a backlog card from an approved standup action item
- Plan: Approve Jira follow-ups through the existing action manager
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- RFactory
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- Plan: Review and standup from the board (#28, slice 1)
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Plan: Voice shortcut "Factory, what's next?" (#111)
- Plan: in-call agents, slice 1: live read-only lookups
- Intent: the first question after the bot joins is heard in Meet captions mode
- cap
- web
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- loadActions
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- ref_node_crypto
- lookupCueCall
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Steps
- Intent: run the desktop runner and guest from main
- effects.js
- Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)
- Plan: Show Factory's readiness on the project call page
- Design
- Deployment rfactory-proxy
- el
- Intent: Turn standup follow-ups into approved Jira changes
- Plan: see why Meet refuses the call bot, and recover from it
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- spec/2026-12-12-27-grant-status.md
- storageclass.yaml
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- createCfactorySource
- stt
- Spec: Approved Jira follow-ups from call notes
- Intent: Enforce an egress limit for the RFactory pod
- Spec: Release the speech queue when a lookup cue is cancelled
- Intent: Show Factory's readiness on the project call page
- Plan: enforce an egress limit for the RFactory pod
- Spec: Let an MCP agent propose a card action
- redact.test.js
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- @modelcontextprotocol/sdk
- signin.sh
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- securityContext
- env
- permissions
- Spec: Show Factory's readiness on the project call page
- Spec: One test-stage watch per project call
- ports
- spec
- securityContext
- web
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- Spec: Propose a backlog card from an approved standup action item
- Spec: Approve durable card descriptions from the call

## God Nodes (most connected - your core abstractions)
1. `makeRedactor()` - 63 edges
2. `loadScope()` - 55 edges
3. `createCallManager()` - 51 edges
4. `createApp()` - 47 edges
5. `createLifecycle()` - 46 edges
6. `createInvestigationManager()` - 38 edges
7. `checkFacts()` - 38 edges
8. `run()` - 37 edges
9. `createActionManager()` - 35 edges
10. `logSafeWindow()` - 34 edges

## Surprising Connections (you probably didn't know these)
- `1. The readiness-check tool (slice 1, code)` --references--> `captions()`  [INFERRED]
  spec/2026-11-27-57-multi-participant-test.md → bot/run.js
- `Alternatives rejected` --references--> `afterJoin()`  [INFERRED]
  spec/2026-11-27-56-first-question-captions.md → bot/run.js
- `Risks` --references--> `failureReport()`  [INFERRED]
  spec/2026-11-26-1-zoom-guest-calls.md → bot/run.js
- `Prerequisites (named revisions)` --references--> `createActionManager()`  [INFERRED]
  plan/2026-11-17-3-agent-workspace.md → web/actions.js
- `Steps` --references--> `refuseElevation()`  [INFERRED]
  plan/2026-12-12-22-dispatch-elevation.md → web/actions.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (381 total, 17 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "Design"
Cohesion: 0.09
Nodes (13): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+5 more)

### Community 2 - "runner.js"
Cohesion: 0.10
Nodes (22): clearInterval(), createK8s(), fs, clientStatus(), createHandler(), createUpgrade(), crypto, dgram (+14 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.07
Nodes (9): assert, CLAUDE_CHOICE, { EventEmitter }, fs, OPENAI_CHOICE, os, path, providerBinding (+1 more)

### Community 4 - "checkFacts"
Cohesion: 0.11
Nodes (29): guestHelper(), checkFacts(), checkFactsDetailed(), assert, checked(), snapshot, test, join() (+21 more)

### Community 5 - "createCallManager"
Cohesion: 0.10
Nodes (19): checkClaudeModel(), checkOpenAiDestination(), { createHash }, destinationHash(), fs, path, turn(), OpenAI (+11 more)

### Community 6 - "claude-cli.js"
Cohesion: 0.14
Nodes (16): mapCard(), 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure) (+8 more)

### Community 7 - "gateway.js"
Cohesion: 0.09
Nodes (38): nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach() (+30 more)

### Community 8 - "agent.test.js"
Cohesion: 0.17
Nodes (23): allows(), binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+15 more)

### Community 9 - "core/package.json"
Cohesion: 0.11
Nodes (21): authenticatedClient(), getClient(), invoke(), { Client }, confirmsDescription(), createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+13 more)

### Community 10 - "run.js"
Cohesion: 0.20
Nodes (14): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+6 more)

### Community 11 - "desktop.js"
Cohesion: 0.30
Nodes (11): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+3 more)

### Community 12 - "guard.test.js"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "running"
Cohesion: 0.11
Nodes (22): JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), LINEAR_BODY, LINEAR_PREFIX (+14 more)

### Community 14 - "runner.test.js"
Cohesion: 0.08
Nodes (20): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+12 more)

### Community 15 - "k8s-policy.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "join"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "github.test.js"
Cohesion: 0.07
Nodes (35): revalidate(), Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Steps, Tests, Approval (2026-11-27) (+27 more)

### Community 18 - "rfactory-standup.js"
Cohesion: 0.12
Nodes (25): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+17 more)

### Community 19 - "speak"
Cohesion: 0.08
Nodes (25): Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps, Tests, Decisions (carried from the approved intent and spec) (+17 more)

### Community 20 - "server.test.js"
Cohesion: 0.05
Nodes (27): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, http, items (+19 more)

### Community 21 - "cli.test.js"
Cohesion: 0.10
Nodes (12): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+4 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+4 more)

### Community 23 - "Profiles"
Cohesion: 0.17
Nodes (5): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }

### Community 24 - "gateway.test.js"
Cohesion: 0.12
Nodes (15): { Client }, { execFile }, { promisify }, READ_TOOLS, RECORDED, { StdioClientTransport }, assert, conn() (+7 more)

### Community 25 - "Steps"
Cohesion: 0.08
Nodes (25): composeAgents(), agentClient(), agents, answer(), assert, cards, { Client }, compose() (+17 more)

### Community 26 - "Steps"
Cohesion: 0.15
Nodes (17): hashPayload(), checkNote(), closeEvidence(), KINDS, notesHash(), sentence(), toMarkdown(), assert (+9 more)

### Community 27 - "rfactory-standup.js"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 28 - "How the bot hears"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 29 - "cfactory-write.test.js"
Cohesion: 0.08
Nodes (22): assert, bareBlocked, bareStarted, before, card, createArgs, { createHash }, creationTarget (+14 more)

### Community 30 - "lookups.test.js"
Cohesion: 0.13
Nodes (13): assert, { EventEmitter }, fixture(), fs, makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "viewer/board.test.js"
Cohesion: 0.14
Nodes (16): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+8 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.14
Nodes (23): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+15 more)

### Community 33 - "avatar-renderer.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 34 - "tts.test.js"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "client.test.js"
Cohesion: 0.13
Nodes (19): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, { Client }, scopedCards(), shareCard() (+11 more)

### Community 36 - "profiles.test.js"
Cohesion: 0.12
Nodes (11): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), validPath(), assert (+3 more)

### Community 37 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.14
Nodes (13): A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design (+5 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.07
Nodes (15): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+7 more)

### Community 39 - "client.test.js"
Cohesion: 0.11
Nodes (12): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+4 more)

### Community 40 - "createRecord"
Cohesion: 0.15
Nodes (16): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests, Waves, Steps, createRecord() (+8 more)

### Community 41 - "proxy.test.js"
Cohesion: 0.11
Nodes (11): createApi(), assert, auth(), entry, { EventEmitter }, fs, guard, os (+3 more)

### Community 42 - "verify.test.js"
Cohesion: 0.08
Nodes (18): assert, CHECKS, FakeWorker, fixtureDir(), fs, guardRun(), http, INPUT (+10 more)

### Community 43 - "desktop-routes.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "speak"
Cohesion: 0.12
Nodes (11): createLookupEndpoint(), http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, answer, assert (+3 more)

### Community 45 - "Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner"
Cohesion: 0.13
Nodes (15): clearCaptionsNotice(), findCaptionDismiss(), watchCaptionsDialog(), Design, Deviations, Done when, Evidence, Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner (+7 more)

### Community 46 - "Intent: Propose a backlog card from an approved standup action item"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Propose a backlog card from an approved standup action item, Open questions, Problem, Proposed outcome, Deviations, Implementation record (+4 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "lookup-endpoint.test.js"
Cohesion: 0.13
Nodes (14): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS, LOOKUP_SYSTEM_PROMPT, NOTE_SYSTEM_PROMPT (+6 more)

### Community 50 - "project"
Cohesion: 0.15
Nodes (30): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.08
Nodes (18): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate }, TERMINAL, Steps (+10 more)

### Community 52 - "viewer/board.test.js"
Cohesion: 0.08
Nodes (35): ACTION_HEADERS, decided(), decideInvestigation(), formatProvider(), grantRefresh, handleCall(), handleInvestigation(), INVESTIGATION_LIVE (+27 more)

### Community 53 - "boundedJson"
Cohesion: 0.20
Nodes (11): perform(), get(), run(), boundedJson(), createGithubRead(), newest(), request(), repoUrl() (+3 more)

### Community 54 - "proxy.test.js"
Cohesion: 0.22
Nodes (8): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests, recordLookup()

### Community 55 - "agent.test.js"
Cohesion: 0.07
Nodes (60): count(), COUNT_CLAIM, createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall() (+52 more)

### Community 56 - "proxy.test.js"
Cohesion: 0.13
Nodes (30): addressBits(), BASE_PROTECTED, checkedAddresses(), createProxy(), addresses(), answerDns(), entryFor(), handleConnect() (+22 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "web/test/actions.test.js"
Cohesion: 0.08
Nodes (33): pageLeft(), leftConfirmed(), watchLeft(), resolveListen(), Approved spec decisions, Decisions (2026-11-28), Deviations, Open questions (+25 more)

### Community 59 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "encode"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "lifecycle.js"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 62 - "share-desktop.test.js"
Cohesion: 0.15
Nodes (13): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, Evidence, Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card` (+5 more)

### Community 63 - "Design"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "jira-write.js"
Cohesion: 0.31
Nodes (12): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+4 more)

### Community 67 - "checkFacts"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "refresh.js"
Cohesion: 0.22
Nodes (11): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+3 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.13
Nodes (7): assert, callTool(), invReplies(), invWith(), reply(), src(), test

### Community 70 - "agent.test.js"
Cohesion: 0.06
Nodes (32): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+24 more)

### Community 71 - "facts.js"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "pod.test.js"
Cohesion: 0.15
Nodes (34): Steps, Steps, createCallManager(), addressed(), answer(), armQuiet(), askMeeting(), audio() (+26 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "Design"
Cohesion: 0.16
Nodes (15): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+7 more)

### Community 75 - "profiles.test.js"
Cohesion: 0.17
Nodes (11): admin, assert, fakeK8s(), fixture(), fs, { hkdfSync }, MASTER, os (+3 more)

### Community 76 - "Design"
Cohesion: 0.12
Nodes (15): 1. Keys and the scope file (decisions 1, 8), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment (+7 more)

### Community 77 - "meeting-browser.test.js"
Cohesion: 0.17
Nodes (11): peer(), assert, { chromium }, { EventEmitter, once }, fixture(), fs, { loadRoles }, { makeRedactor } (+3 more)

### Community 78 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, CFactory source (`core/src/sources/cfactory.js`), Claude Code CLI brain (`core/src/brains/claude-cli.js`), Data, Decisions on the intent's open questions (recommended), Design, Risks, Sign-in (+5 more)

### Community 79 - "client.js"
Cohesion: 0.08
Nodes (53): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+45 more)

### Community 80 - "ref_node_stream"
Cohesion: 0.18
Nodes (9): post(), assert, { Duplex }, { test }, createVmSpawn(), { EventEmitter }, firstLine(), { PassThrough } (+1 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "profile.test.js"
Cohesion: 0.10
Nodes (26): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+18 more)

### Community 84 - "test run.test.js"
Cohesion: 0.07
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.10
Nodes (16): assert, { chromium }, fs, path, test, assert, fs, path (+8 more)

### Community 86 - "web/call.js"
Cohesion: 0.08
Nodes (35): projectProviders(), toWhisperLanguage(), WHISPER_LANGUAGES, assert, test, Alternatives rejected, Design, Risks (+27 more)

### Community 87 - "core/package.json"
Cohesion: 0.13
Nodes (16): bin, rfactory, dependencies, openai@7.57.0, devDependencies, graphql@16.15.0, engines, node (+8 more)

### Community 88 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.15
Nodes (16): previewableText(), containsPreviewCredential(), containsSpokenCredential(), containsNormalisedSecret(), Design, Deviations, Done when, Evidence (+8 more)

### Community 89 - "bot run()"
Cohesion: 0.18
Nodes (25): run(), abandon(), afterJoin(), discardOpen(), failureReport(), idleAvatar(), newGate(), onAudio() (+17 more)

### Community 90 - "desktop.test.js"
Cohesion: 0.09
Nodes (21): speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Tests, AI disclosure, Alternatives rejected (+13 more)

### Community 91 - "Design"
Cohesion: 0.15
Nodes (12): 1. A turn context, not a model-chosen scope, 2. The lookup tools (`core/src/lookups.js`, new), 3. The Claude brain gets the tools (`core/src/brains/claude-cli.js`), 4. Credentials, destination and egress, 5. The call (`web/call.js`), 6. The record (#10), Alternatives rejected, Amendments (owner, 2026-11-26, after the plan review) (+4 more)

### Community 92 - "test/board.test.js"
Cohesion: 0.15
Nodes (12): action, events, fields(), investigation, item, readEvent(), refusalReasons, scalar() (+4 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "Design"
Cohesion: 0.05
Nodes (75): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+67 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.14
Nodes (14): project(), adf, assert, binding, context, create, credentials, fetch() (+6 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "lookup-endpoint.js"
Cohesion: 0.12
Nodes (16): checkClaudeHome(), hasOverride(), Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover (+8 more)

### Community 98 - "cfactory-write.js"
Cohesion: 0.18
Nodes (18): toSpeech(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build(), freshness() (+10 more)

### Community 99 - "Intent: in-call agents, the model with live tools, provider chosen per call"
Cohesion: 0.09
Nodes (24): compareAfter(), compareAfterPhase(), Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome (+16 more)

### Community 100 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 101 - "k3d k14-env.sh"
Cohesion: 0.49
Nodes (9): app_sync(), argo(), desktops(), env_of(), kc(), kubectl(), runner_restart(), k14-env.sh script (+1 more)

### Community 102 - "verify handover.sh"
Cohesion: 0.47
Nodes (8): fixture_reached(), hits(), open_page(), page_loaded(), session_of(), handover.sh script, trap_page(), wait_attached()

### Community 103 - "Intent: project-aware calls"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: project-aware calls, Open questions, Problem, Proposed outcome

### Community 104 - "protocol.test.js"
Cohesion: 0.20
Nodes (30): Steps, 3. Call and server wiring (`web/call.js`, `web/server.js`), createActionManager(), agreedRepository(), approve(), refuseElevation(), checkElevation(), detachCallEntries() (+22 more)

### Community 105 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.11
Nodes (9): assert, { Client }, http, { StreamableHTTPClientTransport }, test, tools, http, [portA, portB] (+1 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "ollama-standup.js"
Cohesion: 0.09
Nodes (34): inScope(), Deviations, Steps, Steps, @rfactory/core, 3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`), meetingMember(), composeLookups() (+26 more)

### Community 109 - "Design"
Cohesion: 0.08
Nodes (25): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, NOTE, NOTES (+17 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "gateway.js"
Cohesion: 0.17
Nodes (11): 1. The service: `rfactory-stt`, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21), Owner decisions taken with this spec (2026-11-21) (+3 more)

### Community 112 - "ref_node_assert"
Cohesion: 0.09
Nodes (17): assert, test, assert, test, assert, KEY, { test }, assert (+9 more)

### Community 113 - "rfactory.js"
Cohesion: 0.26
Nodes (10): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+2 more)

### Community 114 - "shell-browser.test.js"
Cohesion: 0.09
Nodes (15): assert, binding, create, descriptionFixture(), editFixture(), elevationFixture(), { hashPayload }, hold() (+7 more)

### Community 115 - "ref_node_http"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "createMeetings"
Cohesion: 0.33
Nodes (16): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+8 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.11
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 118 - "createActionManager"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "gateway.test.js"
Cohesion: 0.17
Nodes (6): assert, base, fs, os, path, test

### Community 121 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.10
Nodes (20): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+12 more)

### Community 122 - "Spec: in-call agents, slice 1: live read-only lookups"
Cohesion: 0.17
Nodes (15): createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), Deviations, Done when (+7 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.20
Nodes (10): headline(), Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback (+2 more)

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "a"
Cohesion: 0.09
Nodes (18): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+10 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "Plan: Phase 3, act on the Factories from the call"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "fake-github-mcp.js"
Cohesion: 0.15
Nodes (14): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+6 more)

### Community 131 - "Spec: Phase 3, act on the Factories from the call"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "logSafeWindow"
Cohesion: 0.33
Nodes (9): base64(), logSafeWindow(), pemScan(), pemSpans(), tokenChar(), Steps, Design, Steps (+1 more)

### Community 133 - "profiles.js"
Cohesion: 0.31
Nodes (9): ago(), clear(), fill(), loadReviewCard(), render(), renderReview(), renderReviewCard(), renderRow() (+1 more)

### Community 134 - "ref_node_net"
Cohesion: 0.15
Nodes (19): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+11 more)

### Community 135 - "ref_node_os"
Cohesion: 0.10
Nodes (20): fs, path, approveFor(), assert, confluenceHarness(), h, { createHash }, ended() (+12 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.22
Nodes (17): { constants }, fs, { homedir }, { isAbsolute, join }, login(), endpoint(), logout(), oidc() (+9 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (20): createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport(), search() (+12 more)

### Community 138 - "local-git.test.js"
Cohesion: 0.20
Nodes (6): assert, cp, fs, os, path, test

### Community 139 - "meetings.test.js"
Cohesion: 0.20
Nodes (8): assert, fixture(), fs, os, path, { randomUUID }, snapshot, test

### Community 140 - "hashLink"
Cohesion: 0.27
Nodes (10): hashLink(), fakeClock(), finishSpeech(), flush(), lookupCall(), pairingCall(), request(), setup() (+2 more)

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "ref_node_child_process"
Cohesion: 0.20
Nodes (13): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, findVeth(), fs (+5 more)

### Community 154 - "Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.15
Nodes (12): 1. The readiness-check tool (slice 1, code), 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design (+4 more)

### Community 158 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 159 - "connect"
Cohesion: 0.36
Nodes (8): connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), createGithubSource(), read()

### Community 160 - "readme.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, readme, root, test

### Community 161 - "stt.test.js"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "takeInventory"
Cohesion: 0.19
Nodes (13): takeInventory(), compareBeforePhase(), preCheck(), Done when, Evidence, Plan: `e2e-*` removal script (dry-run by default), offline tests, and operator runbook, Post-merge, Review triage (+5 more)

### Community 163 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.14
Nodes (12): createAgentTools(), agent, assert, clock, liveGrant(), { makeRedactor }, noBy(), result() (+4 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.15
Nodes (18): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+10 more)

### Community 165 - "tts.js"
Cohesion: 0.28
Nodes (8): Evidence, spawn(), createTts(), say(), fs, path, run(), wavHeader()

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "Design"
Cohesion: 0.09
Nodes (15): wireRoundTrip(), assert, { EventEmitter }, pod, setup(), Socket, test, crypto (+7 more)

### Community 168 - "Socket"
Cohesion: 0.31
Nodes (9): linearBinding(), createLinearSource(), readPages(), snapshot(), issueItem(), queries, states, text() (+1 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.15
Nodes (9): assert, dir, fs, os, path, raw, scope, { StdioClientTransport } (+1 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 175 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "createGateway"
Cohesion: 0.11
Nodes (23): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+15 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "spec/2026-11-17-2-standalone-mode.md"
Cohesion: 0.04
Nodes (41): Affected users and systems, Constraints, Intent: Read-only standalone Linear standup, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+33 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.09
Nodes (19): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+11 more)

### Community 182 - "tts.test.js"
Cohesion: 0.18
Nodes (8): after(), assert, { EventEmitter }, fs, os, { PassThrough }, path, test

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Intent: Show the Factories in the call"
Cohesion: 0.05
Nodes (35): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+27 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.12
Nodes (13): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "core/test/actions.test.js"
Cohesion: 0.19
Nodes (17): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect(), handshake() (+9 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 191 - "Intent: Agent workspace, a disposable desktop per call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Agent workspace, a disposable desktop per call, Open questions, Problem, Proposed outcome

### Community 192 - "Intent: Meeting agent Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Meeting agent Phase 1a, a text standup in the web UI, Open questions, Problem, Proposed outcome

### Community 193 - "Third-party notices"
Cohesion: 0.29
Nodes (6): Bot dependencies (npm), Core dependencies (npm, from core/package-lock.json), Portraits, Programs outside the repository, Third-party notices, Web page dependencies (vendored)

### Community 194 - "agent-endpoint.test.js"
Cohesion: 0.15
Nodes (11): agents, assert, { Client }, fake, http, names, request(), rpc() (+3 more)

### Community 195 - "index.js"
Cohesion: 0.08
Nodes (32): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+24 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 197 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 198 - "desktop-routes.test.js"
Cohesion: 0.22
Nodes (7): assert, grant, { loadRoles }, { makeRedactor }, open, roles, test

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "desktop-ui.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, { loadRoles }, noop, path, test

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "Design"
Cohesion: 0.28
Nodes (6): createGitlabSource(), assert, json(), meta, source(), test

### Community 207 - "bootstrap-secrets.sh"
Cohesion: 0.12
Nodes (13): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification, { closeEvidence }, ELEVATED_ACTIONS, FINAL (+5 more)

### Community 208 - "createHearing"
Cohesion: 0.14
Nodes (14): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+6 more)

### Community 209 - "assert-signature-location.sh"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.17
Nodes (12): stopShare(), Decisions carried over from the approved spec, Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Steps (+4 more)

### Community 212 - "pod.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, os, path, realPod, { spawnSync }, test

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Standalone mode S1: end-to-end results (#2 step 10)"
Cohesion: 0.25
Nodes (8): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass**

### Community 215 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 216 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 217 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 218 - "net.js"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

### Community 219 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 220 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

### Community 221 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 222 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.25
Nodes (7): isLive(), Affected users and systems, Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 223 - "spec"
Cohesion: 0.18
Nodes (11): podAntiAffinity, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, nodeSelector, serviceAccountName, volumes, spec (+3 more)

### Community 224 - "steps"
Cohesion: 0.27
Nodes (11): GITHUB_TOKEN, steps, steps, env, id, if, name, run (+3 more)

### Community 225 - "Service rfactory-proxy"
Cohesion: 0.20
Nodes (10): Service rfactory-proxy, app.kubernetes.io/name, app.kubernetes.io/name, matchLabels, apiVersion, kind, spec, clusterIP (+2 more)

### Community 226 - "Deployment rfactory-runner"
Cohesion: 0.20
Nodes (9): apiVersion, kind, Deployment rfactory-runner, Service rfactory-runner, Service rfactory-runner-api, apiVersion, kind, apiVersion (+1 more)

### Community 227 - "scope.test.js"
Cohesion: 0.29
Nodes (7): assert, fixture(), fs, jiraWriteFixture(), os, path, test

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 230 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 231 - "actions-record.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, { makeRedactor }, os, path, test

### Community 232 - "cardMeeting"
Cohesion: 0.29
Nodes (8): bindingFor(), cardMeeting(), endCall(), startCue(), settle(), viewFor(), watchCall(), start()

### Community 233 - "stt.test.js"
Cohesion: 0.25
Nodes (5): assert, fs, os, path, test

### Community 234 - "linear.test.js"
Cohesion: 0.29
Nodes (4): assert, fs, path, test

### Community 235 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 236 - "Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Proposed outcome

### Community 237 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 238 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Plan: Phase 1a, a text standup in the web UI, Rollback, Steps, Tests

### Community 239 - "shell-browser.test.js"
Cohesion: 0.08
Nodes (16): assert, board(), browser, column(), open(), { test }, fs, path (+8 more)

### Community 240 - "Design"
Cohesion: 0.12
Nodes (15): Alternatives rejected, Design, Effects are derived, not trusted, Execution: re-check, claim, record, dispatch once, Keys and switches, Pending actions and approval, Reading CFactory's results, Recognising an action request (+7 more)

### Community 241 - "Intent: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: one live test call with 5-10 team members talking to Factory, Open questions, Problem, Proposed outcome

### Community 242 - "Spec: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the call Chrome runs with its sandbox on, so Meet admits the bot, Verification

### Community 243 - "Plan: Share one selected Factory card after approval"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Share one selected Factory card after approval, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 244 - "Plan: Standalone web standup from one local Git clone"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Standalone web standup from one local Git clone, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 245 - "Plan: Let an MCP agent propose a card action"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Let an MCP agent propose a card action, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 246 - "createGuard"
Cohesion: 0.42
Nodes (10): createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server(), status(), stillBound() (+2 more)

### Community 247 - "validNumber"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 248 - "allowlist.js"
Cohesion: 0.13
Nodes (24): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+16 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "makeRedactor"
Cohesion: 0.11
Nodes (33): idle(), setCameraRenderer(), makeRedactor(), CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings() (+25 more)

### Community 252 - "Intent: Answer "Factory, what's next?" from the project's ready queue"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome

### Community 253 - "Plan: Measure and test one desktop boot saving"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Measure and test one desktop boot saving, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 254 - "Plan: Require elevation for card edits that can start a build"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 255 - "How the bot hears"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 257 - "protocol.test.js"
Cohesion: 0.17
Nodes (6): assert, fs, net, os, path, { test }

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "loadRoles"
Cohesion: 0.14
Nodes (14): loadRoles(), has(), rolesOf(), assert, test, Decisions carried over from the approved spec, Decisions for this plan, Deviations (+6 more)

### Community 261 - "items.test.js"
Cohesion: 0.11
Nodes (18): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), mapItem() (+10 more)

### Community 262 - "meeting.js"
Cohesion: 0.30
Nodes (11): get(), labels, link(), listSources(), projectLink(), questionStates, recapStates, refresh() (+3 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "Plan: Approve durable card descriptions from the call"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve durable card descriptions from the call, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 265 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (11): wait(), bash(), Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Open questions, Plan: one live test call with 5-10 team members talking to Factory, Rollback (+3 more)

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 268 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 269 - "guard.test.js"
Cohesion: 0.12
Nodes (13): createApi(), assert, cniResult(), entry, { execFileSync }, fake(), fs, https (+5 more)

### Community 270 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 273 - "Plan: Publish approved standup notes to Confluence"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Publish approved standup notes to Confluence, Post-merge, Review triage, Rollback, Tests

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 277 - "readRows"
Cohesion: 1.00
Nodes (3): readRows(), push(), receiveLine()

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.11
Nodes (16): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing, Deviations, Plan: Measure the desktop startup baseline (+8 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Plan: redact credentials that wrap across log lines"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Deviations, Plan: redact credentials that wrap across log lines, Rollback, Tests

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.20
Nodes (8): Deviations, Done when, Plan: Release the speech queue when a lookup cue is cancelled, Post-merge, Review triage, Rollback, Steps, Tests

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "redactString"
Cohesion: 0.15
Nodes (14): legacyPemSpans(), linearSpans(), maskSpans(), redactString(), mergeSpans(), occurrences(), Deviations, Done when (+6 more)

### Community 287 - "README.md"
Cohesion: 0.32
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 288 - "wireProjectCall"
Cohesion: 0.28
Nodes (16): read(), readiness(), announce(), decideShare(), handleShare(), loadShares(), renderShare(), shareStoreOf() (+8 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.13
Nodes (15): Address Factory in a call, Avatar and shared view, Choose a listening mode, Common requests during a call, Leave the call, Meeting workspace, Open the project page and join a call, Platforms and listening modes (+7 more)

### Community 291 - "Plan: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Clear the RFactory web release gate for the Meet captions fixes, Post-merge, Review triage, Rollback, Steps, Tests

### Community 292 - "Plan: rebuild and pin the runner and guest images (#134)"
Cohesion: 0.25
Nodes (7): Deviations, Evidence, Plan: rebuild and pin the runner and guest images (#134), Review triage, Rollback, Steps, Tests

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

### Community 298 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.11
Nodes (18): Approved decisions (carried over from intent and spec), Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2), Post-merge, Review triage, Rollback (+10 more)

### Community 299 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.13
Nodes (13): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 300 - "Intent: Require elevation for card edits that can start a build"
Cohesion: 0.13
Nodes (13): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`) (+5 more)

### Community 301 - "RFactory operator guide"
Cohesion: 0.12
Nodes (16): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Confluence standup notes, Credential provisioning, Jira follow-ups, Local Git clone, Meeting workspaces (+8 more)

### Community 302 - "Plan: Propose a backlog card from an approved standup action item"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Propose a backlog card from an approved standup action item, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 303 - "Plan: Approve Jira follow-ups through the existing action manager"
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

### Community 308 - "RFactory"
Cohesion: 0.12
Nodes (16): Agents (MCP), Approved Jira follow-ups from call notes, Deployment, Elevated builds, Feature list, GitLab, How the bot hears, Jira (+8 more)

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 312 - "Plan: Review and standup from the board (#28, slice 1)"
Cohesion: 0.40
Nodes (4): Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Tests

### Community 313 - "Plan: PEM eviction carry agrees with the whole window on doubled carriage returns"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: PEM eviction carry agrees with the whole window on doubled carriage returns, Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 314 - "Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.25
Nodes (8): Deviations, Done when, Evidence, Plan: Voice shortcut "Factory, what's next?" (#111), Post-merge, Review triage, Rollback, Tests

### Community 316 - "Plan: in-call agents, slice 1: live read-only lookups"
Cohesion: 0.40
Nodes (5): Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 317 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.20
Nodes (9): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem (+1 more)

### Community 318 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 319 - "web"
Cohesion: 0.08
Nodes (24): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+16 more)

### Community 320 - "e2e-remove.js"
Cohesion: 0.13
Nodes (34): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, comparePartial(), defaultWriteClientFactory(), DELETE_TOOLS, describeStep() (+26 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "loadActions"
Cohesion: 0.39
Nodes (9): decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions(), renderJiraAction() (+1 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 326 - "ref_node_crypto"
Cohesion: 0.12
Nodes (14): assert, crypto, dir, fs, ids, manifest, path, test (+6 more)

### Community 327 - "lookupCueCall"
Cohesion: 0.67
Nodes (3): deferred(), lookupCueCall(), untilAborted()

### Community 328 - "Intent: Reduce the wait for the desktop bot to enter Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Reduce the wait for the desktop bot to enter Meet, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Steps"
Cohesion: 0.09
Nodes (33): listTools(), Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Steps, Tests, Decisions (2026-11-27) (+25 more)

### Community 331 - "Intent: run the desktop runner and guest from main"
Cohesion: 0.29
Nodes (6): Affected, Constraints, Intent: run the desktop runner and guest from main, Open questions, Outcome, Problem

### Community 332 - "effects.js"
Cohesion: 0.24
Nodes (11): cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor() (+3 more)

### Community 333 - "Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)"
Cohesion: 0.25
Nodes (6): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), Rollback, Tests

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "Design"
Cohesion: 0.13
Nodes (14): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 8. The spoken headline, 9. The record (+6 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "el"
Cohesion: 0.23
Nodes (16): confluencePageLink(), day(), el(), handleNotes(), loadMeetings(), loadNotes(), notesStoreOf(), postNote() (+8 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "Plan: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.08
Nodes (24): releaseAttempt(), addInitScript(), Decisions (approved intent and spec), Deviations, Plan: see why Meet refuses the call bot, and recover from it, Rollback, Steps, Tests (+16 more)

### Community 343 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 344 - "Intent: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Release the speech queue when a lookup cue is cancelled, Open questions, Problem, Proposed outcome

### Community 345 - "spec/2026-12-12-27-grant-status.md"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 346 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 347 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 348 - "createCfactorySource"
Cohesion: 0.42
Nodes (9): createCfactorySource(), call(), connect(), view(), comments(), freshness(), withClient(), within() (+1 more)

### Community 349 - "stt"
Cohesion: 0.25
Nodes (8): stt, digest, if, needs, outputs, runs-on, timeout-minutes, outputs

### Community 350 - "Spec: Approved Jira follow-ups from call notes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approved Jira follow-ups from call notes, Verification

### Community 351 - "Intent: Enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Enforce an egress limit for the RFactory pod, Open questions, Problem, Proposed outcome

### Community 352 - "Spec: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Release the speech queue when a lookup cue is cancelled, Verification

### Community 353 - "Intent: Show Factory's readiness on the project call page"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show Factory's readiness on the project call page, Open questions, Problem, Proposed outcome

### Community 354 - "Plan: enforce an egress limit for the RFactory pod"
Cohesion: 0.25
Nodes (7): Approval (2026-11-27), Decisions (the approved intent and spec), Deviations, Plan: enforce an egress limit for the RFactory pod, Rollback, Steps, Tests

### Community 355 - "Spec: Let an MCP agent propose a card action"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose a card action, Verification

### Community 356 - "redact.test.js"
Cohesion: 0.25
Nodes (7): redact(), agreesWithWindow(), assert, evicted(), longLabel, test, { toModel, logSafe }

### Community 358 - "namespace.yaml"
Cohesion: 0.29
Nodes (6): argocd.argoproj.io/sync-options, apiVersion, kind, metadata, annotations, name

### Community 359 - "metadata"
Cohesion: 0.33
Nodes (7): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata

### Community 360 - "roleRef"
Cohesion: 0.57
Nodes (7): roleRef, roleRef, roleRef, roleRef, apiGroup, kind, name

### Community 361 - "subjects"
Cohesion: 0.57
Nodes (7): subjects, subjects, subjects, subjects, kind, name, namespace

### Community 362 - "promote"
Cohesion: 0.29
Nodes (7): GITOPS_PAT, promote, env, if, needs, runs-on, timeout-minutes

### Community 363 - "meta"
Cohesion: 0.29
Nodes (7): jobs, meta, if, outputs, runs-on, timeout-minutes, tag

### Community 364 - "@modelcontextprotocol/sdk"
Cohesion: 0.29
Nodes (6): @modelcontextprotocol/sdk@1.32.2, { ListToolsRequestSchema, CallToolRequestSchema }, run(), { Server }, { StdioServerTransport }, @modelcontextprotocol/sdk

### Community 368 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 370 - "securityContext"
Cohesion: 0.33
Nodes (6): type, runAsNonRoot, runAsUser, seccompProfile, sysctls, securityContext

### Community 371 - "env"
Cohesion: 0.33
Nodes (6): env, GITOPS_PATH, GITOPS_REPO, SIGNER_IDENTITY, STT_IMAGE, WEB_IMAGE

### Community 372 - "permissions"
Cohesion: 0.53
Nodes (6): attestations, contents, id-token, packages, permissions, permissions

### Community 374 - "Spec: Show Factory's readiness on the project call page"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Show Factory's readiness on the project call page, Verification

### Community 375 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 377 - "ports"
Cohesion: 0.40
Nodes (5): name, port, protocol, targetPort, ports

### Community 378 - "spec"
Cohesion: 0.40
Nodes (5): spec, strategy, template, type, metadata

### Community 379 - "securityContext"
Cohesion: 0.40
Nodes (5): type, runAsNonRoot, runAsUser, seccompProfile, securityContext

### Community 380 - "web"
Cohesion: 0.40
Nodes (5): web, if, needs, runs-on, timeout-minutes

### Community 382 - "Role rfactory-proxy"
Cohesion: 0.50
Nodes (4): Role rfactory-proxy, apiVersion, kind, metadata

### Community 383 - "RoleBinding rfactory-proxy"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-proxy, apiVersion, kind, metadata

### Community 384 - "RoleBinding rfactory-runner"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-runner, apiVersion, kind, metadata

### Community 385 - "RoleBinding rfactory-reaper"
Cohesion: 0.50
Nodes (4): RoleBinding rfactory-reaper, apiVersion, kind, metadata

### Community 386 - "Role rfactory-guard"
Cohesion: 0.50
Nodes (4): Role rfactory-guard, apiVersion, kind, metadata

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 400 - "Spec: Propose a backlog card from an approved standup action item"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification

### Community 401 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

## Knowledge Gaps
- **30 isolated node(s):** `BEATS`, `PODUID`, `RUNNER_URL`, `VERIFY_CA`, `VERIFY_CERT` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3047 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `logSafeWindow`, `createCallManager`, `core/package.json`, `hashLink`, `running`, `github.test.js`, `rfactory-standup.js`, `Plan: redact credentials that wrap across log lines`, `Steps`, `cfactory-write.test.js`, `redactString`, `claude-cli.test.js`, `client.test.js`, `profiles.test.js`, `desktop-routes.js`, `speak`, `createGateway`, `project`, `spike hello-call.test.js`, `web/test/actions.test.js`, `e2e-remove.js`, `test cfactory.test.js`, `Steps`, `Intent: the bot hears the call itself (its own speech-to-text)`, `bot run()`, `gateway.test.js`, `cfactory-write.js`, `scope.test.js`, `redact.test.js`, `Intent: in-call agents, the model with live tools, provider chosen per call`, `cardMeeting`, `allowlist.js`, `a`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `makeRedactor()` (e.g. with `redact.js` and `containsNormalisedSecret()`) actually correct?**
  _`makeRedactor()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **What connects `BEATS`, `PODUID`, `RUNNER_URL` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `checkFacts()` connect `checkFacts` to `claude-cli.test.js`, `cfactory-write.js`, `claude-cli.js`, `pod.test.js`, `ollama-standup.js`, `Plan: Phase 1a, a text standup in the web UI`, `Design`, `lookup-endpoint.test.js`, `rfactory-standup.js`, `speak`, `Standalone mode S1: end-to-end results (#2 step 10)`, `Design`, `Intent: Standalone mode, without the Factories`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Design` be split into smaller, more focused modules?**
  _Cohesion score 0.0896551724137931 - nodes in this community are weakly interconnected._
- **Why does `createApp()` connect `ollama-standup.js` to `loadRoles`, `github.test.js`, `server.test.js`, `Steps`, `desktop-routes.js`, `desktop-routes.js`, `web/test/actions.test.js`, `encode`, `desktop-routes.test.js`, `desktop-ui.test.js`, `Steps`, `Design`, `meeting-browser.test.js`, `live-view.test.js`, `Design`, `shell-browser.test.js`, `boundary.test.js`, `Intent: see why Meet refuses the call bot, and recover from it`, `makeRedactor`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._