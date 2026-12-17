# Graph Report - 59-confluence-notes  (2026-12-17)

## Corpus Check
- 512 files · ~842,787 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 10, .nix 6, .lock 1)

## Summary
- 6174 nodes · 10725 edges · 387 communities (355 shown, 32 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 1377 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0ea31d37`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- rfb.js
- test/call.test.js
- join
- cli.test.js
- ref_node_path
- createLifecycle
- createGrantManager
- cfactory-write.test.js
- proxy.test.js
- desktop.js
- podSelector
- kyverno-scope.test.js
- runner runner.test.js
- agent-tools.js
- e2e-inventory.test.js
- makeRedactor
- runner.js
- avatar-renderer.test.js
- server.test.js
- destination.js
- avatar-state.test.js
- Profiles
- web/test/notes.test.js
- agents.test.js
- core/test/notes.test.js
- containers
- rules
- notes-publication.js
- e2e-remove.test.js
- share.test.js
- claude-cli.test.js
- protocol.test.js
- containers
- cfactory.js
- lookups.test.js
- Design
- stt-bridge.test.js
- deflate.js
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- gitlab.js
- verify.test.js
- rfactory.test.js
- lookup-endpoint.test.js
- Steps
- inflate.js
- verify net.sh
- verify profiles.sh
- ref_node_http
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- Plan: project-aware calls, slice A (project-aware reads)
- createInvestigationManager
- proxy.js
- protocol.js
- render
- schedule.test.js
- logging.js
- running
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- web/package.json
- agent-endpoint.js
- reaper reaper.test.js
- blocked
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- takeInventory
- test cfactory.test.js
- agent/call.js
- state
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- bot bot/package.json
- review.js
- trees.js
- github-web.test.js
- live-view.test.js
- checkFacts
- Display
- k8s-policy.js
- Design
- spike spike/package.json
- startup-timing.js
- test run.test.js
- makeRedactor
- web/call.js
- core/package.json
- rfactory.js
- bot run()
- Design
- boundedJson
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- jira-write.test.js
- Spec: an approved, read-only Claude investigation from the call
- checkClaudeHome
- Steps
- core/test/actions.test.js
- Websock
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- Design
- verify lifecycle.sh
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- server.js
- cfactory-write.test.js
- k3d gate.sh
- Spec: the bot hears the call itself (its own speech-to-text)
- meeting-browser.test.js
- des.js
- ref_node_os
- steps
- test/board.test.js
- boundary.test.js
- providers
- Intent: call the bot "Factory"
- RSAAESAuthenticationState
- Steps
- Plan: Watch the recorded test stage of one card
- verify e2e.sh
- H264Decoder
- k11.sh
- k3d mk-tls.sh
- Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)
- verify liveview.sh
- spec
- client.test.js
- spec
- GestureHandler
- profiles.test.js
- protocol.test.js
- web/test/notes.test.js
- rfactory-auth.js
- jira.test.js
- crypto.js
- u8ArrayToBigInt
- Cursor
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- startup-timing.test.js
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- points
- ref_node_crypto
- Spec: call the bot "Factory"
- check-egress.test.sh
- ref_node_stream
- Plan: run RFactory in the factory cluster
- md5.js
- TightDecoder
- readiness.sh
- logging.js
- agent-tools.test.js
- desktop-routes.test.js
- portraits
- with
- k8s-lifecycle.test.js
- Plan: A face for the bot that talks when it speaks
- teams-tap-spike.js
- Standalone mode S1: end-to-end results (#2 step 10)
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Steps
- Intent: run a Claude terminal from the call, and show it
- unavailable
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- desktop.test.js
- Spec: Phase 0, the Linux call test
- Intent: A face for the bot that talks when it speaks
- guard.js
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- ZRLEDecoder
- Intent: Meeting agent Phase 3, act on the Factories from the call
- Intent: Show the Factories in the call
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Voice shortcut "Factory, what's next?" (#111)
- bootstrap-secrets.test.sh
- Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- Intent: Meeting agent web app for the Factories
- Plan: a read-only standup from one Jira project, on the page (first slice of #59)
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- Design
- index.js
- source-guard.test.js
- createCfactorySource
- LegacyCrypto
- theme.js
- RSACipher
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- Intent: standup notes: record what is agreed, turn it into cards, publish the notes
- notes-publication.js
- captions
- deploy.yml
- createGuard
- Plan: Agent workspace, a disposable desktop per call (#3)
- move
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- Design
- spec
- hard
- ports
- local-git.test.js
- rbac.yaml
- Role rfactory-runner
- Design
- createConfluencePublications
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- Avatar portraits
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- Steps
- Design
- profile.test.js
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- createRecord
- run.js
- util.js
- How the bot hears
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- Node
- refuseKeyEnv
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- Spec: one live test call with 5-10 team members talking to Factory
- createDecoder
- Design
- containers
- loadRoles
- items.test.js
- Steps
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- RFB
- Plan: one live test call with 5-10 team members talking to Factory
- `e2e-*` cleanup operator runbook
- containers
- Plan: Voice shortcut "Factory, what's next?" (#111)
- guard.test.js
- k14 results: agent workspace desktops on k3d with KubeVirt
- setup
- capture
- Plan: Publish approved standup notes to Confluence
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- grants.js
- Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- scoped
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: A face for the bot that talks when it speaks
- Phase 0 results: can a guest bot join Google Meet, speak and read captions?
- events.js
- README.md
- handleCall
- Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it
- RFactory user guide
- Plan: Clear the RFactory web release gate for the Meet captions fixes
- validLink
- Intent: remove the p620 RFactory pod leftovers (after the fallback week)
- Intent: Measure and reduce desktop startup time for calls
- Spec: Give every Factory meeting a project workspace
- Intent: Publish approved standup notes through a pull request
- Spec: Recover complete commands and dismiss the captions dialog in Meet
- render
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- Desktop startup timing baseline
- RFactory operator guide
- loadShares
- Plan: project-aware calls, slice B (writes for every project)
- Plan: Add project-bound Jira reads to calls
- Spec: User and operator guides for RFactory
- Spec: Read Jira issues in a project call
- Spec amendment: Report protected cards in the e2e inventory
- Plan: Read the current call's elevation grant over MCP
- Plan: Publish the user and operator guides
- Plan: Keep protected cards visible in the held inventory
- Intent: Recover complete commands and dismiss the captions dialog in Meet
- inflator.js
- Spec: Read the current call's elevation grant over MCP
- Design
- scope.test.js
- openai-responses.test.js
- Deviations from the spec revision (Codex re-check and plan review, for approval with this plan)
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- web
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- loadActions
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- ref_node_assert
- Intent: removal script and operator runbook for `e2e-*` cleanup
- Intent: see why Meet refuses the call bot, and recover from it
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- createApp
- a
- effects.js
- desktop-ui.test.js
- Spec: Publish approved standup notes to Confluence
- bindingFor
- boundedJson
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Design
- Deployment rfactory-proxy
- el
- Intent: Turn standup follow-ups into approved Jira changes
- join
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- grants.test.js
- storageclass.yaml
- meeting-browser.test.js
- actions.js
- stt
- Spec: Approved Jira follow-ups from call notes
- Intent: Enforce an egress limit for the RFactory pod
- Spec: Release the speech queue when a lookup cue is cancelled
- Intent: Show Factory's readiness on the project call page
- Plan: enforce an egress limit for the RFactory pod
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- deflator.js
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- Intent: Review and control the Factories from the standup and the bot
- signin.sh
- Intent: see why Meet refuses the call bot, and recover from it
- Plan: Phase 1a, a text standup in the web UI
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- crypto.js
- securityContext
- env
- permissions
- Plan: `rfactory` CLI, slice A: sign in, read, join and leave
- Spec: Show Factory's readiness on the project call page
- Spec: One test-stage watch per project call
- speech.test.js
- ports
- spec
- securityContext
- web
- Plan: Review and standup from the board (#28, slice 1)
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 59 edges
3. `loadScope()` - 52 edges
4. `createCallManager()` - 51 edges
5. `createLifecycle()` - 46 edges
6. `createApp()` - 46 edges
7. `checkFacts()` - 38 edges
8. `createInvestigationManager()` - 38 edges
9. `run()` - 36 edges
10. `createActionManager()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `1. The readiness-check tool (slice 1, code)` --references--> `captions()`  [INFERRED]
  spec/2026-11-27-57-multi-participant-test.md → bot/run.js
- `Steps` --references--> `event()`  [INFERRED]
  plan/2026-11-21-16-own-speech-to-text.md → bot/test/stt-bridge.test.js
- `Proposed outcome` --references--> `compareAfter()`  [INFERRED]
  intent/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- `Post-merge` --references--> `compareAfter()`  [INFERRED]
  plan/2026-12-12-60-removal-runbook.md → core/bin/e2e-inventory.js
- ``core/tools/e2e-remove.js`` --references--> `takeInventory()`  [INFERRED]
  docs/e2e-removal-runbook.md → core/bin/e2e-inventory.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (387 total, 32 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (14): renderFooter(), actionShim(), ALPHA, assert, base, BETA, Node, notesShim() (+6 more)

### Community 2 - "rfb.js"
Cohesion: 0.05
Nodes (11): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, ZlibDecoder, Deflator, encodings, clientCutText() (+3 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.07
Nodes (13): assert, CLAUDE_CHOICE, deferred(), { EventEmitter }, fs, lookupCall(), lookupCueCall(), OPENAI_CHOICE (+5 more)

### Community 4 - "join"
Cohesion: 0.15
Nodes (14): Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Problem, Proposed outcome, Alternatives rejected (+6 more)

### Community 5 - "cli.test.js"
Cohesion: 0.10
Nodes (13): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+5 more)

### Community 6 - "ref_node_path"
Cohesion: 0.07
Nodes (38): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+30 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (35): createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach(), cancel() (+27 more)

### Community 8 - "createGrantManager"
Cohesion: 0.30
Nodes (16): binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant(), finishGrant() (+8 more)

### Community 9 - "cfactory-write.test.js"
Cohesion: 0.07
Nodes (33): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+25 more)

### Community 10 - "proxy.test.js"
Cohesion: 0.24
Nodes (13): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+5 more)

### Community 11 - "desktop.js"
Cohesion: 0.30
Nodes (11): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+3 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "kyverno-scope.test.js"
Cohesion: 0.16
Nodes (14): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+6 more)

### Community 14 - "runner runner.test.js"
Cohesion: 0.08
Nodes (21): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+13 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.14
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.13
Nodes (19): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+11 more)

### Community 17 - "makeRedactor"
Cohesion: 0.14
Nodes (20): base64(), GITLAB_MODEL, JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans() (+12 more)

### Community 18 - "runner.js"
Cohesion: 0.08
Nodes (28): clearInterval(), createK8s(), fs, assert, fs, http, os, path (+20 more)

### Community 19 - "avatar-renderer.test.js"
Cohesion: 0.09
Nodes (25): play(), Deviations (Codex review of the approved plan, 2026-11-17), Deviations from the spec (for approval with this plan), Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 1b, a voice standup in Google Meet, Rollback, Steps (+17 more)

### Community 20 - "server.test.js"
Cohesion: 0.05
Nodes (27): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, http, items (+19 more)

### Community 21 - "destination.js"
Cohesion: 0.13
Nodes (17): checkClaudeModel(), { createHash }, destinationHash(), fs, path, resolveDestination(), createBrain(), turn() (+9 more)

### Community 22 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+4 more)

### Community 23 - "Profiles"
Cohesion: 0.09
Nodes (16): fs, LABEL, name(), Profiles, { randomUUID, hkdfSync }, admin, assert, fakeK8s() (+8 more)

### Community 24 - "web/test/notes.test.js"
Cohesion: 0.07
Nodes (30): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+22 more)

### Community 25 - "agents.test.js"
Cohesion: 0.08
Nodes (24): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+16 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.12
Nodes (20): hashPayload(), checkNote(), closeEvidence(), headline(), KINDS, notesHash(), sentence(), toMarkdown() (+12 more)

### Community 27 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 28 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 29 - "notes-publication.js"
Cohesion: 0.24
Nodes (12): hashLink(), cardMeeting(), endCall(), fakeClock(), finishSpeech(), flush(), pairingCall(), request() (+4 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.13
Nodes (13): assert, { EventEmitter }, fixture(), fs, makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "share.test.js"
Cohesion: 0.09
Nodes (26): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+18 more)

### Community 32 - "claude-cli.test.js"
Cohesion: 0.14
Nodes (22): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+14 more)

### Community 33 - "protocol.test.js"
Cohesion: 0.17
Nodes (6): assert, fs, net, os, path, { test }

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "cfactory.js"
Cohesion: 0.13
Nodes (16): { Client }, createCfactorySource(), connect(), withClient(), within(), STATE, { StreamableHTTPClientTransport }, assert (+8 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.09
Nodes (15): FACTORY, GITHUB, JIRA, specs, validate(), createGithubRead(), newest(), request() (+7 more)

### Community 37 - "Design"
Cohesion: 0.17
Nodes (11): B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design, E. Docs, Order with PR #69 (+3 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.09
Nodes (8): assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, test, vm

### Community 39 - "deflate.js"
Cohesion: 0.08
Nodes (40): arraySet(), deflate(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), deflateEnd() (+32 more)

### Community 40 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (14): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Decisions carried over (intent and spec, approved 2026-11-27), Deviations (+6 more)

### Community 41 - "gitlab.js"
Cohesion: 0.18
Nodes (13): validNumber(), createGitlabSource(), snapshot(), collect(), readDetails(), get(), list(), LIST_QUERY (+5 more)

### Community 42 - "verify.test.js"
Cohesion: 0.07
Nodes (20): assert, CHECKS, FakeWorker, fixtureDir(), fs, guardRun(), http, INPUT (+12 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.11
Nodes (19): app(), assert, BIN, cli(), run(), start(), { execFile, spawn }, fs (+11 more)

### Community 44 - "lookup-endpoint.test.js"
Cohesion: 0.09
Nodes (13): DESKTOP, createLookupEndpoint(), http, { ListToolsRequestSchema, CallToolRequestSchema }, { randomBytes, timingSafeEqual }, { Server }, { StreamableHTTPServerTransport }, assert (+5 more)

### Community 46 - "inflate.js"
Cohesion: 0.08
Nodes (27): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit2() (+19 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "ref_node_http"
Cohesion: 0.15
Nodes (9): createConfluenceWriter(), { createHash }, { Readable }, assert, setup(), test, http, [portA, portB] (+1 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (30): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+22 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.13
Nodes (11): Steps, botName(), path, run(), assert, { EventEmitter }, fs, JoinError (+3 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.18
Nodes (10): Approved decisions (carried over from intent and spec), Deviations, Done when, Evidence, Plan: Standalone GitLab standup on the web page (slice S3 of #2), Post-merge, Review triage, Rollback (+2 more)

### Community 54 - "Plan: project-aware calls, slice A (project-aware reads)"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

### Community 55 - "createInvestigationManager"
Cohesion: 0.17
Nodes (36): createInvestigationManager(), announce(), approve(), clearLiveTimers(), closeLog(), endCall(), expire(), findRun() (+28 more)

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "render"
Cohesion: 0.13
Nodes (23): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions (+15 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "logging.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "running"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 62 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.15
Nodes (14): Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`) (+6 more)

### Community 63 - "web/package.json"
Cohesion: 0.15
Nodes (13): dependencies, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node, playwright-core, license (+5 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "reaper reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 66 - "blocked"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 67 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "takeInventory"
Cohesion: 0.17
Nodes (15): takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Done when, Evidence, Plan: `e2e-*` removal script (dry-run by default), offline tests, and operator runbook (+7 more)

### Community 69 - "test cfactory.test.js"
Cohesion: 0.12
Nodes (8): assert, callTool(), invReplies(), invWith(), listTools(), reply(), test, Out of scope

### Community 70 - "agent/call.js"
Cohesion: 0.11
Nodes (20): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+12 more)

### Community 71 - "state"
Cohesion: 0.15
Nodes (11): agents, assert, { Client }, fake, http, names, request(), rpc() (+3 more)

### Community 72 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.14
Nodes (41): projectProviders(), Steps, Steps, createCallManager(), addressed(), announceProvider(), answer(), armQuiet() (+33 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "review.js"
Cohesion: 0.18
Nodes (15): discussionNote(), issueUrl(), NOT_IN_CARD_DATA, reviewCard(), reviewProject(), stageRun(), STAGES, str() (+7 more)

### Community 75 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 76 - "github-web.test.js"
Cohesion: 0.12
Nodes (15): 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 6. Project ids on proposals and record lines, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment (+7 more)

### Community 77 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 78 - "checkFacts"
Cohesion: 0.06
Nodes (41): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+33 more)

### Community 79 - "Display"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "k8s-policy.js"
Cohesion: 0.22
Nodes (11): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+3 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "startup-timing.js"
Cohesion: 0.12
Nodes (21): ADMISSION, attemptNumber(), BROWSER, CACHE, CAPTURE_ERRORS, ENDINGS, fs, KUBE (+13 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "makeRedactor"
Cohesion: 0.13
Nodes (17): approve(), assert, binding, fs, { loadRoles }, { makeRedactor }, os, path (+9 more)

### Community 86 - "web/call.js"
Cohesion: 0.11
Nodes (19): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, BOT_CMD, { buildStandup, speakStandupHeadline, speakNextCards }, { checkFacts, checkFactsDetailed } (+11 more)

### Community 87 - "core/package.json"
Cohesion: 0.10
Nodes (19): bin, rfactory, dependencies, @modelcontextprotocol/sdk@1.32.2, openai@7.57.0, engines, node, license (+11 more)

### Community 88 - "rfactory.js"
Cohesion: 0.26
Nodes (10): argumentsFor(), hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE (+2 more)

### Community 89 - "bot run()"
Cohesion: 0.13
Nodes (30): run(), abandon(), afterJoin(), discardOpen(), findCaptionDismiss(), guestHelper(), idleAvatar(), newGate() (+22 more)

### Community 90 - "Design"
Cohesion: 0.15
Nodes (13): speechLevel(), Decisions carried over (approved intent and spec), AI disclosure, Cost, Design, Licence (owner decision 2: the whole repository is AGPL-3.0), Packaging, Portraits and notices (+5 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.15
Nodes (12): action, events, fields(), investigation, item, readEvent(), refusalReasons, scalar() (+4 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.20
Nodes (23): createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting(), canPropose(), discard(), download() (+15 more)

### Community 95 - "jira-write.test.js"
Cohesion: 0.13
Nodes (15): project(), adf, assert, binding, context, create, credentials, fetch() (+7 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "checkClaudeHome"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "Steps"
Cohesion: 0.17
Nodes (18): buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build(), freshness(), test (+10 more)

### Community 99 - "core/test/actions.test.js"
Cohesion: 0.12
Nodes (18): compareAfter(), 1. `core/src/sources/cfactory.js`: one tenant-wide read (coder), 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead), Steps, 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`) (+10 more)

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
Cohesion: 0.09
Nodes (46): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests, Waves, Decisions (+38 more)

### Community 105 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks, Spec: redact credentials that wrap across log lines (+2 more)

### Community 108 - "server.js"
Cohesion: 0.09
Nodes (36): C5. Tools and wrapper (`web/agent-tools.js`), Steps, @rfactory/core, { buildStandup, speakStandupHeadline }, createReads(), bind(), listProjects(), standupBody() (+28 more)

### Community 109 - "cfactory-write.test.js"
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

### Community 114 - "ref_node_os"
Cohesion: 0.09
Nodes (16): assert, binding, create, deferred(), deferredWriter(), editFixture(), elevationFixture(), { hashPayload } (+8 more)

### Community 115 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "test/board.test.js"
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

### Community 120 - "RSAAESAuthenticationState"
Cohesion: 0.13
Nodes (3): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin

### Community 121 - "Steps"
Cohesion: 0.07
Nodes (29): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+21 more)

### Community 122 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback, Steps (+1 more)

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

### Community 127 - "Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)"
Cohesion: 0.08
Nodes (20): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+12 more)

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "client.test.js"
Cohesion: 0.11
Nodes (12): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+4 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 133 - "profiles.test.js"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

### Community 134 - "protocol.test.js"
Cohesion: 0.21
Nodes (13): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+5 more)

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.13
Nodes (17): approveFor(), assert, confluenceHarness(), { createHash }, ended(), KEYS, { loadRoles }, { makeRedactor } (+9 more)

### Community 136 - "rfactory-auth.js"
Cohesion: 0.19
Nodes (17): { constants }, fs, { homedir }, { isAbsolute, join }, login(), endpoint(), logout(), oidc() (+9 more)

### Community 137 - "jira.test.js"
Cohesion: 0.13
Nodes (20): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+12 more)

### Community 139 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (15): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+7 more)

### Community 153 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 154 - "ref_node_crypto"
Cohesion: 0.07
Nodes (23): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification, { closeEvidence }, { deriveEffects, describe, cardWriteNeedsElevation }, ELEVATED_ACTIONS (+15 more)

### Community 155 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "ref_node_stream"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 158 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 159 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "logging.js"
Cohesion: 0.13
Nodes (5): HextileDecoder, Error(), DataChannel, rawChannelProps, ReadyStates

### Community 163 - "agent-tools.test.js"
Cohesion: 0.14
Nodes (12): createAgentTools(), agent, assert, clock, liveGrant(), { makeRedactor }, noBy(), result() (+4 more)

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.10
Nodes (25): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+17 more)

### Community 165 - "portraits"
Cohesion: 0.05
Nodes (72): eyes, maxDrop, mesh, anchors, file, sha256, anchors, file (+64 more)

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "k8s-lifecycle.test.js"
Cohesion: 0.10
Nodes (13): nonce(), assert, { EventEmitter }, pod, setup(), Socket, test, viewData() (+5 more)

### Community 168 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.13
Nodes (13): idle(), setCameraRenderer(), ctx(), Deviations after merge, Plan: A face for the bot that talks when it speaks, Rollback, Steps, Tests (+5 more)

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Standalone mode S1: end-to-end results (#2 step 10)"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "Steps"
Cohesion: 0.27
Nodes (14): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, call(), view(), comments() (+6 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "unavailable"
Cohesion: 0.14
Nodes (15): mapCard(), 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key, 2. Scope: one rule, used everywhere, 3. Failure and freshness, 4. `core/src/standup.js` (new, pure): `buildStandup(cards, freshness)`, 5. The spoken headline is built by the server: `speakStandupHeadline(standup)`, 6. Review (`core/src/review.js`, new, pure) (+7 more)

### Community 175 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "desktop.test.js"
Cohesion: 0.08
Nodes (28): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+20 more)

### Community 178 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Pieces, Risks (+2 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "guard.js"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.09
Nodes (19): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+11 more)

### Community 182 - "ZRLEDecoder"
Cohesion: 0.12
Nodes (16): Evidence, spawn(), after(), assert, { EventEmitter }, fs, os, { PassThrough } (+8 more)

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
Cohesion: 0.12
Nodes (14): Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome, Deviations, Done when (+6 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.46
Nodes (7): agent_fixture(), FAKE_LOG, fixture(), PATH, refused(), run(), bootstrap-secrets.test.sh script

### Community 188 - "Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.19
Nodes (17): filter(), GREETING, HEARING, LOG_CLASSES, main(), STATES, connect(), handshake() (+9 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Plan: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.06
Nodes (28): Affected users and systems, Constraints, Intent: Standalone web standup from one local Git clone, Open questions, Problem, Proposed outcome, Alternatives rejected, Brains (+20 more)

### Community 191 - "Intent: Agent workspace, a disposable desktop per call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Agent workspace, a disposable desktop per call, Open questions, Problem, Proposed outcome

### Community 192 - "Intent: Meeting agent Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Meeting agent Phase 1a, a text standup in the web UI, Open questions, Problem, Proposed outcome

### Community 193 - "Third-party notices"
Cohesion: 0.29
Nodes (6): Bot dependencies (npm), Core dependencies (npm, from core/package-lock.json), Portraits, Programs outside the repository, Third-party notices, Web page dependencies (vendored)

### Community 194 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, CFactory source (`core/src/sources/cfactory.js`), Claude Code CLI brain (`core/src/brains/claude-cli.js`), Data, Decisions on the intent's open questions (recommended), Design, Risks, Sign-in (+5 more)

### Community 195 - "index.js"
Cohesion: 0.09
Nodes (29): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+21 more)

### Community 196 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 197 - "createCfactorySource"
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

### Community 207 - "notes-publication.js"
Cohesion: 0.15
Nodes (10): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, { notesHash }, outcomes, RECORD_ERROR, STALE (+2 more)

### Community 208 - "captions"
Cohesion: 0.14
Nodes (14): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+6 more)

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "createGuard"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.17
Nodes (12): stopShare(), Decisions carried over from the approved spec, Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Steps (+4 more)

### Community 212 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

### Community 215 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 216 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 217 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 218 - "local-git.test.js"
Cohesion: 0.17
Nodes (7): assert, cp, fixture(), fs, os, path, test

### Community 219 - "rbac.yaml"
Cohesion: 0.17
Nodes (11): ServiceAccount rfactory-runner, ServiceAccount rfactory-reaper, ServiceAccount rfactory-proxy, apiVersion, kind, metadata, apiVersion, kind (+3 more)

### Community 220 - "Role rfactory-runner"
Cohesion: 0.27
Nodes (12): Role rfactory-runner, rules, rules, rules, apiVersion, kind, metadata, rules (+4 more)

### Community 221 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Decisions (2026-11-27), Deferred, Design, How each decision is carried, Risks, Spec: Enforce an egress limit for the RFactory pod, The check: `deploy/k8s/check-egress.sh` (+3 more)

### Community 222 - "createConfluencePublications"
Cohesion: 0.50
Nodes (12): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), recovery() (+4 more)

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

### Community 227 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 237 - "Steps"
Cohesion: 0.09
Nodes (21): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Steps, Tests, Deviations (+13 more)

### Community 238 - "Design"
Cohesion: 0.54
Nodes (7): createClient(), checkExpiry(), heard(), listProjects(), projectId(), request(), relogin()

### Community 239 - "profile.test.js"
Cohesion: 0.27
Nodes (6): createProfile(), readHead(), assert, KEY, setup(), { test }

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

### Community 244 - "Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Standalone web standup from one local Git clone, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 245 - "createRecord"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Let an MCP agent propose a card action, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 246 - "run.js"
Cohesion: 0.12
Nodes (14): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate }, TERMINAL, installSttBridge() (+6 more)

### Community 247 - "util.js"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

### Community 248 - "How the bot hears"
Cohesion: 0.12
Nodes (27): ACTIONS, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS, hasAllowedFields() (+19 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.11
Nodes (29): CLAUDE, DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), name() (+21 more)

### Community 253 - "refuseKeyEnv"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 254 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.17
Nodes (14): approve(), assert, binding, callOf(), cardCall(), { loadRoles }, { makeRedactor }, projectView() (+6 more)

### Community 255 - "Spec: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.15
Nodes (13): Captions vs own transcription, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+5 more)

### Community 256 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.15
Nodes (12): 1. The readiness-check tool (slice 1, code), 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design (+4 more)

### Community 257 - "createDecoder"
Cohesion: 0.22
Nodes (6): wireRoundTrip(), createDecoder(), assert, call(), setup(), test

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "loadRoles"
Cohesion: 0.19
Nodes (10): loadRoles(), has(), rolesOf(), Decisions carried over from the approved spec, Decisions for this plan, Deviations, Plan: v1 roles in code (admin, approver, member), slice "roles" of #2, Rollback (+2 more)

### Community 261 - "items.test.js"
Cohesion: 0.11
Nodes (17): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), createGithubSource() (+9 more)

### Community 262 - "Steps"
Cohesion: 0.30
Nodes (11): get(), labels, link(), listSources(), projectLink(), questionStates, recapStates, refresh() (+3 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "RFB"
Cohesion: 0.08
Nodes (3): RFB, clientToElement(), Warn()

### Community 265 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (11): wait(), bash(), Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Open questions, Plan: one live test call with 5-10 team members talking to Factory, Rollback (+3 more)

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.11
Nodes (18): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+10 more)

### Community 267 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 268 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.11
Nodes (17): Approved decisions carried from the spec, Decisions (2026-11-28), Deviations, Open questions, Plan: RFactory README and feature list (slice 1), Rollback, Steps, Tests (+9 more)

### Community 269 - "guard.test.js"
Cohesion: 0.08
Nodes (36): binding(), cidrFamily(), command(), createApi(), createGuard(), apply(), counters(), heartbeat() (+28 more)

### Community 270 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 271 - "setup"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "capture"
Cohesion: 0.25
Nodes (8): capture(), correlate(), keep(), readRows(), push(), receiveLine(), sourceOf(), select()

### Community 273 - "Plan: Publish approved standup notes to Confluence"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Publish approved standup notes to Confluence, Post-merge, Review triage, Rollback, Tests

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "grants.js"
Cohesion: 0.25
Nodes (7): allows(), crypto, SCOPES, assert, crypto, fixture(), test

### Community 277 - "Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback"
Cohesion: 0.39
Nodes (6): addressBits(), assert, assertPolicySchema(), cidrContains(), input, test

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.11
Nodes (16): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing, Deviations, Plan: Measure the desktop startup baseline (+8 more)

### Community 279 - "Multi-participant live test"
Cohesion: 0.29
Nodes (7): a. The invitation, b. The timeline, c. The script, d. The score sheet, e. The results comment template, Multi-participant live test, The 10 questions

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: A face for the bot that talks when it speaks"
Cohesion: 0.11
Nodes (17): cap(), collect(), walk(), Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Deviations, Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these) (+9 more)

### Community 285 - "Phase 0 results: can a guest bot join Google Meet, speak and read captions?"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "events.js"
Cohesion: 0.13
Nodes (10): anchors, source, commit, path, repo, assert, { chromium }, fs (+2 more)

### Community 287 - "README.md"
Cohesion: 0.25
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 288 - "handleCall"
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

### Community 292 - "validLink"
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

### Community 298 - "render"
Cohesion: 0.31
Nodes (9): ago(), clear(), fill(), loadReviewCard(), render(), renderReview(), renderReviewCard(), renderRow() (+1 more)

### Community 299 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.05
Nodes (32): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+24 more)

### Community 300 - "Desktop startup timing baseline"
Cohesion: 0.25
Nodes (6): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome

### Community 301 - "RFactory operator guide"
Cohesion: 0.12
Nodes (16): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Cluster deployment, Components, Confluence standup notes, Credential provisioning, Jira follow-ups, Local Git clone, Meeting workspaces (+8 more)

### Community 302 - "loadShares"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Propose a backlog card from an approved standup action item, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 303 - "Plan: project-aware calls, slice B (writes for every project)"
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

### Community 308 - "Plan: Read the current call's elevation grant over MCP"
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

### Community 312 - "inflator.js"
Cohesion: 0.28
Nodes (3): ZRLEDecoder, Inflate, inflateInit()

### Community 313 - "Spec: Read the current call's elevation grant over MCP"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 314 - "Design"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 315 - "scope.test.js"
Cohesion: 0.29
Nodes (7): assert, fixture(), fs, jiraWriteFixture(), os, path, test

### Community 316 - "openai-responses.test.js"
Cohesion: 0.13
Nodes (13): checkOpenAiDestination(), fs, instructions, openAiTurn(), path, validTokens(), createLookups(), lookup() (+5 more)

### Community 317 - "Deviations from the spec revision (Codex re-check and plan review, for approval with this plan)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 318 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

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
Cohesion: 0.39
Nodes (9): decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions(), renderJiraAction() (+1 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.17
Nodes (11): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+3 more)

### Community 326 - "ref_node_assert"
Cohesion: 0.04
Nodes (42): assert, crypto, dir, fs, ids, manifest, path, test (+34 more)

### Community 327 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 328 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.25
Nodes (8): count(), COUNT_CLAIM, { hashPayload, revalidate, investigationApprovalText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID }, readTests(), TERMINAL, TEST_WORD

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "createApp"
Cohesion: 0.20
Nodes (24): Steps, Steps, Steps, 5. The web app and the page (`web/server.js`, `web/public/app.js`), 4. Web server and page (`web/server.js`, `web/public/app.js`), What is true today (checked in this worktree), loadReview(), openPage() (+16 more)

### Community 332 - "effects.js"
Cohesion: 0.10
Nodes (19): deriveEffects(), describe(), SERVICE, STAGE, stageFor(), stateOf(), WRITES, Evidence (+11 more)

### Community 333 - "desktop-ui.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, { loadRoles }, noop, path, test

### Community 334 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.25
Nodes (7): isLive(), Affected users and systems, Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 335 - "bindingFor"
Cohesion: 0.50
Nodes (5): bindingFor(), startCue(), settle(), viewFor(), start()

### Community 336 - "boundedJson"
Cohesion: 0.24
Nodes (16): perform(), get(), run(), createJiraWriter(), apply(), execute(), issueMatches(), get() (+8 more)

### Community 337 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "Design"
Cohesion: 0.12
Nodes (15): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 7. Card proposals from a note, 8. The spoken headline (+7 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "el"
Cohesion: 0.24
Nodes (16): confluencePageLink(), day(), el(), formatProvider(), handleCall(), handleNotes(), loadMeetings(), loadNotes() (+8 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "join"
Cohesion: 0.06
Nodes (33): join(), addInitScript(), Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode (+25 more)

### Community 343 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 344 - "Intent: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Release the speech queue when a lookup cue is cancelled, Open questions, Problem, Proposed outcome

### Community 345 - "grants.test.js"
Cohesion: 0.10
Nodes (27): makeRedactor(), logSafeWindow(), toModel(), pemSpans(), assert, test, { toModel, logSafe }, Affected users and systems (+19 more)

### Community 346 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 347 - "meeting-browser.test.js"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 348 - "actions.js"
Cohesion: 0.33
Nodes (5): Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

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

### Community 355 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose a card action, Verification

### Community 356 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

### Community 357 - "deflator.js"
Cohesion: 0.38
Nodes (4): deflateInit(), Z_DEFAULT_COMPRESSION, Z_FULL_FLUSH, ZStream()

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

### Community 364 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.29
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome

### Community 366 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: see why Meet refuses the call bot, and recover from it, Open questions, Problem, Proposed outcome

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

### Community 373 - "Plan: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.33
Nodes (5): Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Tests

### Community 374 - "Spec: Show Factory's readiness on the project call page"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Show Factory's readiness on the project call page, Verification

### Community 375 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 376 - "speech.test.js"
Cohesion: 0.50
Nodes (3): toSpeech(), assert, test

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

### Community 381 - "Plan: Review and standup from the board (#28, slice 1)"
Cohesion: 0.40
Nodes (4): Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Tests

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

## Knowledge Gaps
- **35 isolated node(s):** `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY`, `VERIFY_CA`, `VERIFY_NODE_CLI` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 3131 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `util.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `RFB` connect `RFB` to `logging.js`, `rfb.js`, `Websock`, `Steps`, `util.js`, `RSAAESAuthenticationState`, `boundedJson`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `grants.test.js` to `test/call.test.js`, `ref_node_path`, `cfactory-write.test.js`, `makeRedactor`, `destination.js`, `core/test/notes.test.js`, `notes-publication.js`, `claude-cli.test.js`, `cfactory.js`, `lookups.test.js`, `rfactory.test.js`, `Steps`, `desktop.test.js`, `e2e-inventory.js`, `render`, `scope.test.js`, `openai-responses.test.js`, `e2e-remove.js`, `test cfactory.test.js`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `createApp`, `bot run()`, `Steps`, `server.js`, `Plan: Phase 1a, a text standup in the web UI`, `run.js`, `How the bot hears`, `loadScope`, `Plan: the web page gives a standup for a GitHub repo, with no Factory (slice "web-github" of #2)`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `rfb.js` be split into smaller, more focused modules?**
  _Cohesion score 0.046464646464646465 - nodes in this community are weakly interconnected._