# Graph Report - 154-w6  (2026-12-23)

## Corpus Check
- 560 files · ~946,838 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 11, .nix 6, .graphql 1)

## Summary
- 6738 nodes · 11560 edges · 430 communities (399 shown, 31 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1524 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd1b9a6e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- runner.js
- test/call.test.js
- checkFactsDetailed
- rfactory-standup.js
- Websock
- createLifecycle
- check
- cfactory-write.js
- local-git.js
- desktop-ui.test.js
- podSelector
- redact.js
- runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- logging.js
- gemini.test.js
- GestureHandler
- server.test.js
- cli.test.js
- avatar-renderer.test.js
- Profiles
- github.test.js
- agents.test.js
- core/test/notes.test.js
- containers
- rules
- cfactory-write.test.js
- e2e-remove.test.js
- share.test.js
- destination.js
- startup-timing.test.js
- containers
- openai-compat.js
- lookups.test.js
- afterJoin
- stt-bridge.test.js
- web/notes.js
- createRecord
- rfb.js
- verify.test.js
- rfactory.test.js
- Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)
- Plan: Say "stopped" once a stop that was only accepted is confirmed
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- verify net.sh
- verify profiles.sh
- Steps
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- checkFacts
- ref_node_crypto
- createInvestigationManager
- proxy.js
- protocol.js
- shares.test.js
- schedule.test.js
- vnc.test.js
- Design
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- boundedJson
- Design
- loadRoles
- el
- jira-write.test.js
- Design
- createCallManager
- bot bot/package.json
- reviewCard
- createPublications
- profiles.test.js
- ref_node_fs
- Plan: the bot hears the call itself (its own speech-to-text)
- createShareManager
- vm-call.js
- Design
- spike spike/package.json
- startup-timing.js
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
- mapCard
- Design
- Design
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- cfactory.test.js
- verify lifecycle.sh
- Design
- Steps
- hearing.js
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- Plan: Phase 3, act on the Factories from the call
- server.js
- web/test/actions.test.js
- steps
- createMeetings
- boundary.test.js
- providers
- Intent: call the bot "Factory"
- protocol.test.js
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
- cardMeeting
- ref_node_http
- ref_node_net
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
- ref_node_child_process
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- H264Decoder
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- Spec: call the bot "Factory"
- check-egress.test.sh
- Spec: one live test call with 5-10 team members talking to Factory
- Plan: Give every Factory meeting a project workspace
- createApp
- Plan: `rfactory meetings`, list a project's recent calls from the CLI
- readiness.sh
- takeInventory
- agent-tools.test.js
- desktop-routes.js
- TightDecoder
- with
- github-web.test.js
- linear.js
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Debug
- Intent: run a Claude terminal from the call, and show it
- hashOf
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- createGateway
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- spec/2026-11-17-2-standalone-mode.md
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- render
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Design
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Design
- bootstrap-secrets.test.sh
- callevents.js
- Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- brain.test.js
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- agent-endpoint.test.js
- index.js
- readme.test.js
- Plan: cleanup day for the p620 RFactory pod leftovers
- projectId
- theme.js
- u8ArrayToBigInt
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- gitlab.test.js
- Plan: Keep the owner and the source on a backlog card made from an approved action item
- Steps
- deploy.yml
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Plan: Agent workspace, a disposable desktop per call (#3)
- shell-browser.test.js
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)
- spec
- hard
- ports
- Cursor
- rbac.yaml
- Role rfactory-runner
- Design
- createGrantManager
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- notes-publication.js
- Intent: the bot hears in audio mode, and joins Meet on the first try
- points
- Design
- Plan: Require elevation for card edits that can start a build
- ZRLEDecoder
- des.js
- Steps
- How the bot hears
- Plan: Prove the daily prune end to end for Confluence recovery rows
- Plan: Read the current call's elevation grant over MCP
- client.test.js
- gateway.test.js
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
- investigations.js
- createGuard
- a
- net.js
- Design
- containers
- rfactory-meetings.test.js
- items.test.js
- meeting.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Plan: Approve durable card descriptions from the call
- Plan: one live test call with 5-10 team members talking to Factory
- `e2e-*` cleanup operator runbook
- containers
- Plan: desktops as KubeVirt VMs in the k3d cluster (#3, revision)
- guard.test.js
- Plan: run RFactory in the factory cluster
- k14 results: agent workspace desktops on k3d with KubeVirt
- Plan: Stop one stage run by asking the bot
- Plan: Publish approved standup notes to Confluence
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- createConfluencePublications
- pod.test.js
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
- Steps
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
- profile.test.js
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- mesh
- lifecycle.js
- portraits
- Design
- web
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- Design
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- avatars.test.js
- scope.test.js
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Plan: Let an MCP agent propose an investigation
- Intent: run the desktop runner and guest from main
- effects.js
- Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- cfactory.js
- client.js
- RSACipher
- Plan: Show Factory's readiness on the project call page
- LegacyCrypto
- Deployment rfactory-proxy
- scoped
- Intent: Turn standup follow-ups into approved Jira changes
- actions.js
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- grants.js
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
- redact.test.js
- Intent: redact credentials that wrap across log lines
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- Intent: removal script and operator runbook for `e2e-*` cleanup
- signin.sh
- Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer
- Plan: Phase 1a, a text standup in the web UI
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- crypto.js
- securityContext
- env
- permissions
- Intent: Gemini as a third answer provider in a call
- Spec: Show Factory's readiness on the project call page
- Intent: Say "stopped" once a stop that was only accepted is confirmed
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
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
- Design
- Design
- Plan: redact credentials that wrap across log lines
- Spec: Require elevation for card edits that can start a build
- anchors
- Spec: Read-only standalone Linear standup
- anchors
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- @modelcontextprotocol/sdk
- anchors
- anchors
- Intent: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Approve durable card descriptions from the call
- Intent: Stop one stage run by asking the bot
- anchors
- Avatar portraits
- Spec: One test-stage watch per project call
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner
- investigations.test.js
- Plan: Voice shortcut "Factory, what's next?" (#111)
- anchors
- anchors
- anchors
- Intent: Keep the owner and the source on a backlog card made from an approved action item
- validLink
- standup
- anchors
- Spec: Let an MCP agent propose an investigation
- deflator.js
- anchors
- anchors
- anchors
- Spec: Keep the owner and the source on a backlog card made from an approved action item

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 68 edges
3. `loadScope()` - 62 edges
4. `createApp()` - 54 edges
5. `createCallManager()` - 52 edges
6. `createLifecycle()` - 46 edges
7. `checkFacts()` - 40 edges
8. `createInvestigationManager()` - 40 edges
9. `logSafeWindow()` - 39 edges
10. `createActionManager()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `Prerequisites (named revisions)` --references--> `createActionManager()`  [INFERRED]
  plan/2026-11-17-3-agent-workspace.md → web/actions.js
- `Steps` --references--> `refuseElevation()`  [INFERRED]
  plan/2026-12-12-22-dispatch-elevation.md → web/actions.js
- `Design` --references--> `checkElevation()`  [INFERRED]
  spec/2026-12-12-22-dispatch-elevation.md → web/actions.js
- `Scope and access` --references--> `composeStandalone()`  [INFERRED]
  spec/2026-12-12-2-local-git.md → web/server.js
- `3. Tests` --references--> `createHearing()`  [INFERRED]
  spec/2026-11-26-62-bot-name-factory.md → core/src/call/hearing.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (430 total, 31 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (14): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+6 more)

### Community 2 - "runner.js"
Cohesion: 0.10
Nodes (22): clearInterval(), createK8s(), fs, clientStatus(), createHandler(), createUpgrade(), crypto, dgram (+14 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.07
Nodes (13): assert, CLAUDE_CHOICE, deferred(), { EventEmitter }, fs, GEMINI_CHOICE, lookupCueCall(), OPENAI_CHOICE (+5 more)

### Community 4 - "checkFactsDetailed"
Cohesion: 0.10
Nodes (24): guestHelper(), checkFactsDetailed(), Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Problem (+16 more)

### Community 5 - "rfactory-standup.js"
Cohesion: 0.14
Nodes (22): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+14 more)

### Community 6 - "Websock"
Cohesion: 0.10
Nodes (3): decodeUTF8(), encodeUTF8(), Websock

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (37): nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach() (+29 more)

### Community 8 - "check"
Cohesion: 0.16
Nodes (13): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`), Alternatives rejected (+5 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.10
Nodes (24): authenticatedClient(), getClient(), invoke(), { Client }, confirmsDescription(), createCfactoryNotesPublication(), createCfactoryWriter(), { createHash } (+16 more)

### Community 10 - "local-git.js"
Cohesion: 0.19
Nodes (15): validateLocalGit(), check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs (+7 more)

### Community 11 - "desktop-ui.test.js"
Cohesion: 0.09
Nodes (19): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+11 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "redact.js"
Cohesion: 0.11
Nodes (24): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), LINEAR_BODY (+16 more)

### Community 14 - "runner.test.js"
Cohesion: 0.09
Nodes (17): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+9 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "logging.js"
Cohesion: 0.13
Nodes (5): HextileDecoder, Error(), DataChannel, rawChannelProps, ReadyStates

### Community 18 - "gemini.test.js"
Cohesion: 0.11
Nodes (19): fs, geminiTurn(), instructions, path, plain(), validTokens(), answer, assert (+11 more)

### Community 20 - "server.test.js"
Cohesion: 0.04
Nodes (29): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, highlightFixture(), http (+21 more)

### Community 21 - "cli.test.js"
Cohesion: 0.10
Nodes (13): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+5 more)

### Community 22 - "avatar-renderer.test.js"
Cohesion: 0.09
Nodes (17): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+9 more)

### Community 23 - "Profiles"
Cohesion: 0.17
Nodes (5): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }

### Community 24 - "github.test.js"
Cohesion: 0.10
Nodes (21): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+13 more)

### Community 25 - "agents.test.js"
Cohesion: 0.07
Nodes (28): composeAgents(), agentClient(), agents, answer(), assert, cards, { Client }, compose() (+20 more)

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
Cohesion: 0.14
Nodes (12): assert, { EventEmitter }, fs, makeHarness(), makeWorld(), nodePath, os, { PassThrough } (+4 more)

### Community 31 - "share.test.js"
Cohesion: 0.08
Nodes (27): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+19 more)

### Community 32 - "destination.js"
Cohesion: 0.07
Nodes (43): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note() (+35 more)

### Community 33 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "openai-compat.js"
Cohesion: 0.14
Nodes (16): checkDestination(), turn(), createClient(), highlightSnapshot(), OpenAI, OVERRIDES, highlight(), Deviations (+8 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.09
Nodes (17): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), createGithubRead(), newest() (+9 more)

### Community 37 - "afterJoin"
Cohesion: 0.13
Nodes (15): afterJoin(), Turning the camera on, A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27) (+7 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.07
Nodes (16): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+8 more)

### Community 39 - "web/notes.js"
Cohesion: 0.11
Nodes (15): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+7 more)

### Community 40 - "createRecord"
Cohesion: 0.29
Nodes (10): Steps, Tests, createRecord(), files(), lastEntries(), prune(), readDay(), unfinished() (+2 more)

### Community 41 - "rfb.js"
Cohesion: 0.05
Nodes (11): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+3 more)

### Community 42 - "verify.test.js"
Cohesion: 0.08
Nodes (18): assert, CHECKS, FakeWorker, fixtureDir(), fs, guardRun(), http, INPUT (+10 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)"
Cohesion: 0.07
Nodes (26): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+18 more)

### Community 45 - "Plan: Say "stopped" once a stop that was only accepted is confirmed"
Cohesion: 0.12
Nodes (16): Deviations, Done when, Evidence, Plan: Say "stopped" once a stop that was only accepted is confirmed, Post-merge, Review triage, Rollback, Steps (+8 more)

### Community 46 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.09
Nodes (19): Affected users and systems, Constraints, Intent: Propose a backlog card from an approved standup action item, Open questions, Problem, Proposed outcome, Approval (2026-11-27), Choices made in this plan (for approval with it) (+11 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "Steps"
Cohesion: 0.10
Nodes (26): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), C5. Tools and wrapper (`web/agent-tools.js`), Contracts (fixed; steps refer to them), Deviations (+18 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.16
Nodes (25): build(), code(), codes(), { createHash }, factoryObservations(), fail(), FIXED, fs (+17 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.09
Nodes (19): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate }, TERMINAL, Steps (+11 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "checkFacts"
Cohesion: 0.05
Nodes (43): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+35 more)

### Community 54 - "ref_node_crypto"
Cohesion: 0.08
Nodes (23): createConfluenceWriter(), { createHash }, { Readable }, assert, setup(), test, assert, cp (+15 more)

### Community 55 - "createInvestigationManager"
Cohesion: 0.16
Nodes (38): createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall(), expire(), findRun() (+30 more)

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "shares.test.js"
Cohesion: 0.15
Nodes (17): crypto, { hashPayload }, approve(), assert, binding, callOf(), cardCall(), { loadRoles } (+9 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "Design"
Cohesion: 0.13
Nodes (15): stopShare(), Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view (+7 more)

### Community 62 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.13
Nodes (13): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "boundedJson"
Cohesion: 0.24
Nodes (16): perform(), get(), run(), createJiraWriter(), apply(), execute(), issueMatches(), get() (+8 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "loadRoles"
Cohesion: 0.14
Nodes (14): loadRoles(), has(), rolesOf(), assert, test, Decisions carried over from the approved spec, Decisions for this plan, Deviations (+6 more)

### Community 69 - "el"
Cohesion: 0.26
Nodes (15): confluencePageLink(), el(), formatProvider(), handleCall(), handleNotes(), loadNotes(), notesStoreOf(), postNote() (+7 more)

### Community 70 - "jira-write.test.js"
Cohesion: 0.13
Nodes (15): project(), adf, assert, binding, context, create, credentials, fetch() (+7 more)

### Community 71 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "createCallManager"
Cohesion: 0.12
Nodes (47): Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+39 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "reviewCard"
Cohesion: 0.17
Nodes (14): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+6 more)

### Community 75 - "createPublications"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 76 - "profiles.test.js"
Cohesion: 0.17
Nodes (11): admin, assert, fakeK8s(), fixture(), fs, { hkdfSync }, MASTER, os (+3 more)

### Community 77 - "ref_node_fs"
Cohesion: 0.05
Nodes (42): assert, fs, http, os, path, test, fs, path (+34 more)

### Community 78 - "Plan: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.29
Nodes (6): Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Tests

### Community 79 - "createShareManager"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "vm-call.js"
Cohesion: 0.07
Nodes (27): Deviations, Done when, Evidence, Open questions, Plan: show why a desktop call was refused when the bot transcribes the call itself, Post-merge, Review triage, Rollback (+19 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.js"
Cohesion: 0.09
Nodes (29): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+21 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "ref_node_assert"
Cohesion: 0.06
Nodes (27): assert, test, assert, fs, path, root, test, assert (+19 more)

### Community 86 - "web/call.js"
Cohesion: 0.07
Nodes (27): source, commit, path, repo, CLAUDE, toWhisperLanguage(), WHISPER_LANGUAGES, assert (+19 more)

### Community 87 - "core/package.json"
Cohesion: 0.13
Nodes (16): bin, rfactory, dependencies, openai@7.57.0, devDependencies, graphql@16.15.0, engines, node (+8 more)

### Community 88 - "Plan: Refuse a spoken request that carries a wrapped credential"
Cohesion: 0.15
Nodes (16): previewableText(), containsPreviewCredential(), containsSpokenCredential(), containsNormalisedSecret(), Design, Deviations, Done when, Evidence (+8 more)

### Community 89 - "bot run()"
Cohesion: 0.12
Nodes (37): pageLeft(), run(), abandon(), clearCaptionsNotice(), discardOpen(), failureReport(), findCaptionDismiss(), idleAvatar() (+29 more)

### Community 90 - "Design"
Cohesion: 0.08
Nodes (24): idle(), setCameraRenderer(), speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Steps (+16 more)

### Community 91 - "RFB"
Cohesion: 0.08
Nodes (3): RFB, clientToElement(), Warn()

### Community 92 - "rfactory-client.js"
Cohesion: 0.13
Nodes (14): action, events, fields(), investigation, item, meeting, readEvent(), refusalReasons (+6 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.19
Nodes (24): Design, createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting(), discard(), download() (+16 more)

### Community 95 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "mapCard"
Cohesion: 0.09
Nodes (33): toSpeech(), mapCard(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build() (+25 more)

### Community 99 - "Design"
Cohesion: 0.17
Nodes (11): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions, Risks, Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup (+3 more)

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
Cohesion: 0.27
Nodes (23): createActionManager(), approve(), refuseElevation(), checkElevation(), elevationLost(), emit(), enqueue(), expire() (+15 more)

### Community 105 - "cfactory.test.js"
Cohesion: 0.12
Nodes (8): assert, callTool(), invReplies(), invWith(), listTools(), reply(), test, Out of scope

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "Steps"
Cohesion: 0.38
Nodes (11): Steps, Steps, Steps, 4. Web server and page (`web/server.js`, `web/public/app.js`), loadReview(), openPage(), renderItem(), run() (+3 more)

### Community 109 - "hearing.js"
Cohesion: 0.07
Nodes (28): CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY, FCT_KEY, NOTE (+20 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.15
Nodes (12): 1. The service: `rfactory-stt`, 2. In the bot (`bot/run.js`, both deployments): cut speech, send segments, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21) (+4 more)

### Community 112 - "Plan: Phase 3, act on the Factories from the call"
Cohesion: 0.20
Nodes (11): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests, Waves, 3. Call and server wiring (`web/call.js`, `web/server.js`) (+3 more)

### Community 113 - "server.js"
Cohesion: 0.12
Nodes (20): @rfactory/core, composeWrites(), DESKTOP_STATIC, fs, HEADERS, http, jiraFollowups(), resolve() (+12 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.07
Nodes (24): acceptStop(), approve(), assert, binding, create, deferred(), descriptionFixture(), editFixture() (+16 more)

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

### Community 120 - "protocol.test.js"
Cohesion: 0.09
Nodes (14): createDecoder(), assert, fs, net, os, path, { test }, createShareDesktop() (+6 more)

### Community 121 - "refuseKeyEnv"
Cohesion: 0.14
Nodes (13): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+5 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "browser.js"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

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
Cohesion: 0.16
Nodes (14): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+6 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "cardMeeting"
Cohesion: 0.16
Nodes (20): hashLink(), bindingFor(), cardMeeting(), endCall(), fakeClock(), finishSpeech(), flush(), lookupCall() (+12 more)

### Community 133 - "ref_node_http"
Cohesion: 0.06
Nodes (25): fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http, { ListToolsRequestSchema, CallToolRequestSchema } (+17 more)

### Community 134 - "ref_node_net"
Cohesion: 0.14
Nodes (20): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+12 more)

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.11
Nodes (19): agreedActions(), agreedNotes(), approveFor(), assert, confluenceHarness(), h, { createHash }, ended() (+11 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.13
Nodes (23): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+15 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (20): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+12 more)

### Community 139 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 140 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "ref_node_child_process"
Cohesion: 0.21
Nodes (12): binding(), cidrFamily(), command(), apply(), { execFile }, execFileAsync, fs, https (+4 more)

### Community 153 - "H264Decoder"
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

### Community 159 - "createApp"
Cohesion: 0.11
Nodes (18): peer(), assert, clientSession, fbUpdate, { loadRoles }, net, start(), test (+10 more)

### Community 160 - "Plan: `rfactory meetings`, list a project's recent calls from the CLI"
Cohesion: 0.17
Nodes (11): Deviations, Done when, Evidence, Open questions, Plan: `rfactory meetings`, list a project's recent calls from the CLI, Post-merge, Proposed outcome, Review triage (+3 more)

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

### Community 167 - "github-web.test.js"
Cohesion: 0.15
Nodes (9): assert, dir, fs, os, path, raw, scope, { StdioClientTransport } (+1 more)

### Community 168 - "linear.js"
Cohesion: 0.36
Nodes (8): linearBinding(), createLinearSource(), readPages(), snapshot(), issueItem(), queries, states, text()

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
Cohesion: 0.05
Nodes (36): Affected users and systems, Constraints, Intent: Read-only standalone Linear standup, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+28 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.07
Nodes (25): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+17 more)

### Community 182 - "render"
Cohesion: 0.24
Nodes (12): ago(), clear(), clock(), day(), fill(), loadMeetings(), loadReviewCard(), render() (+4 more)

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
Cohesion: 0.12
Nodes (15): 1. Keys and the scope file (decisions 1, 8), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment (+7 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "callevents.js"
Cohesion: 0.19
Nodes (17): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect(), handshake() (+9 more)

### Community 189 - "Spec: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.09
Nodes (20): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+12 more)

### Community 190 - "brain.test.js"
Cohesion: 0.22
Nodes (7): assert, http, item, json(), picked(), setup(), test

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

### Community 196 - "readme.test.js"
Cohesion: 0.20
Nodes (7): assert, fs, os, path, readme, root, test

### Community 197 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 198 - "projectId"
Cohesion: 0.44
Nodes (10): oidc(), readSession(), createClient(), checkExpiry(), heard(), listProjects(), projectId(), request() (+2 more)

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "gitlab.test.js"
Cohesion: 0.18
Nodes (13): validNumber(), createGitlabSource(), snapshot(), collect(), readDetails(), get(), list(), LIST_QUERY (+5 more)

### Community 207 - "Plan: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.15
Nodes (13): Design, Deviations, Done when, Evidence, Plan: Keep the owner and the source on a backlog card made from an approved action item, Post-merge, Review triage, Rollback (+5 more)

### Community 208 - "Steps"
Cohesion: 0.40
Nodes (10): Steps, decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions() (+2 more)

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.20
Nodes (9): Decisions carried over from the approved spec, Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Steps, Tests (+1 more)

### Community 212 - "shell-browser.test.js"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains)"
Cohesion: 0.22
Nodes (9): tools(), ask(), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), Rollback, Steps (+1 more)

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

### Community 222 - "createGrantManager"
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

### Community 230 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 231 - "Plan: Require elevation for card edits that can start a build"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 232 - "ZRLEDecoder"
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 233 - "des.js"
Cohesion: 0.10
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 234 - "Steps"
Cohesion: 0.05
Nodes (38): inScope(), ctx(), Approved decisions (copied from the spec, so this plan stands alone), Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Steps, Tests (+30 more)

### Community 235 - "How the bot hears"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 236 - "Plan: Prove the daily prune end to end for Confluence recovery rows"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: Prove the daily prune end to end for Confluence recovery rows, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 237 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Tests

### Community 238 - "client.test.js"
Cohesion: 0.06
Nodes (25): assert, { execFileSync }, fs, https, os, { PassThrough, Duplex }, path, { test } (+17 more)

### Community 239 - "gateway.test.js"
Cohesion: 0.17
Nodes (6): assert, base, fs, os, path, test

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
Cohesion: 0.06
Nodes (34): releaseAttempt(), join(), addInitScript(), Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today (+26 more)

### Community 248 - "allowlist.js"
Cohesion: 0.07
Nodes (42): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+34 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.17
Nodes (24): checkClaudeModel(), checkGeminiDestination(), checkOpenAiDestination(), destinationHash(), DESTINATIONS, fs, LISTEN, loadJiraWriteBindings() (+16 more)

### Community 253 - "Plan: Measure and test one desktop boot saving"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Measure and test one desktop boot saving, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 254 - "investigations.js"
Cohesion: 0.22
Nodes (8): count(), COUNT_CLAIM, { hashPayload, revalidate, investigationApprovalText, investigationTermsText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID }, readTests(), TERMINAL, TEST_WORD

### Community 255 - "createGuard"
Cohesion: 0.42
Nodes (10): createGuard(), counters(), heartbeat(), reconcile(), reconcileOnce(), server(), status(), stillBound() (+2 more)

### Community 257 - "net.js"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "rfactory-meetings.test.js"
Cohesion: 0.13
Nodes (16): assert, BIN, { execFile }, execute, fs, http, { join }, listen() (+8 more)

### Community 261 - "items.test.js"
Cohesion: 0.12
Nodes (14): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), createGithubSource(), read() (+6 more)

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

### Community 268 - "Plan: desktops as KubeVirt VMs in the k3d cluster (#3, revision)"
Cohesion: 0.22
Nodes (7): findVeth(), control(), Decisions carried over from the approved spec revision, Deviations from the spec revision (Codex re-check and plan review, for approval with this plan), Plan: desktops as KubeVirt VMs in the k3d cluster (#3, revision), Rollback, Tests

### Community 269 - "guard.test.js"
Cohesion: 0.12
Nodes (13): createApi(), assert, cniResult(), entry, { execFileSync }, fake(), fs, https (+5 more)

### Community 270 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.22
Nodes (9): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+1 more)

### Community 272 - "Plan: Stop one stage run by asking the bot"
Cohesion: 0.22
Nodes (8): Design, Done when, Evidence, Plan: Stop one stage run by asking the bot, Post-merge, Review triage, Rollback, Tests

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

### Community 277 - "pod.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, os, path, realPod, { spawnSync }, test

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
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.11
Nodes (17): cap(), collect(), walk(), Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Deviations, Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these) (+9 more)

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "makeRedactor"
Cohesion: 0.24
Nodes (16): legacyPemSpans(), makeRedactor(), linearSpans(), logSafeWindow(), maskSpans(), redact(), redactString(), mergeSpans() (+8 more)

### Community 287 - "README.md"
Cohesion: 0.25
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

### Community 298 - "Steps"
Cohesion: 0.09
Nodes (23): mapGitlab(), mapItem(), gitlab(), Approved decisions (carried over from intent and spec), Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2) (+15 more)

### Community 299 - "Plan: sticky non-PEM masks for the share log window"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: sticky non-PEM masks for the share log window, Post-merge, Review triage, Rollback (+1 more)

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

### Community 312 - "profile.test.js"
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

### Community 316 - "lifecycle.js"
Cohesion: 0.13
Nodes (9): assert, { EventEmitter }, pod, setup(), Socket, test, crypto, net (+1 more)

### Community 317 - "portraits"
Cohesion: 0.25
Nodes (8): anchors, file, sha256, file, sha256, portraits, f01, f09

### Community 318 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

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

### Community 323 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, D1. Switch, D2. Hearing, D3. Call routing, D5. Manager: bind, approve, report, D7. Page, Design, Risks (+2 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 326 - "avatars.test.js"
Cohesion: 0.20
Nodes (8): assert, crypto, dir, fs, ids, manifest, path, test

### Community 327 - "scope.test.js"
Cohesion: 0.07
Nodes (28): projectProviders(), functionCall(), response(), assert, fixture(), fs, jiraWriteFixture(), os (+20 more)

### Community 328 - "Intent: Reduce the wait for the desktop bot to enter Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Reduce the wait for the desktop bot to enter Meet, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Plan: Let an MCP agent propose an investigation"
Cohesion: 0.12
Nodes (16): isLive(), Affected users and systems, Deviations, Done when, Evidence, Open questions, Plan: Let an MCP agent propose an investigation, Post-merge (+8 more)

### Community 331 - "Intent: run the desktop runner and guest from main"
Cohesion: 0.29
Nodes (6): Affected, Constraints, Intent: run the desktop runner and guest from main, Open questions, Outcome, Problem

### Community 332 - "effects.js"
Cohesion: 0.12
Nodes (19): deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE, STAGE, stageFor(), stateOf() (+11 more)

### Community 333 - "Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.33
Nodes (5): Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Rollback

### Community 334 - "cfactory.js"
Cohesion: 0.08
Nodes (36): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, { Client }, createCfactorySource(), call() (+28 more)

### Community 335 - "client.js"
Cohesion: 0.25
Nodes (4): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS

### Community 336 - "RSACipher"
Cohesion: 0.19
Nodes (4): decode(), encode(), RSACipher, _checkWebCodecsH264DecodeSupport()

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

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

### Community 345 - "grants.js"
Cohesion: 0.14
Nodes (12): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification, allows(), crypto, SCOPES (+4 more)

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
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read-only standalone Linear standup, Post-merge, Review triage, Rollback, Tests

### Community 356 - "redact.test.js"
Cohesion: 0.25
Nodes (7): agreesWithWindow(), assert, evicted(), evictedInBatches(), longLabel, test, { toModel, logSafe }

### Community 357 - "Intent: redact credentials that wrap across log lines"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem, Proposed outcome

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

### Community 364 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 366 - "Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer, Open questions, Problem, Proposed outcome

### Community 367 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 1a, a text standup in the web UI, Rollback, Tests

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

### Community 375 - "Intent: Say "stopped" once a stop that was only accepted is confirmed"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Say "stopped" once a stop that was only accepted is confirmed, Open questions, Problem, Proposed outcome

### Community 376 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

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

### Community 388 - "Design"
Cohesion: 0.29
Nodes (7): 1. Call session identity and lifecycle (`web/call.js`), 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 3. Pairing code and bot display (`bot/run.js`, `bot/avatar/renderer.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Deferred to later slices, Design

### Community 389 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, CLI, Design, Documentation, Page, Risks, Spec: The standalone standup page uses the chosen brain, Switch (+2 more)

### Community 390 - "Plan: redact credentials that wrap across log lines"
Cohesion: 0.33
Nodes (5): Decisions carried over (approved intent and spec), Deviations, Plan: redact credentials that wrap across log lines, Rollback, Tests

### Community 391 - "Spec: Require elevation for card edits that can start a build"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification

### Community 392 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 393 - "Spec: Read-only standalone Linear standup"
Cohesion: 0.40
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read-only standalone Linear standup, Verification

### Community 394 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f10

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 397 - "@modelcontextprotocol/sdk"
Cohesion: 0.29
Nodes (6): @modelcontextprotocol/sdk@1.32.2, { ListToolsRequestSchema, CallToolRequestSchema }, run(), { Server }, { StdioServerTransport }, @modelcontextprotocol/sdk

### Community 398 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 399 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 400 - "Intent: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: show why a desktop call was refused when the bot transcribes the call itself, Open questions, Problem, Proposed outcome

### Community 401 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 402 - "Intent: Stop one stage run by asking the bot"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Stop one stage run by asking the bot, Open questions, Problem, Proposed outcome

### Community 403 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 404 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 405 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 414 - "Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner"
Cohesion: 0.08
Nodes (25): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+17 more)

### Community 415 - "investigations.test.js"
Cohesion: 0.10
Nodes (20): Steps, agentFixture(), approve(), assert, binding, fs, { loadRoles }, { makeRedactor } (+12 more)

### Community 416 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+19 more)

### Community 417 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 418 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f08

### Community 419 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f11

### Community 420 - "Intent: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Keep the owner and the source on a backlog card made from an approved action item, Open questions, Problem, Proposed outcome

### Community 421 - "validLink"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 422 - "standup"
Cohesion: 0.08
Nodes (28): Affected users and systems, Constraints, Intent: The standalone standup page uses the chosen brain, Open questions, Problem, Proposed outcome, Deviations, Open questions (+20 more)

### Community 423 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f12

### Community 424 - "Spec: Let an MCP agent propose an investigation"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Let an MCP agent propose an investigation, Verification

### Community 425 - "deflator.js"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

### Community 426 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 427 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f15

### Community 428 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f16

### Community 432 - "Spec: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Keep the owner and the source on a backlog card made from an approved action item, Verification

## Knowledge Gaps
- **35 isolated node(s):** `BEATS`, `PODUID`, `RUNNER_URL`, `VERIFY_CA`, `VERIFY_CERT` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3502 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `BEATS`, `PODUID`, `RUNNER_URL` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `rfactory-meetings.test.js`, `rfactory-standup.js`, `ref_node_http`, `Plan: redact credentials that wrap across log lines`, `cardMeeting`, `cfactory-write.js`, `redact.js`, `gemini.test.js`, `core/test/notes.test.js`, `cfactory-write.test.js`, `destination.js`, `lookups.test.js`, `rfactory.test.js`, `Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)`, `createGateway`, `e2e-inventory.js`, `spike hello-call.test.js`, `Steps`, `brain.test.js`, `e2e-remove.js`, `scope.test.js`, `cfactory.js`, `Plan: Refuse a spoken request that carries a wrapped credential`, `bot run()`, `mapCard`, `redact.test.js`, `cfactory.test.js`, `Steps`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `Steps`, `gateway.test.js`, `Plan: Phase 1a, a text standup in the web UI`, `allowlist.js`, `loadScope`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `logSafeWindow()` connect `makeRedactor` to `Plan: Read-only standalone Linear standup`, `redact.test.js`, `Intent: redact credentials that wrap across log lines`, `Plan: redact credentials that wrap across log lines`, `Design`, `Steps`, `Plan: sticky non-PEM masks for the share log window`, `Design`, `redact.js`, `Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer`, `hashOf`, `Steps`, `Design`, `bot run()`, `investigations.test.js`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `runner.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10098522167487685 - nodes in this community are weakly interconnected._