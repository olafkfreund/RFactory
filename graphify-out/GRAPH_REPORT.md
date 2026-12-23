# Graph Report - 27-w5  (2026-12-23)

## Corpus Check
- 534 files · ~886,452 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 11, .nix 6, .graphql 1)

## Summary
- 6422 nodes · 11051 edges · 418 communities (387 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1417 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `62260846`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- runner.js
- test/call.test.js
- Steps
- Websock
- browser.js
- createLifecycle
- createGrantManager
- cfactory-write.js
- local-git.js
- desktop-ui.test.js
- podSelector
- redact.js
- runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- Steps
- rfactory-standup.js
- join
- server.test.js
- cli.test.js
- avatar-state.test.js
- Profiles
- github-web.test.js
- agents.test.js
- core/test/notes.test.js
- containers
- rules
- cfactory-write.test.js
- e2e-remove.test.js
- share.test.js
- claude-cli.test.js
- rfb.js
- containers
- cfactory.js
- lookups.test.js
- Design
- stt-bridge.test.js
- client.js
- createRecord
- RFB
- verify.test.js
- rfactory.test.js
- openai-responses.test.js
- deflate.js
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- verify net.sh
- verify profiles.sh
- claude-cli.js
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- github-read.js
- inflate.js
- createInvestigationManager
- proxy.js
- protocol.js
- Steps
- schedule.test.js
- vnc.test.js
- Design
- check
- web/package.json
- agent-endpoint.test.js
- reaper reaper.test.js
- jira-write.js
- Design
- refresh.js
- test cfactory.test.js
- agent/call.js
- Design
- createCallManager
- bot bot/package.json
- reviewCard
- profiles.test.js
- Design
- Display
- checkFacts
- createShareManager
- client.test.js
- Design
- spike spike/package.json
- startup-timing.test.js
- test run.test.js
- ref_node_assert
- web/call.js
- core/package.json
- Plan: Refuse a spoken request that carries a wrapped credential
- bot run()
- Design
- trees.js
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- Design
- mapCard
- Design
- des.js
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- ref_node_http
- verify lifecycle.sh
- Design
- server.js
- createHearing
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- ref_node_fs
- rfactory.js
- web/test/actions.test.js
- steps
- createMeetings
- boundary.test.js
- providers
- Intent: call the bot "Factory"
- gateway.test.js
- refuseKeyEnv
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- investigations.test.js
- k11.sh
- k3d mk-tls.sh
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- verify liveview.sh
- spec
- kyverno-scope.test.js
- spec
- H264Decoder
- el
- ref_node_net
- web/test/notes.test.js
- rfactory-auth.js
- jira.test.js
- GestureHandler
- meetings.test.js
- RSAAESAuthenticationState
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- TightDecoder
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- logging.js
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- Spec: call the bot "Factory"
- check-egress.test.sh
- Spec: one live test call with 5-10 team members talking to Factory
- Plan: Give every Factory meeting a project workspace
- shares.test.js
- u8ArrayToBigInt
- readiness.sh
- takeInventory
- agent-tools.test.js
- desktop-routes.js
- Debug
- with
- k8s-lifecycle.test.js
- linear.js
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Cursor
- Intent: run a Claude terminal from the call, and show it
- hashOf
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- createGateway
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- spec/2026-11-17-2-standalone-mode.md
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- tts.test.js
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Design
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Intent: Review and control the Factories from the standup and the bot
- bootstrap-secrets.test.sh
- callevents.js
- Intent: Meeting agent web app for the Factories
- Design
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- points
- index.js
- source-guard.test.js
- Plan: cleanup day for the p620 RFactory pod leftovers
- desktop-routes.test.js
- theme.js
- ZRLEDecoder
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- gitlab.test.js
- actions.js
- Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner
- deploy.yml
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- net.js
- pod.test.js
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- createPublications
- spec
- hard
- ports
- run.js
- rbac.yaml
- Role rfactory-runner
- Design
- Plan: Let an MCP agent propose an investigation
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- scope.test.js
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Intent: standup notes: record what is agreed, turn it into cards, publish the notes
- scoped
- notes-publication.js
- cardMeeting
- RSACipher
- md5.js
- Intent: redact credentials that wrap across log lines
- AESEAXCipher
- Steps
- standup
- shell-browser.test.js
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Standalone web standup from one local Git clone
- Plan: Let an MCP agent propose a card action
- Plan: A face for the bot that talks when it speaks
- validNumber
- allowlist.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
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
- createConfluencePublications
- eyes
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Design
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: Release the speech queue when a lookup cue is cancelled
- Plan: Phase 0, the Linux call test
- Design
- README.md
- handleCall
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- Plan: rebuild and pin the runner and guest images (#134)
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- Design
- investigations.js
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
- test/board.test.js
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Plan: Voice shortcut "Factory, what's next?" (#111)
- observer.js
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
- Plan: RFactory README and feature list (slice 1)
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- makeRedactor
- Intent: run the desktop runner and guest from main
- effects.js
- Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)
- grants.js
- portraits
- LegacyCrypto
- Plan: Show Factory's readiness on the project call page
- Design
- Deployment rfactory-proxy
- renderNotes
- Intent: Turn standup follow-ups into approved Jira changes
- Design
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
- Design
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- projectId
- signin.sh
- Intent: Approve durable card descriptions from the call
- Intent: removal script and operator runbook for `e2e-*` cleanup
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- Spec: Require elevation for card edits that can start a build
- securityContext
- env
- permissions
- crypto.js
- Spec: Show Factory's readiness on the project call page
- Spec: One test-stage watch per project call
- deflator.js
- ports
- spec
- securityContext
- web
- mesh
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- move
- Spec: the bot hears in audio mode, and joins Meet on the first try
- boundedJson
- Steps
- createShareDesktop
- anchors
- anchors
- anchors
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- anchors
- anchors
- anchors
- web/notes.js
- Spec: Approve durable card descriptions from the call
- anchors
- anchors
- anchors
- anchors
- anchors
- anchors
- Avatar portraits
- repositoriesOf
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 63 edges
3. `loadScope()` - 55 edges
4. `createCallManager()` - 51 edges
5. `createApp()` - 47 edges
6. `createLifecycle()` - 46 edges
7. `createInvestigationManager()` - 40 edges
8. `checkFacts()` - 38 edges
9. `run()` - 37 edges
10. `createActionManager()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Prerequisites (named revisions)` --references--> `createActionManager()`  [INFERRED]
  plan/2026-11-17-3-agent-workspace.md → web/actions.js
- `Steps` --references--> `refuseElevation()`  [INFERRED]
  plan/2026-12-12-22-dispatch-elevation.md → web/actions.js
- `4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`)` --references--> `createCallManager()`  [INFERRED]
  spec/2026-11-26-52-project-aware-calls.md → web/call.js
- `Captions vs own transcription` --references--> `speak()`  [INFERRED]
  docs/hearing.md → web/call.js
- `Design` --references--> `queueSpeech()`  [INFERRED]
  spec/2026-12-12-113-test-watch.md → web/call.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (418 total, 31 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.10
Nodes (13): renderFooter(), actionShim(), ALPHA, assert, base, BETA, card(), Node (+5 more)

### Community 2 - "runner.js"
Cohesion: 0.11
Nodes (21): clearInterval(), createK8s(), fs, clientStatus(), createHandler(), createUpgrade(), crypto, dgram (+13 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.07
Nodes (13): assert, CLAUDE_CHOICE, deferred(), { EventEmitter }, fs, lookupCall(), lookupCueCall(), OPENAI_CHOICE (+5 more)

### Community 4 - "Steps"
Cohesion: 0.06
Nodes (38): guestHelper(), checkFactsDetailed(), ctx(), Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions (+30 more)

### Community 5 - "Websock"
Cohesion: 0.10
Nodes (3): decodeUTF8(), encodeUTF8(), Websock

### Community 6 - "browser.js"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

### Community 7 - "createLifecycle"
Cohesion: 0.09
Nodes (40): findVeth(), nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot() (+32 more)

### Community 8 - "createGrantManager"
Cohesion: 0.27
Nodes (17): binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant(), finishGrant() (+9 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.12
Nodes (19): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+11 more)

### Community 10 - "local-git.js"
Cohesion: 0.11
Nodes (20): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+12 more)

### Community 11 - "desktop-ui.test.js"
Cohesion: 0.09
Nodes (19): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+11 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "redact.js"
Cohesion: 0.06
Nodes (50): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), legacyPemSpans() (+42 more)

### Community 14 - "runner.test.js"
Cohesion: 0.09
Nodes (17): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+9 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.14
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "Steps"
Cohesion: 0.09
Nodes (26): peer(), Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), C5. Tools and wrapper (`web/agent-tools.js`), Contracts (fixed; steps refer to them) (+18 more)

### Community 18 - "rfactory-standup.js"
Cohesion: 0.07
Nodes (39): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+31 more)

### Community 19 - "join"
Cohesion: 0.05
Nodes (41): join(), addInitScript(), Candidate causes, and what the code says, How a caption becomes a question today, Problem, Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Decisions carried over from the approved spec and intent (+33 more)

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

### Community 24 - "github-web.test.js"
Cohesion: 0.07
Nodes (32): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+24 more)

### Community 25 - "agents.test.js"
Cohesion: 0.07
Nodes (26): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+18 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.13
Nodes (20): hashPayload(), checkNote(), closeEvidence(), headline(), KINDS, notesHash(), sentence(), toMarkdown() (+12 more)

### Community 27 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 28 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 29 - "cfactory-write.test.js"
Cohesion: 0.08
Nodes (22): assert, bareBlocked, bareStarted, before, card, createArgs, { createHash }, creationTarget (+14 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.14
Nodes (12): assert, { EventEmitter }, fs, makeHarness(), makeWorld(), nodePath, os, { PassThrough } (+4 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (26): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+18 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.12
Nodes (25): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+17 more)

### Community 33 - "rfb.js"
Cohesion: 0.05
Nodes (11): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+3 more)

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "cfactory.js"
Cohesion: 0.21
Nodes (12): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, confirmsDescription(), { Client }, shareCard() (+4 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.13
Nodes (11): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), validPath(), assert (+3 more)

### Community 37 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design, E. Docs (+4 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.08
Nodes (10): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+2 more)

### Community 39 - "client.js"
Cohesion: 0.29
Nodes (4): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS

### Community 40 - "createRecord"
Cohesion: 0.09
Nodes (24): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Tests, Waves, Steps, Deviations (+16 more)

### Community 41 - "RFB"
Cohesion: 0.08
Nodes (3): RFB, clientToElement(), Warn()

### Community 42 - "verify.test.js"
Cohesion: 0.08
Nodes (18): assert, CHECKS, FakeWorker, fixtureDir(), fs, guardRun(), http, INPUT (+10 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (17): checkOpenAiDestination(), fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http (+9 more)

### Community 45 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 46 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.05
Nodes (32): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+24 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "claude-cli.js"
Cohesion: 0.13
Nodes (14): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS, LOOKUP_SYSTEM_PROMPT, NOTE_SYSTEM_PROMPT (+6 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.16
Nodes (25): build(), code(), codes(), { createHash }, factoryObservations(), fail(), FIXED, fs (+17 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.13
Nodes (11): Steps, botName(), path, run(), assert, { EventEmitter }, fs, JoinError (+3 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (32): ACTION_HEADERS, grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf(), investigationStores, JIRA_STATES (+24 more)

### Community 53 - "github-read.js"
Cohesion: 0.28
Nodes (6): createGithubRead(), newest(), request(), repoUrl(), { TextDecoder }, 2. The connection: Jira Cloud's REST API, directly

### Community 54 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

### Community 55 - "createInvestigationManager"
Cohesion: 0.16
Nodes (38): createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall(), expire(), findRun() (+30 more)

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 57 - "protocol.js"
Cohesion: 0.13
Nodes (25): crypto, net, { StringDecoder }, board(), boolean(), card(), cardRow(), columns (+17 more)

### Community 58 - "Steps"
Cohesion: 0.13
Nodes (24): pageLeft(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest (+16 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.13
Nodes (19): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, hashLink() (+11 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "Design"
Cohesion: 0.13
Nodes (15): stopShare(), Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view (+7 more)

### Community 62 - "check"
Cohesion: 0.16
Nodes (13): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`), Alternatives rejected (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.test.js"
Cohesion: 0.09
Nodes (25): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+17 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "jira-write.js"
Cohesion: 0.35
Nodes (11): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+3 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "refresh.js"
Cohesion: 0.22
Nodes (11): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+3 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.13
Nodes (6): assert, callTool(), invReplies(), invWith(), reply(), test

### Community 70 - "agent/call.js"
Cohesion: 0.08
Nodes (24): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+16 more)

### Community 71 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "createCallManager"
Cohesion: 0.14
Nodes (42): projectProviders(), Steps, Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+34 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "reviewCard"
Cohesion: 0.16
Nodes (15): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+7 more)

### Community 75 - "profiles.test.js"
Cohesion: 0.17
Nodes (11): admin, assert, fakeK8s(), fixture(), fs, { hkdfSync }, MASTER, os (+3 more)

### Community 76 - "Design"
Cohesion: 0.13
Nodes (14): 1. Keys and the scope file (decisions 1, 8), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected (+6 more)

### Community 78 - "checkFacts"
Cohesion: 0.06
Nodes (38): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+30 more)

### Community 79 - "createShareManager"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "client.test.js"
Cohesion: 0.09
Nodes (17): assert, { execFileSync }, fs, https, os, { PassThrough, Duplex }, path, { test } (+9 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.06
Nodes (44): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+36 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "ref_node_assert"
Cohesion: 0.06
Nodes (25): assert, { chromium }, fs, path, test, assert, test, assert (+17 more)

### Community 86 - "web/call.js"
Cohesion: 0.10
Nodes (21): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, BOT_CMD, { buildStandup, speakStandupHeadline, speakNextCards }, { checkFacts, checkFactsDetailed } (+13 more)

### Community 87 - "core/package.json"
Cohesion: 0.09
Nodes (22): bin, rfactory, dependencies, @modelcontextprotocol/sdk@1.32.2, openai@7.57.0, devDependencies, graphql@16.15.0, engines (+14 more)

### Community 88 - "Plan: Refuse a spoken request that carries a wrapped credential"
Cohesion: 0.16
Nodes (15): containsPreviewCredential(), containsSpokenCredential(), containsNormalisedSecret(), Design, Deviations, Done when, Evidence, Plan: Refuse a spoken request that carries a wrapped credential (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.13
Nodes (32): run(), abandon(), afterJoin(), clearCaptionsNotice(), discardOpen(), failureReport(), findCaptionDismiss(), idleAvatar() (+24 more)

### Community 90 - "Design"
Cohesion: 0.13
Nodes (14): AI disclosure, Alternatives rejected, Cost, Design, Evidence this spec rests on, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices (+6 more)

### Community 91 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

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
Cohesion: 0.13
Nodes (15): project(), adf, assert, binding, context, create, credentials, fetch() (+7 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security, Reach: tunnel, DNS, Keycloak (+5 more)

### Community 98 - "mapCard"
Cohesion: 0.08
Nodes (36): toSpeech(), mapCard(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, test (+28 more)

### Community 99 - "Design"
Cohesion: 0.17
Nodes (11): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions, Risks, Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup (+3 more)

### Community 100 - "des.js"
Cohesion: 0.10
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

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
Cohesion: 0.25
Nodes (24): createActionManager(), agreedRepository(), approve(), refuseElevation(), elevationLost(), emit(), enqueue(), expire() (+16 more)

### Community 105 - "ref_node_http"
Cohesion: 0.11
Nodes (9): assert, { Client }, http, { StreamableHTTPClientTransport }, test, tools, http, [portA, portB] (+1 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "server.js"
Cohesion: 0.06
Nodes (39): inScope(), Deviations, @rfactory/core, 3. RFactory: one CFactory client, views per repository set (`core/src/sources/cfactory.js`), assert, clientSession, fbUpdate, { loadRoles } (+31 more)

### Community 109 - "createHearing"
Cohesion: 0.09
Nodes (23): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, NOTE, NOTES (+15 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.17
Nodes (11): 1. The service: `rfactory-stt`, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21), Owner decisions taken with this spec (2026-11-21) (+3 more)

### Community 112 - "ref_node_fs"
Cohesion: 0.05
Nodes (39): assert, KEY, { test }, assert, fs, http, os, path (+31 more)

### Community 113 - "rfactory.js"
Cohesion: 0.26
Nodes (10): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+2 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.09
Nodes (15): assert, binding, create, descriptionFixture(), editFixture(), elevationFixture(), { hashPayload }, hold() (+7 more)

### Community 115 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "createMeetings"
Cohesion: 0.33
Nodes (16): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+8 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.12
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 118 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "gateway.test.js"
Cohesion: 0.17
Nodes (6): assert, base, fs, os, path, test

### Community 121 - "refuseKeyEnv"
Cohesion: 0.07
Nodes (30): listTools(), Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem (+22 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "investigations.test.js"
Cohesion: 0.11
Nodes (19): agentFixture(), approve(), assert, binding, fs, { loadRoles }, { makeRedactor }, os (+11 more)

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.09
Nodes (18): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+10 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "kyverno-scope.test.js"
Cohesion: 0.16
Nodes (14): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+6 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "H264Decoder"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

### Community 133 - "el"
Cohesion: 0.18
Nodes (17): ago(), clear(), day(), el(), fill(), jiraOperation(), loadMeetings(), loadReviewCard() (+9 more)

### Community 134 - "ref_node_net"
Cohesion: 0.14
Nodes (20): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+12 more)

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.13
Nodes (16): approveFor(), assert, confluenceHarness(), { createHash }, ended(), KEYS, { loadRoles }, { makeRedactor } (+8 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.24
Nodes (16): { constants }, fs, { homedir }, { isAbsolute, join }, login(), logout(), oidc(), { randomUUID } (+8 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (20): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+12 more)

### Community 139 - "meetings.test.js"
Cohesion: 0.20
Nodes (8): assert, fixture(), fs, os, path, { randomUUID }, snapshot, test

### Community 140 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 153 - "logging.js"
Cohesion: 0.13
Nodes (5): HextileDecoder, Error(), DataChannel, rawChannelProps, ReadyStates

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

### Community 159 - "shares.test.js"
Cohesion: 0.14
Nodes (16): crypto, { hashPayload }, approve(), assert, binding, callOf(), cardCall(), { loadRoles } (+8 more)

### Community 160 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "takeInventory"
Cohesion: 0.16
Nodes (16): takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Deviations, Done when, Evidence (+8 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.12
Nodes (14): createAgentTools(), agent, assert, clock, liveCall, liveGrant(), { makeRedactor }, noBy() (+6 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.15
Nodes (18): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+10 more)

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "k8s-lifecycle.test.js"
Cohesion: 0.22
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 168 - "linear.js"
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

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "hashOf"
Cohesion: 0.12
Nodes (20): canon(), compare(), compareAfter(), facts(), hashOf(), fixture(), 1. `core/src/sources/cfactory.js`: one tenant-wide read (coder), 2. `core/bin/e2e-inventory.js`: the pure part (codex) (+12 more)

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
Cohesion: 0.07
Nodes (25): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+17 more)

### Community 182 - "tts.test.js"
Cohesion: 0.12
Nodes (16): Evidence, spawn(), after(), assert, { EventEmitter }, fs, os, { PassThrough } (+8 more)

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "Design"
Cohesion: 0.05
Nodes (35): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+27 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.29
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "callevents.js"
Cohesion: 0.17
Nodes (17): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect(), handshake() (+9 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Design"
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

### Community 194 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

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

### Community 200 - "ZRLEDecoder"
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "gitlab.test.js"
Cohesion: 0.28
Nodes (6): createGitlabSource(), assert, json(), meta, source(), test

### Community 207 - "actions.js"
Cohesion: 0.20
Nodes (8): { closeEvidence }, ELEVATED_ACTIONS, FINAL, { hasAllowedFields, validate, previewableText, hashPayload, canonical }, { mayCreateDescriptionIssue, deriveEffects, describe, cardWriteNeedsElevation, DESCRIPTION_CONFLICT, DESCRIPTION_UNCONFIRMED }, { parseIssueRef }, { randomUUID }, recoverActions()

### Community 208 - "Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner"
Cohesion: 0.08
Nodes (24): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+16 more)

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "net.js"
Cohesion: 0.17
Nodes (15): cidr(), contains(), ipValue(), net, preview(), validatePreview(), Decisions carried over from the approved spec, Facts checked in the real repos (+7 more)

### Community 212 - "pod.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, os, path, realPod, { spawnSync }, test

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "createPublications"
Cohesion: 0.36
Nodes (15): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+7 more)

### Community 215 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 216 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 217 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 218 - "run.js"
Cohesion: 0.14
Nodes (11): source, commit, path, repo, { CALL_EVENTS }, crypto, fs, os (+3 more)

### Community 219 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 220 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

### Community 221 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 222 - "Plan: Let an MCP agent propose an investigation"
Cohesion: 0.11
Nodes (18): investigationApprovalText(), isLive(), Affected users and systems, Deviations, Done when, Evidence, Open questions, Plan: Let an MCP agent propose an investigation (+10 more)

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

### Community 229 - "Intent: standup notes: record what is agreed, turn it into cards, publish the notes"
Cohesion: 0.14
Nodes (12): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+4 more)

### Community 230 - "scoped"
Cohesion: 0.32
Nodes (12): decide(), decided(), decideInvestigation(), decideShare(), localTime(), scoped(), wireElevation(), changeGrant() (+4 more)

### Community 231 - "notes-publication.js"
Cohesion: 0.15
Nodes (10): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, { notesHash }, outcomes, RECORD_ERROR, STALE (+2 more)

### Community 232 - "cardMeeting"
Cohesion: 0.21
Nodes (14): bindingFor(), cardMeeting(), endCall(), fakeClock(), finishSpeech(), flush(), startCue(), settle() (+6 more)

### Community 233 - "RSACipher"
Cohesion: 0.19
Nodes (4): decode(), encode(), RSACipher, _checkWebCodecsH264DecodeSupport()

### Community 234 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 235 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

### Community 237 - "Steps"
Cohesion: 0.09
Nodes (21): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Steps, Tests, Deviations (+13 more)

### Community 238 - "standup"
Cohesion: 0.14
Nodes (14): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 1a, a text standup in the web UI, Rollback, Steps, Tests, Deviations (+6 more)

### Community 239 - "shell-browser.test.js"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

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

### Community 246 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.17
Nodes (11): idle(), setCameraRenderer(), speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Steps (+3 more)

### Community 247 - "validNumber"
Cohesion: 0.60
Nodes (6): validNumber(), snapshot(), collect(), readDetails(), get(), list()

### Community 248 - "allowlist.js"
Cohesion: 0.13
Nodes (25): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+17 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.14
Nodes (25): CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), name() (+17 more)

### Community 252 - "Intent: Answer "Factory, what's next?" from the project's ready queue"
Cohesion: 0.22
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
Cohesion: 0.10
Nodes (11): wireRoundTrip(), createDecoder(), assert, fs, net, os, path, { test } (+3 more)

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
Cohesion: 0.07
Nodes (28): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), mapItem() (+20 more)

### Community 262 - "meeting.js"
Cohesion: 0.28
Nodes (12): endpoint(), get(), labels, link(), listSources(), projectLink(), questionStates, recapStates (+4 more)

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
Cohesion: 0.08
Nodes (35): binding(), cidrFamily(), command(), createApi(), createGuard(), apply(), counters(), heartbeat() (+27 more)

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

### Community 276 - "createConfluencePublications"
Cohesion: 0.50
Nodes (12): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), recovery() (+4 more)

### Community 277 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.11
Nodes (16): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing, Deviations, Plan: Measure the desktop startup baseline (+8 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Design"
Cohesion: 0.18
Nodes (10): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+2 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.13
Nodes (13): Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests, Deviations, Done when, Plan: Release the speech queue when a lookup cue is cancelled (+5 more)

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

### Community 287 - "README.md"
Cohesion: 0.32
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 288 - "handleCall"
Cohesion: 0.24
Nodes (18): read(), readiness(), announce(), formatProvider(), handleCall(), handleShare(), loadShares(), renderLimits() (+10 more)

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

### Community 298 - "Design"
Cohesion: 0.20
Nodes (9): 2. GitLab REST API v4 adapter (`core/src/sources/gitlab.js`), 3. State mapping (`core/src/items.js`, new `mapGitlab`), 5. Documentation (`README.md`, `docs/operator-guide.md`), Alternatives rejected, Design, Deviations from parent spec (`spec/2026-11-17-2-standalone-mode.md`), Risks, Spec: Standalone GitLab standup on the web page (slice S3 of #2) (+1 more)

### Community 299 - "investigations.js"
Cohesion: 0.22
Nodes (8): count(), COUNT_CLAIM, { hashPayload, revalidate, investigationApprovalText, investigationTermsText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID }, readTests(), TERMINAL, TEST_WORD

### Community 300 - "Intent: Require elevation for card edits that can start a build"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome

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

### Community 312 - "test/board.test.js"
Cohesion: 0.25
Nodes (7): assert, callTool(), card(), redactor, repos, test, view()

### Community 313 - "Plan: PEM eviction carry agrees with the whole window on doubled carriage returns"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: PEM eviction carry agrees with the whole window on doubled carriage returns, Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 314 - "Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.25
Nodes (8): Deviations, Done when, Evidence, Plan: Voice shortcut "Factory, what's next?" (#111), Post-merge, Review triage, Rollback, Tests

### Community 316 - "observer.js"
Cohesion: 0.28
Nodes (8): [chrome, dir], close(), controller, endWatch, fs, path, stop(), stopped

### Community 317 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Proposed outcome

### Community 318 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 319 - "web"
Cohesion: 0.13
Nodes (15): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 320 - "e2e-remove.js"
Cohesion: 0.14
Nodes (33): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep(), fail() (+25 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "loadActions"
Cohesion: 0.80
Nodes (5): handleAction(), loadActions(), loadPanels(), renderActions(), storeOf()

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 326 - "ref_node_crypto"
Cohesion: 0.09
Nodes (18): assert, crypto, dir, fs, ids, manifest, path, test (+10 more)

### Community 327 - "Plan: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests

### Community 328 - "Intent: Reduce the wait for the desktop bot to enter Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Reduce the wait for the desktop bot to enter Meet, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "makeRedactor"
Cohesion: 0.12
Nodes (26): makeRedactor(), Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Steps, Tests, Steps, Deviations from the spec (approved with this plan) (+18 more)

### Community 331 - "Intent: run the desktop runner and guest from main"
Cohesion: 0.29
Nodes (6): Affected, Constraints, Intent: run the desktop runner and guest from main, Open questions, Outcome, Problem

### Community 332 - "effects.js"
Cohesion: 0.12
Nodes (19): cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor() (+11 more)

### Community 333 - "Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)"
Cohesion: 0.25
Nodes (6): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), Rollback, Tests

### Community 334 - "grants.js"
Cohesion: 0.25
Nodes (7): allows(), crypto, SCOPES, assert, crypto, fixture(), test

### Community 335 - "portraits"
Cohesion: 0.25
Nodes (8): anchors, file, sha256, file, sha256, portraits, f01, f09

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "Design"
Cohesion: 0.13
Nodes (14): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 8. The spoken headline, 9. The record (+6 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "renderNotes"
Cohesion: 0.42
Nodes (9): confluencePageLink(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderConfluence(), button(), renderNote() (+1 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "Design"
Cohesion: 0.18
Nodes (10): 1. The bot reports a failed join (`bot/run.js` `start()`), 2. The bot retries a refused join, within one 300 s budget (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Alternatives rejected, Design, Risks, Spec: see why Meet refuses the call bot, and recover from it (+2 more)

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
Cohesion: 0.23
Nodes (14): createCfactorySource(), call(), connect(), view(), comments(), freshness(), scopedCards(), withClient() (+6 more)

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

### Community 357 - "Design"
Cohesion: 0.29
Nodes (6): investigationTermsText(), Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose an investigation, Verification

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

### Community 364 - "projectId"
Cohesion: 0.57
Nodes (6): createClient(), checkExpiry(), heard(), listProjects(), projectId(), request()

### Community 366 - "Intent: Approve durable card descriptions from the call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Approve durable card descriptions from the call, Open questions, Problem, Proposed outcome

### Community 367 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 368 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 369 - "Spec: Require elevation for card edits that can start a build"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification, checkElevation()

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

### Community 376 - "deflator.js"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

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

### Community 381 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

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

### Community 387 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 388 - "Spec: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: the bot hears in audio mode, and joins Meet on the first try, Verification

### Community 389 - "boundedJson"
Cohesion: 0.60
Nodes (5): perform(), get(), run(), boundedJson(), get()

### Community 390 - "Steps"
Cohesion: 0.50
Nodes (5): Steps, 3. Call and server wiring (`web/call.js`, `web/server.js`), detachCallEntries(), endCall(), startCall()

### Community 391 - "createShareDesktop"
Cohesion: 0.50
Nodes (4): createShareDesktop(), schedule(), stopPolling(), setup()

### Community 392 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 393 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 394 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 397 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 398 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 399 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f08

### Community 400 - "web/notes.js"
Cohesion: 0.20
Nodes (8): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification, { checkNote, sentence, headline, toMarkdown, notesHash }, { hashPayload }, { randomUUID }

### Community 401 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 402 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f10

### Community 403 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f11

### Community 404 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f12

### Community 405 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 406 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f15

### Community 407 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f16

### Community 408 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 409 - "repositoriesOf"
Cohesion: 0.50
Nodes (4): endCall(), startCall(), sweep(), repositoriesOf()

## Knowledge Gaps
- **35 isolated node(s):** `RFC-5389`, `RFC-6455`, `Buf8`, `Buf16`, `Buf32` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3302 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `RFC-5389`, `RFC-6455`, `Buf8` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `RFB` connect `RFB` to `rfb.js`, `Websock`, `Debug`, `browser.js`, `RSAAESAuthenticationState`, `Display`, `logging.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10153846153846154 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `cfactory-write.js`, `redact.js`, `Steps`, `rfactory-standup.js`, `core/test/notes.test.js`, `cfactory-write.test.js`, `claude-cli.test.js`, `lookups.test.js`, `rfactory.test.js`, `openai-responses.test.js`, `createGateway`, `e2e-inventory.js`, `test/board.test.js`, `Steps`, `e2e-remove.js`, `test cfactory.test.js`, `Plan: Refuse a spoken request that carries a wrapped credential`, `bot run()`, `run.js`, `gateway.test.js`, `mapCard`, `scope.test.js`, `redact.test.js`, `cardMeeting`, `standup`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `allowlist.js`, `loadScope`, `Plan: a read-only standup from one Jira project, on the page (first slice of #59)`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `runner.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10582010582010581 - nodes in this community are weakly interconnected._