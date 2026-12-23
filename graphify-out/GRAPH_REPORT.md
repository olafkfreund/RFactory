# Graph Report - 156-w6  (2026-12-23)

## Corpus Check
- 565 files · ~957,667 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 11, .nix 6, .graphql 1)

## Summary
- 6804 nodes · 11676 edges · 442 communities (407 shown, 35 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1551 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f7d3ba4c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- createInvestigationManager
- test/call.test.js
- Steps
- rfactory-standup.js
- Websock
- createLifecycle
- check
- cfactory-write.js
- local-git.js
- desktop.js
- podSelector
- redact.js
- runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- browser.js
- gemini.test.js
- GestureHandler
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
- cfactory.js
- containers
- brain.test.js
- lookups.test.js
- Design
- stt-bridge.test.js
- web/notes.js
- createRecord
- rfb.js
- verify.test.js
- rfactory.test.js
- Intent: Standalone GitLab standup on the web page (slice S3 of #2)
- meeting-browser.test.js
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- verify net.sh
- verify profiles.sh
- isLive
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- checkFacts
- refresh.js
- investigations.test.js
- proxy.js
- protocol.js
- shares.test.js
- schedule.test.js
- vnc.test.js
- Design
- ref_node_child_process
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- el
- Design
- loadRoles
- openai-responses.test.js
- jira-write.test.js
- Design
- createCallManager
- bot bot/package.json
- reviewCard
- createPublications
- Steps
- ref_node_fs
- Steps
- createShareManager
- vm-call.js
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
- RFB
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- deflate.js
- Spec: an approved, read-only Claude investigation from the call
- Design
- standup.test.js
- compareAfter
- Design
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- cfactory.test.js
- verify lifecycle.sh
- Design
- createApp
- hearing.js
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- publicEntry
- server.js
- web/test/actions.test.js
- steps
- createMeetings
- boundary.test.js
- providers
- Intent: call the bot "Factory"
- k8s.test.js
- refuseKeyEnv
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- browser.js
- k11.sh
- k3d mk-tls.sh
- inflate.js
- verify liveview.sh
- spec
- kyverno-scope.test.js
- spec
- render
- ref_node_http
- k8s-policy.js
- web/test/notes.test.js
- rfactory-auth.js
- jira.test.js
- Display
- trees.js
- RSAAESAuthenticationState
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- guard.test.js
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- logging.js
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- Spec: call the bot "Factory"
- check-egress.test.sh
- Spec: one live test call with 5-10 team members talking to Factory
- Plan: Give every Factory meeting a project workspace
- live-view.test.js
- Plan: `rfactory meetings`, list a project's recent calls from the CLI
- readiness.sh
- takeInventory
- agent-tools.test.js
- desktop-routes.js
- TightDecoder
- with
- claude-cli.js
- linear.test.js
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Debug
- Intent: run a Claude terminal from the call, and show it
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- createGateway
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- Design
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- Steps
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Design
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Design
- bootstrap-secrets.test.sh
- callevents.js
- Intent: Meeting agent web app for the Factories
- Design
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- agent-endpoint.test.js
- index.js
- source-guard.test.js
- Plan: cleanup day for the p620 RFactory pod leftovers
- projectId
- theme.js
- u8ArrayToBigInt
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- Steps
- Plan: Keep the owner and the source on a backlog card made from an approved action item
- el
- deploy.yml
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Plan: Agent workspace, a disposable desktop per call (#3)
- shell-browser.test.js
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Standalone mode S1: end-to-end results (#2 step 10)
- spec
- hard
- ports
- Cursor
- rbac.yaml
- Role rfactory-runner
- Design
- ref_node_crypto
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- notes-publication.js
- Intent: the bot hears in audio mode, and joins Meet on the first try
- points
- investigations.js
- Plan: Require elevation for card edits that can start a build
- des.js
- des.js
- Spec: project-aware calls
- How the bot hears
- Plan: Prove the daily prune end to end for Confluence recovery rows
- Steps
- tts.test.js
- Plan: Read the current call's elevation grant over MCP
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Standalone web standup from one local Git clone
- Plan: Let an MCP agent propose a card action
- Design
- join
- allowlist.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- AESEAXCipher
- Plan: Measure and test one desktop boot saving
- readme.test.js
- Design
- a
- Plan: Send no investigation request after the call ended
- Design
- containers
- Design
- items.test.js
- meeting.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Plan: Approve durable card descriptions from the call
- Plan: one live test call with 5-10 team members talking to Factory
- `e2e-*` cleanup operator runbook
- containers
- encode
- portraits
- Plan: run RFactory in the factory cluster
- k14 results: agent workspace desktops on k3d with KubeVirt
- Plan: project-aware calls, slice B (writes for every project)
- Plan: Publish approved standup notes to Confluence
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- createConfluencePublications
- gitlab.test.js
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- md5.js
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: Release the speech queue when a lookup cue is cancelled
- Plan: Phase 0, the Linux call test
- makeRedactor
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
- Plan: sticky non-PEM masks for the share log window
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
- ref_node_net
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- mesh
- k8s-lifecycle.test.js
- local-git.test.js
- Plan: Let an MCP agent propose an investigation
- web
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- Design
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- Spec: Standalone web standup from one local Git clone
- Plan: Gemini as a third answer provider in a call
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Plan: Publish approved standup notes to Confluence
- Intent: run the desktop runner and guest from main
- effects.js
- validLink
- createCfactorySource
- scoped
- RSACipher
- Plan: Show Factory's readiness on the project call page
- LegacyCrypto
- Deployment rfactory-proxy
- Node
- Intent: Turn standup follow-ups into approved Jira changes
- actions.js
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- spec/2026-12-12-27-grant-status.md
- storageclass.yaml
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- eyes
- stt
- Spec: Approved Jira follow-ups from call notes
- Intent: Enforce an egress limit for the RFactory pod
- Spec: Release the speech queue when a lookup cue is cancelled
- Intent: Show Factory's readiness on the project call page
- Plan: enforce an egress limit for the RFactory pod
- Plan: Read-only standalone Linear standup
- spoken
- Intent: see why Meet refuses the call bot, and recover from it
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- scope.test.js
- signin.sh
- scoped
- Plan: Phase 1a, a text standup in the web UI
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- crypto.js
- securityContext
- env
- permissions
- Intent: Gemini as a third answer provider in a call
- Spec: Show Factory's readiness on the project call page
- Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- ports
- spec
- securityContext
- web
- move
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- agent/call.js
- approve
- Intent: Standalone mode, without the Factories
- Intent: Read-only standalone Linear standup
- Plan: A face for the bot that talks when it speaks
- anchors
- Plan: Voice shortcut "Factory, what's next?" (#111)
- anchors
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- Design
- Intent: Standalone web standup from one local Git clone
- Intent: Review and control the Factories from the standup and the bot
- Intent: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Approve durable card descriptions from the call
- Intent: Stop one stage run by asking the bot
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Avatar portraits
- Spec: One test-stage watch per project call
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner
- loadInvestigations
- Intent: Answer "Factory, what's next?" from the project's ready queue
- Spec: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Propose a backlog card from an approved standup action item
- Spec: Publish approved standup notes to Confluence
- Intent: Keep the owner and the source on a backlog card made from an approved action item
- Intent: The standalone standup page uses the chosen brain
- connect
- deflator.js
- stt-languages.test.js
- Intent: Read-only standalone Linear standup
- Intent: Standalone web standup from one local Git clone
- Steps
- Design
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Spec: Keep the owner and the source on a backlog card made from an approved action item
- Spec: Require elevation for card edits that can start a build
- Spec: Let an MCP agent propose a card action
- Spec: Publish approved standup notes to Confluence
- Spec: Standalone GitLab standup on the web page (slice S3 of #2)
- anchors
- anchors
- anchors
- anchors
- anchors
- cfactory.js

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 70 edges
3. `loadScope()` - 62 edges
4. `createApp()` - 56 edges
5. `createCallManager()` - 52 edges
6. `createLifecycle()` - 46 edges
7. `createInvestigationManager()` - 40 edges
8. `checkFacts()` - 40 edges
9. `logSafeWindow()` - 39 edges
10. `createActionManager()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`)` --references--> `createCallManager()`  [INFERRED]
  spec/2026-11-26-52-project-aware-calls.md → web/call.js
- `Captions vs own transcription` --references--> `speak()`  [INFERRED]
  docs/hearing.md → web/call.js
- `Design` --references--> `queueSpeech()`  [INFERRED]
  spec/2026-12-12-113-test-watch.md → web/call.js
- `D3. Call routing` --references--> `requestAction()`  [INFERRED]
  spec/2026-12-23-28-stage-stop.md → web/call.js
- `Steps` --references--> `addressed()`  [INFERRED]
  plan/2026-12-08-99-meeting-workspace.md → web/call.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (442 total, 35 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (14): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+6 more)

### Community 2 - "createInvestigationManager"
Cohesion: 0.13
Nodes (19): clearInterval(), clientStatus(), createHandler(), createUpgrade(), crypto, dgram, fs, https (+11 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.06
Nodes (33): hashLink(), assert, bindingFor(), cardMeeting(), CLAUDE_CHOICE, deferred(), endCall(), { EventEmitter } (+25 more)

### Community 4 - "Steps"
Cohesion: 0.10
Nodes (28): guestHelper(), checkFactsDetailed(), join(), Problem, Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback (+20 more)

### Community 5 - "rfactory-standup.js"
Cohesion: 0.07
Nodes (40): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+32 more)

### Community 6 - "Websock"
Cohesion: 0.10
Nodes (3): Warn(), decodeUTF8(), Websock

### Community 7 - "createLifecycle"
Cohesion: 0.09
Nodes (37): nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach() (+29 more)

### Community 8 - "check"
Cohesion: 0.15
Nodes (14): Affected users and systems, Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`) (+6 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.10
Nodes (22): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+14 more)

### Community 10 - "local-git.js"
Cohesion: 0.20
Nodes (14): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+6 more)

### Community 11 - "desktop.js"
Cohesion: 0.15
Nodes (17): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+9 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "redact.js"
Cohesion: 0.11
Nodes (24): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), LINEAR_BODY (+16 more)

### Community 14 - "runner.test.js"
Cohesion: 0.08
Nodes (21): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+13 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "browser.js"
Cohesion: 0.06
Nodes (12): decode(), encode(), HextileDecoder, _checkWebCodecsH264DecodeSupport(), dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs (+4 more)

### Community 18 - "gemini.test.js"
Cohesion: 0.10
Nodes (20): checkGeminiDestination(), fs, geminiTurn(), instructions, path, plain(), validTokens(), answer (+12 more)

### Community 20 - "server.test.js"
Cohesion: 0.04
Nodes (29): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, highlightFixture(), http (+21 more)

### Community 21 - "cli.test.js"
Cohesion: 0.08
Nodes (19): checkClaudeModel(), { createHash }, destinationHash(), fs, path, setup(), assert, CLI (+11 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.09
Nodes (17): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+9 more)

### Community 24 - "github-web.test.js"
Cohesion: 0.07
Nodes (30): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+22 more)

### Community 25 - "agents.test.js"
Cohesion: 0.07
Nodes (27): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+19 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.12
Nodes (21): hashPayload(), agreedCardDescription(), checkNote(), closeEvidence(), headline(), KINDS, notesHash(), sentence() (+13 more)

### Community 27 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 28 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 29 - "cfactory-write.test.js"
Cohesion: 0.07
Nodes (24): assert, bareBlocked, bareStarted, before, card, createArgs, { createHash }, creationTarget (+16 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.13
Nodes (13): assert, { EventEmitter }, fixture(), fs, makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (26): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+18 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.14
Nodes (22): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+14 more)

### Community 33 - "cfactory.js"
Cohesion: 0.13
Nodes (14): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+6 more)

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "brain.test.js"
Cohesion: 0.08
Nodes (28): checkDestination(), turn(), createClient(), highlightSnapshot(), OpenAI, OVERRIDES, assert, highlight() (+20 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.08
Nodes (23): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), createGithubRead(), newest() (+15 more)

### Community 37 - "Design"
Cohesion: 0.13
Nodes (15): afterJoin(), Turning the camera on, A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27) (+7 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.05
Nodes (21): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate }, TERMINAL, installSttBridge() (+13 more)

### Community 39 - "web/notes.js"
Cohesion: 0.11
Nodes (15): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+7 more)

### Community 40 - "createRecord"
Cohesion: 0.06
Nodes (38): loadRoles(), assert, BIN, { execFile }, execute, fs, http, { join } (+30 more)

### Community 41 - "rfb.js"
Cohesion: 0.04
Nodes (12): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+4 more)

### Community 42 - "verify.test.js"
Cohesion: 0.07
Nodes (20): assert, CHECKS, FakeWorker, fixtureDir(), fs, guardRun(), http, INPUT (+12 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "Intent: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.20
Nodes (6): Affected users and systems, Constraints, Intent: Standalone GitLab standup on the web page (slice S3 of #2), Open questions, Problem, Proposed outcome

### Community 45 - "meeting-browser.test.js"
Cohesion: 0.08
Nodes (28): peer(), Steps, createRecord(), files(), lastEntries(), prune(), unfinished(), unfinishedInvestigations() (+20 more)

### Community 46 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.05
Nodes (32): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+24 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "isLive"
Cohesion: 0.16
Nodes (15): isLive(), renewLease(), Affected users and systems, Constraints, Intent: Send no investigation request after the call ended, Open questions, Problem, Proposed outcome (+7 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (30): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.12
Nodes (12): Steps, Pieces, botName(), path, run(), assert, { EventEmitter }, fs (+4 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "checkFacts"
Cohesion: 0.05
Nodes (39): checkFacts(), assert, checked(), snapshot, test, Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet (+31 more)

### Community 54 - "refresh.js"
Cohesion: 0.22
Nodes (11): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+3 more)

### Community 55 - "investigations.test.js"
Cohesion: 0.32
Nodes (21): createInvestigationManager(), approve(), clearLiveTimers(), closeLog(), findRun(), finish(), goRunning(), note() (+13 more)

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (42): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+34 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "shares.test.js"
Cohesion: 0.15
Nodes (17): crypto, { hashPayload }, approve(), assert, binding, callOf(), cardCall(), { loadRoles } (+9 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (15): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+7 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "Design"
Cohesion: 0.13
Nodes (15): stopShare(), Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view (+7 more)

### Community 62 - "ref_node_child_process"
Cohesion: 0.20
Nodes (13): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, findVeth(), fs (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.11
Nodes (15): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+7 more)

### Community 66 - "el"
Cohesion: 0.29
Nodes (14): confluencePageLink(), el(), formatProvider(), handleCall(), handleNotes(), loadNotes(), notesStoreOf(), postNote() (+6 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "loadRoles"
Cohesion: 0.09
Nodes (23): Steps, agentFixture(), approve(), assert, binding, deferred(), fs, { loadRoles } (+15 more)

### Community 69 - "openai-responses.test.js"
Cohesion: 0.09
Nodes (28): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), C5. Tools and wrapper (`web/agent-tools.js`), Contracts (fixed; steps refer to them), Deviations (+20 more)

### Community 70 - "jira-write.test.js"
Cohesion: 0.12
Nodes (25): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+17 more)

### Community 71 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "createCallManager"
Cohesion: 0.13
Nodes (42): runner(), Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet(), askMeeting() (+34 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "reviewCard"
Cohesion: 0.16
Nodes (15): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+7 more)

### Community 75 - "createPublications"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 76 - "Steps"
Cohesion: 0.12
Nodes (14): fs, LABEL, { randomUUID, hkdfSync }, admin, assert, fakeK8s(), fixture(), fs (+6 more)

### Community 77 - "ref_node_fs"
Cohesion: 0.06
Nodes (31): assert, cp, fs, os, path, test, createStt(), transcribe() (+23 more)

### Community 78 - "Steps"
Cohesion: 0.22
Nodes (8): event(), Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Steps, Tests

### Community 79 - "createShareManager"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "vm-call.js"
Cohesion: 0.09
Nodes (22): Deviations, Done when, Evidence, Open questions, Plan: show why a desktop call was refused when the bot transcribes the call itself, Post-merge, Review triage, Rollback (+14 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.test.js"
Cohesion: 0.10
Nodes (26): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+18 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "ref_node_assert"
Cohesion: 0.08
Nodes (20): assert, test, assert, fs, path, root, test, assert (+12 more)

### Community 86 - "web/call.js"
Cohesion: 0.12
Nodes (16): CLAUDE, toWhisperLanguage(), WHISPER_LANGUAGES, assert, test, BOT_CMD, { buildStandup, speakStandupHeadline, speakNextCards }, { checkFacts, checkFactsDetailed } (+8 more)

### Community 87 - "core/package.json"
Cohesion: 0.13
Nodes (16): bin, rfactory, dependencies, openai@7.57.0, devDependencies, graphql@16.15.0, engines, node (+8 more)

### Community 88 - "Plan: Refuse a spoken request that carries a wrapped credential"
Cohesion: 0.16
Nodes (15): containsPreviewCredential(), containsSpokenCredential(), containsNormalisedSecret(), Design, Deviations, Done when, Evidence, Plan: Refuse a spoken request that carries a wrapped credential (+7 more)

### Community 89 - "bot run()"
Cohesion: 0.14
Nodes (33): pageLeft(), run(), abandon(), discardOpen(), failureReport(), idleAvatar(), leftConfirmed(), newGate() (+25 more)

### Community 90 - "Design"
Cohesion: 0.08
Nodes (25): idle(), setCameraRenderer(), speechLevel(), ctx(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback (+17 more)

### Community 91 - "RFB"
Cohesion: 0.07
Nodes (3): RFB, clientToElement(), Error()

### Community 92 - "rfactory-client.js"
Cohesion: 0.12
Nodes (15): action, events, fields(), investigation, item, meeting, noteSet, readEvent() (+7 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.17
Nodes (26): Review triage, Steps, Design, createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting() (+18 more)

### Community 95 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "standup.test.js"
Cohesion: 0.15
Nodes (18): toSpeech(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, test, assert (+10 more)

### Community 99 - "compareAfter"
Cohesion: 0.09
Nodes (21): compareAfter(), Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome, 2. `core/bin/e2e-inventory.js`: the pure part (codex) (+13 more)

### Community 100 - "Design"
Cohesion: 0.12
Nodes (15): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline (+7 more)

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
Cohesion: 0.24
Nodes (20): Steps, 3. Call and server wiring (`web/call.js`, `web/server.js`), createActionManager(), detachCallEntries(), elevationLost(), endCall(), enqueue(), expire() (+12 more)

### Community 105 - "cfactory.test.js"
Cohesion: 0.14
Nodes (6): assert, callTool(), invReplies(), invWith(), reply(), test

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "createApp"
Cohesion: 0.19
Nodes (26): Steps, Steps, Steps, Steps, Steps, 5. The web app and the page (`web/server.js`, `web/public/app.js`), 4. Web server and page (`web/server.js`, `web/public/app.js`), What is true today (checked in this worktree) (+18 more)

### Community 109 - "hearing.js"
Cohesion: 0.07
Nodes (28): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, FCT_KEY, NOTE (+20 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.09
Nodes (21): Deviations (Codex review of the approved plan, 2026-11-17), 1. The service: `rfactory-stt`, 2. In the bot (`bot/run.js`, both deployments): cut speech, send segments, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design (+13 more)

### Community 112 - "publicEntry"
Cohesion: 0.22
Nodes (13): Review triage, endCall(), expire(), list(), proposalPayload(), publicEntry(), reject(), request() (+5 more)

### Community 113 - "server.js"
Cohesion: 0.11
Nodes (25): Steps, @rfactory/core, sourcesOf(), sourceUrl(), composeLookups(), composeWrites(), DESKTOP_STATIC, fs (+17 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.08
Nodes (23): acceptStop(), approve(), assert, binding, create, descriptionFixture(), editFixture(), elevationFixture() (+15 more)

### Community 115 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "createMeetings"
Cohesion: 0.12
Nodes (28): copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune(), read() (+20 more)

### Community 117 - "boundary.test.js"
Cohesion: 0.11
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 118 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "k8s.test.js"
Cohesion: 0.18
Nodes (8): createK8s(), fs, assert, fs, http, os, path, test

### Community 121 - "refuseKeyEnv"
Cohesion: 0.07
Nodes (29): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+21 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "browser.js"
Cohesion: 0.09
Nodes (16): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), isIOS() (+8 more)

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (15): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+7 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "render"
Cohesion: 0.24
Nodes (12): ago(), clear(), clock(), day(), fill(), loadMeetings(), loadReviewCard(), render() (+4 more)

### Community 133 - "ref_node_http"
Cohesion: 0.07
Nodes (23): checkOpenAiDestination(), fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http (+15 more)

### Community 134 - "k8s-policy.js"
Cohesion: 0.15
Nodes (19): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+11 more)

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.14
Nodes (17): agreedActions(), agreedNotes(), approveFor(), assert, { createHash }, ended(), KEYS, { loadRoles } (+9 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.14
Nodes (24): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+16 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (20): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+12 more)

### Community 139 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 140 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (4): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin, encodeUTF8()

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "guard.test.js"
Cohesion: 0.12
Nodes (13): createApi(), assert, cniResult(), entry, { execFileSync }, fake(), fs, https (+5 more)

### Community 153 - "logging.js"
Cohesion: 0.16
Nodes (3): H264Context, H264Decoder, H264Parser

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

### Community 159 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 160 - "Plan: `rfactory meetings`, list a project's recent calls from the CLI"
Cohesion: 0.17
Nodes (11): Deviations, Done when, Evidence, Open questions, Plan: `rfactory meetings`, list a project's recent calls from the CLI, Post-merge, Proposed outcome, Review triage (+3 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "takeInventory"
Cohesion: 0.17
Nodes (15): takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Deviations, Done when, Evidence (+7 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.12
Nodes (14): createAgentTools(), agent, assert, clock, liveCall, liveGrant(), { makeRedactor }, noBy() (+6 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.14
Nodes (19): Deviations from the spec (for approval with this plan), createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue() (+11 more)

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "claude-cli.js"
Cohesion: 0.13
Nodes (15): Deviations, Done when, Evidence, Plan: Say "stopped" once a stop that was only accepted is confirmed, Post-merge, Review triage, Rollback, Steps (+7 more)

### Community 168 - "linear.test.js"
Cohesion: 0.14
Nodes (19): linearBinding(), perform(), get(), run(), boundedJson(), get(), createLinearSource(), readPages() (+11 more)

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

### Community 174 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.18
Nodes (10): 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead), Decisions (2026-11-27), Decisions (approved intent and spec), Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers (+2 more)

### Community 175 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "createGateway"
Cohesion: 0.07
Nodes (29): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+21 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "Design"
Cohesion: 0.20
Nodes (10): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Source adapters (+2 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.07
Nodes (25): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+17 more)

### Community 182 - "Steps"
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

### Community 186 - "Design"
Cohesion: 0.07
Nodes (26): has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback, Steps (+18 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "callevents.js"
Cohesion: 0.19
Nodes (17): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect(), handshake() (+9 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.09
Nodes (20): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+12 more)

### Community 190 - "Design"
Cohesion: 0.14
Nodes (14): 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure), 8. `core/src/sources/cfactory.js` (+6 more)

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
Cohesion: 0.09
Nodes (29): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+21 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 197 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 198 - "projectId"
Cohesion: 0.49
Nodes (9): oidc(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), failure() (+1 more)

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "Steps"
Cohesion: 0.35
Nodes (11): Steps, decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions() (+3 more)

### Community 207 - "Plan: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.15
Nodes (13): Design, Deviations, Done when, Evidence, Plan: Keep the owner and the source on a backlog card made from an approved action item, Post-merge, Review triage, Rollback (+5 more)

### Community 208 - "el"
Cohesion: 0.13
Nodes (15): clearCaptionsNotice(), findCaptionDismiss(), watchCaptionsDialog(), Design, Deviations, Done when, Evidence, Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner (+7 more)

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.17
Nodes (15): cidr(), contains(), ipValue(), net, preview(), validatePreview(), Decisions carried over from the approved spec, Facts checked in the real repos (+7 more)

### Community 212 - "shell-browser.test.js"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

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

### Community 219 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 220 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

### Community 221 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 222 - "ref_node_crypto"
Cohesion: 0.27
Nodes (17): Steps, binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+9 more)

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

### Community 227 - "notes-publication.js"
Cohesion: 0.18
Nodes (9): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, { notesHash }, outcomes, RECORD_ERROR, STALE (+1 more)

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 229 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 230 - "investigations.js"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 231 - "Plan: Require elevation for card edits that can start a build"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 232 - "des.js"
Cohesion: 0.18
Nodes (10): PC2, SP1, SP2, SP3, SP4, SP5, SP6, SP7 (+2 more)

### Community 233 - "des.js"
Cohesion: 0.17
Nodes (3): DES, DESCBCCipher, DESECBCipher

### Community 234 - "Spec: project-aware calls"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: project-aware calls, Verification

### Community 235 - "How the bot hears"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 236 - "Plan: Prove the daily prune end to end for Confluence recovery rows"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: Prove the daily prune end to end for Confluence recovery rows, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 237 - "Steps"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Tests

### Community 238 - "tts.test.js"
Cohesion: 0.11
Nodes (12): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+4 more)

### Community 239 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.20
Nodes (9): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem (+1 more)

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

### Community 246 - "Design"
Cohesion: 0.20
Nodes (9): Alternatives rejected, D1. `logSafeWindow` gains two options (`core/src/redact.js:351-553`), D2. `web/shares.js` `frameFor`, log view (`web/shares.js:95-105`), D3. What "never less than main" means, Design, Risks, Spec: sticky non-PEM masks for the share log window, Suggestions taken (+1 more)

### Community 247 - "join"
Cohesion: 0.12
Nodes (15): releaseAttempt(), addInitScript(), Decisions (approved intent and spec), Deviations, Plan: see why Meet refuses the call bot, and recover from it, Rollback, Steps, Tests (+7 more)

### Community 248 - "allowlist.js"
Cohesion: 0.10
Nodes (33): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+25 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.11
Nodes (31): DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), name(), parseJiraToken() (+23 more)

### Community 253 - "Plan: Measure and test one desktop boot saving"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Measure and test one desktop boot saving, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 254 - "readme.test.js"
Cohesion: 0.20
Nodes (7): assert, fs, os, path, readme, root, test

### Community 255 - "Design"
Cohesion: 0.42
Nodes (10): createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server(), status(), stillBound() (+2 more)

### Community 257 - "Plan: Send no investigation request after the call ended"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Open questions, Plan: Send no investigation request after the call ended, Post-merge, Review triage, Rollback (+1 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "Design"
Cohesion: 0.20
Nodes (9): 1. The bot reports a failed join (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Alternatives rejected, Design, Risks, Spec: see why Meet refuses the call bot, and recover from it, The intent's open questions (+1 more)

### Community 261 - "items.test.js"
Cohesion: 0.07
Nodes (25): tools(), FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), createGithubSource() (+17 more)

### Community 262 - "meeting.js"
Cohesion: 0.25
Nodes (13): endpoint(), get(), labels, link(), listSources(), projectLink(), questionStates, recapStates (+5 more)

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

### Community 268 - "encode"
Cohesion: 0.08
Nodes (16): wireRoundTrip(), crypto, net, { StringDecoder }, createDecoder(), encode(), assert, fs (+8 more)

### Community 269 - "portraits"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Open questions, Plan: `rfactory notes`, list a project's call notes from the CLI, Post-merge, Proposed outcome (+3 more)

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
Cohesion: 0.15
Nodes (12): count(), COUNT_CLAIM, announce(), publish(), summarize(), { hashPayload, revalidate, investigationApprovalText, investigationTermsText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID } (+4 more)

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "createConfluencePublications"
Cohesion: 0.50
Nodes (12): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), recovery() (+4 more)

### Community 277 - "gitlab.test.js"
Cohesion: 0.25
Nodes (6): project(), assert, json(), meta, source(), test

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.11
Nodes (16): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing, Deviations, Plan: Measure the desktop startup baseline (+8 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "md5.js"
Cohesion: 0.35
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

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

### Community 286 - "makeRedactor"
Cohesion: 0.07
Nodes (43): legacyPemSpans(), makeRedactor(), linearSpans(), logSafeWindow(), maskSpans(), redact(), redactString(), mergeSpans() (+35 more)

### Community 287 - "README.md"
Cohesion: 0.32
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 288 - "wireProjectCall"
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
Cohesion: 0.09
Nodes (22): mapGitlab(), mapItem(), gitlab(), Approved decisions (carried over from intent and spec), Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2) (+14 more)

### Community 299 - "Plan: sticky non-PEM masks for the share log window"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: sticky non-PEM masks for the share log window, Post-merge, Review triage, Rollback, Tests

### Community 300 - "Intent: Require elevation for card edits that can start a build"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome

### Community 301 - "RFactory operator guide"
Cohesion: 0.12
Nodes (17): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Brain highlights, Cluster deployment, Components, Confluence standup notes, Credential provisioning, Jira follow-ups, Local Git clone (+9 more)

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
Nodes (17): Agents (MCP), Approved Jira follow-ups from call notes, Brain highlights, Deployment, Elevated builds, Feature list, GitLab, How the bot hears (+9 more)

### Community 309 - "Plan: Publish the user and operator guides"
Cohesion: 0.40
Nodes (4): Plan: Publish the user and operator guides, Rollback, Steps, Tests

### Community 310 - "Plan: Keep protected cards visible in the held inventory"
Cohesion: 0.40
Nodes (4): Plan: Keep protected cards visible in the held inventory, Rollback, Steps, Tests

### Community 311 - "Intent: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Recover complete commands and dismiss the captions dialog in Meet, Open questions, Problem, Proposed outcome

### Community 312 - "ref_node_net"
Cohesion: 0.27
Nodes (6): createProfile(), readHead(), assert, KEY, setup(), { test }

### Community 313 - "Plan: PEM eviction carry agrees with the whole window on doubled carriage returns"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: PEM eviction carry agrees with the whole window on doubled carriage returns, Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 314 - "Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 316 - "k8s-lifecycle.test.js"
Cohesion: 0.22
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 317 - "local-git.test.js"
Cohesion: 0.10
Nodes (17): assert, crypto, dir, fs, ids, manifest, path, test (+9 more)

### Community 318 - "Plan: Let an MCP agent propose an investigation"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Open questions, Plan: Let an MCP agent propose an investigation, Post-merge, Rollback, Tests

### Community 319 - "web"
Cohesion: 0.08
Nodes (24): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+16 more)

### Community 320 - "e2e-remove.js"
Cohesion: 0.14
Nodes (33): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep(), fail() (+25 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, D1. Switch, D2. Hearing, D3. Call routing, D5. Manager: bind, approve, report, D7. Page, Design, Risks (+2 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 326 - "Spec: Standalone web standup from one local Git clone"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Design, Inference and presentation, Repository boundary and commands, Risks, Scope and access, Spec: Standalone web standup from one local Git clone, Verification

### Community 327 - "Plan: Gemini as a third answer provider in a call"
Cohesion: 0.10
Nodes (21): projectProviders(), functionCall(), response(), Design, Deviations, Done when, Evidence, Open questions (+13 more)

### Community 328 - "Intent: Reduce the wait for the desktop bot to enter Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Reduce the wait for the desktop bot to enter Meet, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Plan: Publish approved standup notes to Confluence"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Publish approved standup notes to Confluence, Post-merge, Review triage, Rollback, Tests

### Community 331 - "Intent: run the desktop runner and guest from main"
Cohesion: 0.29
Nodes (6): Affected, Constraints, Intent: run the desktop runner and guest from main, Open questions, Outcome, Problem

### Community 332 - "effects.js"
Cohesion: 0.10
Nodes (24): cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor() (+16 more)

### Community 333 - "validLink"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 334 - "createCfactorySource"
Cohesion: 0.08
Nodes (34): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, createCfactorySource(), call(), connect() (+26 more)

### Community 335 - "scoped"
Cohesion: 0.22
Nodes (8): Design, Done when, Evidence, Plan: Stop one stage run by asking the bot, Post-merge, Review triage, Rollback, Tests

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "actions.js"
Cohesion: 0.13
Nodes (16): { agreedCardDescription, closeEvidence }, confirmStop(), end(), schedule(), tick(), ELEVATED_ACTIONS, FINAL, { hasAllowedFields, validate, previewableText, hashPayload, canonical } (+8 more)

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

### Community 348 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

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

### Community 355 - "Plan: Read-only standalone Linear standup"
Cohesion: 0.25
Nodes (8): anchors, file, sha256, file, sha256, portraits, f01, f09

### Community 356 - "spoken"
Cohesion: 0.32
Nodes (7): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, firstSentences(), spoken()

### Community 357 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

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

### Community 364 - "scope.test.js"
Cohesion: 0.17
Nodes (11): source, commit, path, repo, assert, fixture(), fs, jiraWriteFixture() (+3 more)

### Community 366 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 367 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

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

### Community 373 - "Intent: Gemini as a third answer provider in a call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Gemini as a third answer provider in a call, Open questions, Problem, Proposed outcome

### Community 374 - "Spec: Show Factory's readiness on the project call page"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Show Factory's readiness on the project call page, Verification

### Community 375 - "Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Proposed outcome

### Community 376 - "Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.29
Nodes (6): Approved spec decisions, Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Rollback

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

### Community 381 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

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

### Community 387 - "agent/call.js"
Cohesion: 0.06
Nodes (32): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+24 more)

### Community 388 - "approve"
Cohesion: 0.62
Nodes (7): approve(), refuseElevation(), emit(), finish(), publishDenial(), recover(), remember()

### Community 389 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome

### Community 390 - "Intent: Read-only standalone Linear standup"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Read-only standalone Linear standup, Open questions, Problem, Proposed outcome

### Community 391 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 392 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 393 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Say "stopped" once a stop that was only accepted is confirmed, Open questions, Problem, Proposed outcome

### Community 394 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f10

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 397 - "Design"
Cohesion: 0.29
Nodes (6): @modelcontextprotocol/sdk@1.32.2, { ListToolsRequestSchema, CallToolRequestSchema }, run(), { Server }, { StdioServerTransport }, @modelcontextprotocol/sdk

### Community 398 - "Intent: Standalone web standup from one local Git clone"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone web standup from one local Git clone, Open questions, Problem, Proposed outcome

### Community 399 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

### Community 400 - "Intent: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: show why a desktop call was refused when the bot transcribes the call itself, Open questions, Problem, Proposed outcome

### Community 401 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 402 - "Intent: Stop one stage run by asking the bot"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Stop one stage run by asking the bot, Open questions, Problem, Proposed outcome

### Community 403 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 404 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 405 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 414 - "Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner"
Cohesion: 0.13
Nodes (15): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+7 more)

### Community 415 - "loadInvestigations"
Cohesion: 0.33
Nodes (5): Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 416 - "Intent: Answer "Factory, what's next?" from the project's ready queue"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+19 more)

### Community 417 - "Spec: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: show why a desktop call was refused when the bot transcribes the call itself, Verification

### Community 418 - "Spec: Propose a backlog card from an approved standup action item"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification

### Community 419 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 420 - "Intent: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Keep the owner and the source on a backlog card made from an approved action item, Open questions, Problem, Proposed outcome

### Community 422 - "Intent: The standalone standup page uses the chosen brain"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: The standalone standup page uses the chosen brain, Open questions, Problem, Proposed outcome

### Community 423 - "connect"
Cohesion: 0.29
Nodes (6): Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Steps, Tests

### Community 425 - "deflator.js"
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 426 - "stt-languages.test.js"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification, checkElevation()

### Community 427 - "Intent: Read-only standalone Linear standup"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose a card action, Verification

### Community 428 - "Intent: Standalone web standup from one local Git clone"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 429 - "Steps"
Cohesion: 1.00
Nodes (3): readRows(), push(), receiveLine()

### Community 430 - "Design"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 431 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 432 - "Spec: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Keep the owner and the source on a backlog card made from an approved action item, Verification

### Community 433 - "Spec: Require elevation for card edits that can start a build"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 434 - "Spec: Let an MCP agent propose a card action"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f08

### Community 435 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f11

### Community 436 - "Spec: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f12

### Community 437 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 438 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f15

### Community 439 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f16

### Community 441 - "anchors"
Cohesion: 0.29
Nodes (6): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 1a, a text standup in the web UI, Rollback, Tests

### Community 444 - "anchors"
Cohesion: 0.25
Nodes (7): allows(), crypto, SCOPES, assert, crypto, fixture(), test

### Community 445 - "cfactory.js"
Cohesion: 0.10
Nodes (24): cap(), collect(), walk(), { Client }, inScope(), mapCard(), parseIssueRef(), repositoryOf() (+16 more)

## Knowledge Gaps
- **35 isolated node(s):** `BEATS`, `PODUID`, `RUNNER_URL`, `VERIFY_CA`, `VERIFY_CERT` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3546 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `BEATS`, `PODUID`, `RUNNER_URL` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `rfactory-standup.js`, `ref_node_http`, `cfactory-write.js`, `redact.js`, `gemini.test.js`, `cli.test.js`, `core/test/notes.test.js`, `cfactory-write.test.js`, `claude-cli.test.js`, `brain.test.js`, `lookups.test.js`, `stt-bridge.test.js`, `createRecord`, `rfactory.test.js`, `Intent: Standalone GitLab standup on the web page (slice S3 of #2)`, `createGateway`, `e2e-inventory.js`, `anchors`, `cfactory.js`, `e2e-remove.js`, `openai-responses.test.js`, `createCfactorySource`, `Plan: Refuse a spoken request that carries a wrapped credential`, `bot run()`, `standup.test.js`, `compareAfter`, `cfactory.test.js`, `scope.test.js`, `createApp`, `allowlist.js`, `loadScope`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `RFB` connect `RFB` to `Websock`, `rfb.js`, `Display`, `Debug`, `RSAAESAuthenticationState`, `browser.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `createInvestigationManager` be split into smaller, more focused modules?**
  _Cohesion score 0.13043478260869565 - nodes in this community are weakly interconnected._