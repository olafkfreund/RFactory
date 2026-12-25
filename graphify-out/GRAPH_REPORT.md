# Graph Report - 155-w14  (2026-12-25)

## Corpus Check
- 636 files · ~1,097,414 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 11, .nix 6, .graphql 1)

## Summary
- 7737 nodes · 13023 edges · 515 communities (483 shown, 32 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 1793 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1982045f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- web/call.js
- test/call.test.js
- Plan: say why a spoken card request made no proposal (#196)
- ref_node_assert
- rfb.js
- createLifecycle
- Design
- cfactory-write.js
- local-git.js
- ref_node_crypto
- podSelector
- redact.js
- demo
- agent-tools.js
- e2e-inventory.test.js
- runner.js
- Plan: Send no investigation request after the call ended
- RFB
- server.test.js
- openai-responses.test.js
- createApp
- Profiles
- server.js
- agents.test.js
- core/test/notes.test.js
- containers
- rules
- cfactory-write.test.js
- e2e-remove.test.js
- Steps
- cfactory.js
- createClaudeBrain
- containers
- browser.js
- lookups.test.js
- makeRedactor
- stt-bridge.test.js
- actions-record.test.js
- rfactory-notes.test.js
- Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- verify.test.js
- rfactory.test.js
- refuseKeyEnv
- startup-timing.js
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- verify net.sh
- verify profiles.sh
- isLive
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- shares.test.js
- note
- RFB
- proxy.js
- protocol.js
- runner.test.js
- schedule.test.js
- vnc.test.js
- cli.test.js
- Plan: `e2e-*` cleanup, first slice: the read-only inventory script
- web/package.json
- agent-endpoint.test.js
- Plan: Release the speech queue when a lookup cue is cancelled
- avatar-state.test.js
- Design
- investigations.test.js
- verify/standup.test.js
- rfactory-follow.test.js
- Design
- createCallManager
- bot bot/package.json
- Plan: the bot hears a short request in audio, and a boot failure logs its reason
- createPublications
- cli.test.js
- verify/standup.js
- gemini.test.js
- createShareManager
- vm-call.js
- Design
- spike spike/package.json
- client.test.js
- test run.test.js
- Plan: A rejection answers success only when it is in the audit record
- ref_node_child_process
- core/package.json
- Keyboard
- bot run()
- Steps
- rfactory-meetings.test.js
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- check
- Spec: an approved, read-only Claude investigation from the call
- Design
- mapCard
- deflate.js
- gateway.test.js
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- cfactory.test.js
- verify lifecycle.sh
- Design
- actions-record.test.js
- Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing)
- k3d gate.sh
- Debug
- Design
- kyverno-scope.test.js
- web/test/actions.test.js
- steps
- Design
- ref_node_child_process
- providers
- Intent: call the bot "Factory"
- wireProjectCall
- profiles.test.js
- createHearing
- verify e2e.sh
- inflate.js
- k11.sh
- k3d mk-tls.sh
- H264Decoder
- verify liveview.sh
- spec
- Design
- spec
- shares.test.js
- linear.test.js
- Display
- web/test/notes.test.js
- createMeetings
- jira.test.js
- Plan: Refuse a spoken request that carries a wrapped credential
- createCfactorySource
- trees.js
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- jira-write.js
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- Plan: Give every Factory meeting a project workspace
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- checkFacts
- check-egress.test.sh
- des.js
- Spec: call the bot "Factory"
- review.js
- Plan: `rfactory meetings`, list a project's recent calls from the CLI
- readiness.sh
- takeInventory
- agent-tools.test.js
- desktop-routes.test.js
- rfactory-follow.test.js
- with
- Plan: An action's result stays with the call that asked for it
- Plan: remove a card created from a call through RFactory (#188)
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- Plan: audio listening hears "Hay Factory" and "good bye"
- Intent: run a Claude terminal from the call, and show it
- core/test/actions.test.js
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- Spec: an MCP server for agents, slice A: read RFactory with a read key
- ref_node_fs
- Intent: A face for the bot that talks when it speaks
- Plan: Voice shortcut "Factory, what's next?" (#111)
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- tts.test.js
- Intent: Meeting agent Phase 3, act on the Factories from the call
- meeting-browser.test.js
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Steps
- bootstrap-secrets.test.sh
- liveview.js
- Intent: Meeting agent web app for the Factories
- Plan: Agent workspace, a disposable desktop per call (#3)
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- Spec: the bot hears the call itself (its own speech-to-text)
- index.js
- TightDecoder
- Plan: cleanup day for the p620 RFactory pod leftovers
- reaper.test.js
- theme.js
- scope.test.js
- CLAUDE.md
- .claude/CLAUDE.md
- Intent: finish the "Factory" rename and stop false wakes at a caption block start
- check-image-stt.sh
- SHELL_INVENTORY.md
- u8ArrayToBigInt
- Design
- Design
- deploy.yml
- Plan: Probe Keycloak JWKS reachability from the RFactory pod
- Plan: one live test call with 5-10 team members talking to Factory
- confluence-write.js
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- boundary.test.js
- spec
- hard
- ports
- Design
- rbac.yaml
- Role rfactory-runner
- Design
- createGrantManager
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- github-web.test.js
- Intent: the bot hears in audio mode, and joins Meet on the first try
- Design
- Plan: an MCP server for agents, slice A: read RFactory with a read key
- Plan: Require elevation for card edits that can start a build
- deflator.js
- confirmStop
- Design
- gitlab.test.js
- Intent: remove a card created from a call through RFactory
- boundedJson
- items.test.js
- Plan: project-aware calls, slice B (writes for every project)
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Standalone web standup from one local Git clone
- Plan: Let an MCP agent propose a card action
- Spec: one live test call with 5-10 team members talking to Factory
- How the bot hears
- allowlist.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- Plan: captions demo card and leave turns (#202)
- Plan: Measure and test one desktop boot saving
- Spec: Phase 0, the Linux call test
- Plan: signed-in CLI decisions
- Design
- Plan: `rfactory investigations <id> --follow`
- Design
- containers
- Plan: Watch the recorded test stage of one card
- Cursor
- meeting.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Plan: Approve durable card descriptions from the call
- cap
- `e2e-*` cleanup operator runbook
- containers
- Design
- Plan: `rfactory notes`, list a project's call notes from the CLI
- Plan: run RFactory in the factory cluster
- k14 results: agent workspace desktops on k3d with KubeVirt
- Plan: one live test call with 5-10 team members talking to Factory
- investigations.js
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- notes-publication.js
- Design
- Desktop startup timing baseline
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Plan: say why a spoken card request made no proposal (#196)
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- lookup-endpoint.test.js
- Plan: Phase 0, the Linux call test
- Plan: POST /api/call returns the new call's generation
- README.md
- points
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
- des.js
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
- Plan: the call event stream says when the bot stops speaking
- Plan: Linked pull request state as close evidence
- Plan: "show us the issue list" shares the board (#186)
- Spec: Let an MCP agent list a project's recent calls
- Plan: Atlassian bindings can be bootstrapped into the cluster
- jira-write.test.js
- Design
- claude-cli.test.js
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- redact.test.js
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- logSafeWindow
- el
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Let an MCP agent list a project's recent calls
- Intent: run the desktop runner and guest from main
- projectId
- RSAAESAuthenticationState
- desktop.js
- Intent: decide on existing proposals from the signed-in CLI
- Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant
- Plan: Show Factory's readiness on the project call page
- Plan: a partial caption "stop" no longer ends the call at once (#197)
- Deployment rfactory-proxy
- fill_window
- Intent: Turn standup follow-ups into approved Jira changes
- createInvestigationManager
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- Plan: A rejection answers success only when it is in the audit record
- storageclass.yaml
- Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave
- compareAfter
- stt
- Spec: Approved Jira follow-ups from call notes
- Intent: Enforce an egress limit for the RFactory pod
- Spec: Release the speech queue when a lookup cue is cancelled
- Intent: Show Factory's readiness on the project call page
- Plan: enforce an egress limit for the RFactory pod
- standup.sh
- Plan: in audio mode the standup waits for the bot's speech and matches the note on content
- Spec: RFactory README and feature list (slice 1)
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- lifecycle.js
- signin.sh
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
- profile.test.js
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- Intent: Standalone mode, without the Factories
- securityContext
- env
- permissions
- Intent: Gemini as a third answer provider in a call
- Spec: Show Factory's readiness on the project call page
- Plan: Measure the desktop startup baseline
- resolveListen
- ports
- spec
- securityContext
- web
- RSACipher
- Role rfactory-proxy
- RoleBinding rfactory-proxy
- RoleBinding rfactory-runner
- RoleBinding rfactory-reaper
- Role rfactory-guard
- agent/call.js
- md5.js
- Design
- Design
- Spec: Establish a desktop startup latency baseline
- Plan: sticky non-PEM masks for the share log window
- Intent: Say "stopped" once a stop that was only accepted is confirmed
- spec/2026-12-12-27-grant-status.md
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- rfactory-auth.js
- Plan: the standup's note failure says when the observer may not see notes
- Plan: check that a guest sees the shared board (#187)
- Intent: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Approve durable card descriptions from the call
- Intent: Stop one stage run by asking the bot
- Plan: Publish approved standup notes to Confluence
- Spec: Keep the owner and the source on a backlog card made from an approved action item
- Design
- grants.js
- Plan: Standalone GitLab standup on the web page (slice S3 of #2)
- handleCall
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- notes-publication.js
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- AESEAXCipher
- Intent: the first question after the bot joins is heard in Meet captions mode
- eyes
- k8s-lifecycle.test.js
- Plan: choose the coding agent for a build from the call
- Plan: MCP `meetings`, list a project's recent calls
- Intent: The standalone standup page uses the chosen brain
- Design
- Intent: Keep the owner and the source on a backlog card made from an approved action item
- Intent: Show what each plan, build and test attempt produced
- Design
- Intent: Standalone highlights through an approved remote OpenAI-compatible brain
- Intent: Revoke stops the builds the grant started
- Intent: Atlassian bindings can be bootstrapped into the cluster
- Plan: Let an MCP agent propose an investigation
- portraits
- Plan: A scripted standup with 5-10 synthetic participants, run and judged by one script
- Intent: inventory a tenant whose `e2e-*` GitHub repositories are already gone
- Intent: POST /api/call returns the new call's generation
- Plan: Show what each plan, build and test attempt produced
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script
- Intent: the first question after the bot joins is heard in Meet captions mode
- share.test.js
- crypto.js
- Spec: show why a desktop call was refused when the bot transcribes the call itself
- Plan: Stop one stage run by asking the bot
- Plan: say why a spoken card request made no proposal (#196)
- scoped
- web
- Spec: Let an MCP agent propose a card action
- Plan: Let an MCP agent propose an investigation
- Spec: POST /api/call returns the new call's generation
- Plan: Stop one stage run by asking the bot
- Intent: Read-only standalone Linear standup
- mesh
- Intent: Show the linked pull request state when a standup note proposes closing a card
- Spec: Standalone web standup from one local Git clone
- move
- Design
- Node
- Plan: Read the current call's elevation grant over MCP
- anchors
- Intent: An action's result stays with the call that asked for it
- Plan: show the raw caption text the hearing receives, for test projects only
- anchors
- anchors
- Plan: Read-only standalone Linear standup
- anchors
- Plan: Revoke stops the builds the grant started
- actions.js
- anchors
- anchors
- Spec: Linked pull request state as close evidence
- anchors
- anchors
- readRows
- Intent: show the raw caption text the hearing receives, for test projects only
- anchors
- anchors
- anchors
- anchors
- Avatar portraits
- Intent: Review and control the Factories from the standup and the bot
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- Intent: see why Meet refuses the call bot, and recover from it
- desktop-ui.test.js
- Intent: choose the coding agent for a build from the call
- Plan: Voice shortcut "Factory, what's next?" (#111)
- Spec: Read-only standalone Linear standup
- Plan: the bot hears the call itself (its own speech-to-text)
- @modelcontextprotocol/sdk
- Plan: Remote OpenAI-compatible highlight brains with a 0600 key file
- callevents.js
- Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs
- Intent: Standalone web standup from one local Git clone
- Intent: removal script and operator runbook for `e2e-*` cleanup
- Intent: Standalone highlights through an approved remote OpenAI-compatible brain
- cap
- Plan: Phase 1a, a text standup in the web UI
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- Plan: An action's result stays with the call that asked for it
- Design
- Spec: Show what each plan, build and test attempt produced
- Spec: Publish approved standup notes to Confluence
- Intent: Answer "Factory, what's next?" from the project's ready queue
- grants.js
- spec/2026-11-17-2-standalone-mode.md
- Intent: Standalone GitLab standup on the web page (slice S3 of #2)
- Intent: Publish approved standup notes to Confluence
- Plan: Publish approved standup notes through a pull request
- Spec: One test-stage watch per project call
- Spec: Let an MCP agent propose a card action
- Spec: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Remote OpenAI-compatible highlight brains

## God Nodes (most connected - your core abstractions)
1. `RFB` - 104 edges
2. `makeRedactor()` - 75 edges
3. `loadScope()` - 66 edges
4. `createApp()` - 58 edges
5. `createCallManager()` - 55 edges
6. `createActionManager()` - 48 edges
7. `createLifecycle()` - 46 edges
8. `createInvestigationManager()` - 42 edges
9. `checkFacts()` - 40 edges
10. `run()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `Claude login: the shared `factory-cli-creds`, like CFactory` --references--> `checkClaudeHome()`  [INFERRED]
  spec/2026-11-24-33-rfactory-in-cluster.md → core/src/brains/destination.js
- `Review triage` --references--> `highlightSnapshot()`  [INFERRED]
  plan/2026-12-23-2-standalone-brain-highlights.md → core/src/brains/openai-compat.js
- `Review triage` --references--> `highlightSnapshot()`  [INFERRED]
  plan/2026-12-25-155-remote-brains.md → core/src/brains/openai-compat.js
- `Scope fields (`RFACTORY_SCOPE_FILE`)` --references--> `loadScope()`  [INFERRED]
  docs/hearing.md → core/src/scope.js
- `Problem` --references--> `loadScope()`  [INFERRED]
  intent/2026-12-12-2-next-source.md → core/src/scope.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (515 total, 32 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.09
Nodes (15): renderFooter(), sourceUrl(), actionShim(), ALPHA, assert, base, BETA, Node (+7 more)

### Community 2 - "web/call.js"
Cohesion: 0.06
Nodes (31): CLAUDE, toWhisperLanguage(), WHISPER_LANGUAGES, assert, test, Alternatives rejected, Design, Risks (+23 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.05
Nodes (42): hashLink(), assert, audio(), bindingFor(), CAPTURE_SCOPE, captureBinding, captureCall(), cardMeeting() (+34 more)

### Community 4 - "Plan: say why a spoken card request made no proposal (#196)"
Cohesion: 0.07
Nodes (39): guestHelper(), checkFactsDetailed(), join(), addInitScript(), Problem, Decisions (approved intent and spec), Deviations, Plan: see why Meet refuses the call bot, and recover from it (+31 more)

### Community 5 - "ref_node_assert"
Cohesion: 0.05
Nodes (24): assert, { chromium }, fs, path, test, assert, test, assert (+16 more)

### Community 6 - "rfb.js"
Cohesion: 0.04
Nodes (14): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, Deflator, encodings, clientCutText(), extendedClipboardProvide() (+6 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (34): nonce(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), cancel() (+26 more)

### Community 8 - "Design"
Cohesion: 0.08
Nodes (25): Alternatives rejected, Audio cache, Capability gaps for the lead to file, Cleanup, Decisions during a turn, Design, Deviations, Done when (+17 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.09
Nodes (25): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+17 more)

### Community 10 - "local-git.js"
Cohesion: 0.11
Nodes (20): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+12 more)

### Community 11 - "ref_node_crypto"
Cohesion: 0.11
Nodes (19): assert, crypto, dir, fs, ids, manifest, path, test (+11 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "redact.js"
Cohesion: 0.09
Nodes (30): base64(), JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), legacyPemSpans() (+22 more)

### Community 14 - "demo"
Cohesion: 0.15
Nodes (18): decision(), demo(), share(), decisionsOf(), Steps, Steps, Design, Deviations (+10 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.12
Nodes (23): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+15 more)

### Community 17 - "runner.js"
Cohesion: 0.08
Nodes (27): clearInterval(), createK8s(), fs, assert, fs, http, os, path (+19 more)

### Community 18 - "Plan: Send no investigation request after the call ended"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Open questions, Plan: Send no investigation request after the call ended, Post-merge, Review triage, Rollback (+1 more)

### Community 19 - "RFB"
Cohesion: 0.11
Nodes (3): Warn(), decodeUTF8(), Websock

### Community 20 - "server.test.js"
Cohesion: 0.04
Nodes (31): Deviations, assert, boardData, createSource(), fakeBrain, fs, GH_KEYS, ghItems (+23 more)

### Community 21 - "openai-responses.test.js"
Cohesion: 0.15
Nodes (11): agents, assert, { Client }, fake, http, names, request(), rpc() (+3 more)

### Community 22 - "createApp"
Cohesion: 0.11
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 24 - "server.js"
Cohesion: 0.07
Nodes (48): inScope(), ctx(), Deviations, Steps, C5. Tools and wrapper (`web/agent-tools.js`), Steps, Steps, Steps (+40 more)

### Community 25 - "agents.test.js"
Cohesion: 0.07
Nodes (29): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+21 more)

### Community 26 - "core/test/notes.test.js"
Cohesion: 0.14
Nodes (18): hashPayload(), agreedCardDescription(), checkNote(), closeEvidence(), KINDS, notesHash(), sentence(), toMarkdown() (+10 more)

### Community 27 - "containers"
Cohesion: 0.04
Nodes (48): apiVersion, env, image, imagePullPolicy, name, ports, resources, securityContext (+40 more)

### Community 28 - "rules"
Cohesion: 0.07
Nodes (39): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, expressions, variables, apiVersion, kind, metadata, spec (+31 more)

### Community 29 - "cfactory-write.test.js"
Cohesion: 0.07
Nodes (31): assert, bareBlocked, bareStarted, before, build(), card, createArgs, { createHash } (+23 more)

### Community 30 - "e2e-remove.test.js"
Cohesion: 0.14
Nodes (14): assert, { EventEmitter }, fixture(), fs, makeGoneWorld(), makeHarness(), makeWorld(), nodePath (+6 more)

### Community 31 - "Steps"
Cohesion: 0.24
Nodes (3): ZlibDecoder, ZRLEDecoder, Inflate

### Community 32 - "cfactory.js"
Cohesion: 0.14
Nodes (17): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, { Client }, shareCard(), repositoryOf() (+9 more)

### Community 33 - "createClaudeBrain"
Cohesion: 0.42
Nodes (10): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+2 more)

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 35 - "browser.js"
Cohesion: 0.10
Nodes (8): decode(), encode(), _checkWebCodecsH264DecodeSupport(), dragThreshold, hasScrollbarGutter, isTouchDevice, supportsCursorURIs, supportsWebCodecsH264Decode

### Community 36 - "lookups.test.js"
Cohesion: 0.13
Nodes (11): createLookups(), FACTORY, GITHUB, JIRA, specs, validate(), validPath(), assert (+3 more)

### Community 37 - "makeRedactor"
Cohesion: 0.11
Nodes (32): ageOf(), approveClaude(), causes(), destinationLine(), exitFor(), fail(), main(), parse() (+24 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.07
Nodes (16): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+8 more)

### Community 39 - "actions-record.test.js"
Cohesion: 0.12
Nodes (13): Alternatives rejected, Design, Risks, Spec: Publish approved standup notes through a pull request, Verification, Alternatives rejected, Design, Risks (+5 more)

### Community 40 - "rfactory-notes.test.js"
Cohesion: 0.10
Nodes (21): ALPHA, assert, BETA, BIN, { execFile }, execute, fs, http (+13 more)

### Community 41 - "Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Decisions (2026-11-28), Open questions, Risks, Spec: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Verification

### Community 42 - "verify.test.js"
Cohesion: 0.06
Nodes (21): assert, CHECKS, demoEnv, FakeWorker, fixtureDir(), fs, guardRun(), http (+13 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.07
Nodes (32): loadRoles(), has(), rolesOf(), app(), assert, BIN, cli(), run() (+24 more)

### Community 44 - "refuseKeyEnv"
Cohesion: 0.07
Nodes (28): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+20 more)

### Community 45 - "startup-timing.js"
Cohesion: 0.06
Nodes (43): ADMISSION, attemptNumber(), BROWSER, CACHE, capture(), CAPTURE_ERRORS, correlate(), keep() (+35 more)

### Community 46 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.11
Nodes (13): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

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
Nodes (31): build(), canon(), code(), codes(), compare(), { createHash }, factoryObservations(), facts() (+23 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.09
Nodes (19): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate: LibraryGate, MIN_SPEECH_RATIO }, TERMINAL, Steps (+11 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "shares.test.js"
Cohesion: 0.15
Nodes (17): crypto, { hashPayload }, approve(), assert, binding, callOf(), cardCall(), { loadRoles } (+9 more)

### Community 54 - "note"
Cohesion: 0.28
Nodes (22): createInvestigationManager(), announce(), clearLiveTimers(), closeLog(), endCall(), findRun(), finish(), goRunning() (+14 more)

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "runner.test.js"
Cohesion: 0.08
Nodes (20): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, Guest (+12 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (16): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+8 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "cli.test.js"
Cohesion: 0.13
Nodes (14): ACTION_SYSTEM_PROMPT, ARGV, CAPTIONS_ACTION_GUIDANCE, DESKTOP_SYSTEM_PROMPT, fs, LOOKUP_ERRORS, LOOKUP_SYSTEM_PROMPT, NOTE_SYSTEM_PROMPT (+6 more)

### Community 62 - "Plan: `e2e-*` cleanup, first slice: the read-only inventory script"
Cohesion: 0.09
Nodes (18): checkOpenAiDestination(), fs, instructions, openAiTurn(), path, validTokens(), createLookupEndpoint(), http (+10 more)

### Community 63 - "web/package.json"
Cohesion: 0.10
Nodes (19): jose, cliDecisionAuthorized(), { createRemoteJWKSet, jwtVerify }, realmKeys, dependencies, jose@6.2.17, @rfactory/core@file:../core, devDependencies (+11 more)

### Community 64 - "agent-endpoint.test.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "Plan: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.12
Nodes (14): Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests, Deviations, Done when, Evidence (+6 more)

### Community 66 - "avatar-state.test.js"
Cohesion: 0.14
Nodes (12): buildRendererSource(), installAvatar(), draw(), portrait(), triangle(), stateFactory(), createState(), meshAt() (+4 more)

### Community 67 - "Design"
Cohesion: 0.11
Nodes (17): 1. Decisions carried from the approved intent, 2. Order of the day, 3.1 The owner's test (item 2), 3.2 Stability (item 3), 3.3 Records (item 5), 3. The go/no-go check, 4. The proof builds, 5. What is removed, and what stays (+9 more)

### Community 68 - "investigations.test.js"
Cohesion: 0.10
Nodes (21): agentFixture(), approve(), assert, binding, deferred(), fs, { loadRoles }, { makeRedactor } (+13 more)

### Community 69 - "verify/standup.test.js"
Cohesion: 0.09
Nodes (24): meetingAccess(), act(), action, actionHash, answer, assert, cardFlow(), del() (+16 more)

### Community 70 - "rfactory-follow.test.js"
Cohesion: 0.26
Nodes (15): done(), judge(), manifest(), participants(), fixture(), notes(), turns(), turnState() (+7 more)

### Community 71 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "createCallManager"
Cohesion: 0.10
Nodes (50): projectProviders(), runner(), Deviations from the spec (for approval with this plan), Steps, Steps, Design, createCallManager(), addressed() (+42 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "Plan: the bot hears a short request in audio, and a boot failure logs its reason"
Cohesion: 0.14
Nodes (12): SpeechGate, Captions vs own transcription, Deviations, Done when, Evidence, Plan: the bot hears a short request in audio, and a boot failure logs its reason, Post-merge, Proposed outcome (+4 more)

### Community 75 - "createPublications"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 76 - "cli.test.js"
Cohesion: 0.06
Nodes (33): checkClaudeModel(), { createHash }, destinationHash(), fs, OVERRIDES, path, checkDestination(), turn() (+25 more)

### Community 77 - "verify/standup.js"
Cohesion: 0.11
Nodes (36): actionOf(), answerKinds, cardFlow(), COMMON, decide(), defaultWaits, demoLines, doneCard (+28 more)

### Community 78 - "gemini.test.js"
Cohesion: 0.11
Nodes (20): checkGeminiDestination(), fs, geminiTurn(), instructions, path, plain(), validTokens(), answer (+12 more)

### Community 79 - "createShareManager"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "vm-call.js"
Cohesion: 0.09
Nodes (22): post(), Deviations, Done when, Evidence, Open questions, Plan: show why a desktop call was refused when the bot transcribes the call itself, Review triage, Rollback (+14 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "client.test.js"
Cohesion: 0.11
Nodes (12): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS, assert, { execFileSync }, fs, https (+4 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (12): assert, { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path, { runInNewContext } (+4 more)

### Community 85 - "Plan: A rejection answers success only when it is in the audit record"
Cohesion: 0.18
Nodes (10): Deviations, Done when, Evidence, Plan: A rejection answers success only when it is in the audit record, Post-merge, Proposed outcome, Review triage, Rollback (+2 more)

### Community 86 - "ref_node_child_process"
Cohesion: 0.07
Nodes (26): createGithubSource(), read(), allExited(), assert, { ChildProcess }, dir, fs, os (+18 more)

### Community 87 - "core/package.json"
Cohesion: 0.13
Nodes (16): bin, rfactory, dependencies, openai@7.57.0, devDependencies, graphql@16.15.0, engines, node (+8 more)

### Community 88 - "Keyboard"
Cohesion: 0.09
Nodes (16): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), isIOS() (+8 more)

### Community 89 - "bot run()"
Cohesion: 0.12
Nodes (37): run(), abandon(), afterJoin(), clearCaptionsNotice(), discardOpen(), failureReport(), findCaptionDismiss(), idleAvatar() (+29 more)

### Community 90 - "Steps"
Cohesion: 0.26
Nodes (14): Steps, Steps, decide(), formatProvider(), handleAction(), handleCall(), jiraOperation(), loadActions() (+6 more)

### Community 91 - "rfactory-meetings.test.js"
Cohesion: 0.13
Nodes (16): assert, BIN, { execFile }, execute, fs, http, { join }, listen() (+8 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.11
Nodes (17): action, events, fields(), FINAL_STATES, item, LIVE_STATES, meeting, noteSet (+9 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.17
Nodes (27): Design, Steps, Steps, Design, createNotesManager(), approvalHash(), approve(), approvedSource() (+19 more)

### Community 95 - "check"
Cohesion: 0.14
Nodes (14): Affected users and systems, Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, Evidence (+6 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "mapCard"
Cohesion: 0.21
Nodes (15): buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build(), freshness(), test (+7 more)

### Community 99 - "deflate.js"
Cohesion: 0.08
Nodes (33): deflate(), deflateEnd(), deflateInit(), deflateInit2(), deflateReset(), deflateResetKeep(), deflateSetDictionary(), DeflateState() (+25 more)

### Community 100 - "gateway.test.js"
Cohesion: 0.11
Nodes (23): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+15 more)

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
Cohesion: 0.18
Nodes (31): Steps, busy(), createActionManager(), agreedCardArgs(), agreedRepository(), approve(), refuseElevation(), checkElevation() (+23 more)

### Community 105 - "cfactory.test.js"
Cohesion: 0.09
Nodes (15): assert, attempts, boardClient(), callTool(), invReplies(), invWith(), reply(), reviewWork() (+7 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "actions-record.test.js"
Cohesion: 0.13
Nodes (16): Tests, 6. Project ids on proposals and record lines, createRecord(), files(), lastEntries(), prune(), readDay(), unfinishedInvestigations() (+8 more)

### Community 109 - "Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing)"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 111 - "Debug"
Cohesion: 0.13
Nodes (4): HextileDecoder, Debug(), Error(), Info()

### Community 112 - "Design"
Cohesion: 0.14
Nodes (13): Allowlist (`core/src/actions/allowlist.js`), Alternatives rejected, Approval text (O3), Brain prompt (`core/src/brains/claude-action-system-prompt.txt`), Design, Grant rule, Hearing the request (`core/src/call/hearing.js`), On the call's project board (O2) (+5 more)

### Community 113 - "kyverno-scope.test.js"
Cohesion: 0.14
Nodes (15): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+7 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.05
Nodes (40): row(), Steps, acceptStop(), agentFixture(), agentNames, allRunning(), append(), approve() (+32 more)

### Community 115 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "Design"
Cohesion: 0.05
Nodes (35): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+27 more)

### Community 117 - "ref_node_child_process"
Cohesion: 0.08
Nodes (38): binding(), cidrFamily(), command(), createApi(), createGuard(), apply(), counters(), heartbeat() (+30 more)

### Community 118 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "wireProjectCall"
Cohesion: 0.28
Nodes (16): read(), readiness(), announce(), decideShare(), handleShare(), loadShares(), renderShare(), shareStoreOf() (+8 more)

### Community 121 - "profiles.test.js"
Cohesion: 0.12
Nodes (14): fs, LABEL, { randomUUID, hkdfSync }, admin, assert, fakeK8s(), fixture(), fs (+6 more)

### Community 122 - "createHearing"
Cohesion: 0.05
Nodes (44): BARE_ACTION, BARE_SHARE, CAPTION_WAKE, cardTarget(), createHearing(), heard(), invalidate(), DISPLAY (+36 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "inflate.js"
Cohesion: 0.07
Nodes (28): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit() (+20 more)

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "H264Decoder"
Cohesion: 0.09
Nodes (4): H264Context, H264Decoder, H264Parser, GestureHandler

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "Design"
Cohesion: 0.08
Nodes (26): idle(), setCameraRenderer(), speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Deviations (Codex review of the approved plan, 2026-11-17), Plan: A face for the bot that talks when it speaks, Rollback (+18 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "shares.test.js"
Cohesion: 0.14
Nodes (13): 1. `core/src/sources/cfactory.js`: one tenant-wide read (coder), 2. `core/bin/e2e-inventory.js`: the pure part (codex), 3. `core/bin/e2e-inventory.js`: readers and the command line (coder), 4. Full tests, review, commit (lead), 5. One live read-only run, and the list on issue #60 (lead), Decisions (2026-11-27), Decisions (approved intent and spec), Open questions (+5 more)

### Community 133 - "linear.test.js"
Cohesion: 0.17
Nodes (13): linearBinding(), createLinearSource(), readPages(), snapshot(), issueItem(), queries, states, text() (+5 more)

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.14
Nodes (17): agreedActions(), agreedNotes(), approveFor(), assert, { createHash }, ended(), KEYS, { loadRoles } (+9 more)

### Community 136 - "createMeetings"
Cohesion: 0.22
Nodes (20): Steps, copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune() (+12 more)

### Community 137 - "jira.test.js"
Cohesion: 0.14
Nodes (19): mapJira(), createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport() (+11 more)

### Community 138 - "Plan: Refuse a spoken request that carries a wrapped credential"
Cohesion: 0.07
Nodes (31): previewableText(), containsPreviewCredential(), containsSpokenCredential(), containsNormalisedSecret(), Affected users and systems, Constraints, Intent: show what the bot heard in an audio call, for test projects only, Open questions (+23 more)

### Community 139 - "createCfactorySource"
Cohesion: 0.31
Nodes (12): createJiraWriter(), apply(), execute(), issueMatches(), get(), request(), failed(), numericId() (+4 more)

### Community 140 - "trees.js"
Cohesion: 0.17
Nodes (27): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), d_code() (+19 more)

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "jira-write.js"
Cohesion: 0.11
Nodes (19): functionCall(), Design, Deviations, Done when, Evidence, Open questions, Plan: Gemini as a third answer provider in a call, Post-merge (+11 more)

### Community 153 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 154 - "Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 155 - "checkFacts"
Cohesion: 0.05
Nodes (43): count(), fs, main(), path, checkFacts(), CLAIM, COUNT, WORDS (+35 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "des.js"
Cohesion: 0.17
Nodes (3): DES, DESCBCCipher, DESECBCipher

### Community 158 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 159 - "review.js"
Cohesion: 0.21
Nodes (15): attempt(), attemptsView(), count(), discussionNote(), issueUrl(), NOT_IN_CARD_DATA, observed(), records() (+7 more)

### Community 160 - "Plan: `rfactory meetings`, list a project's recent calls from the CLI"
Cohesion: 0.17
Nodes (11): Deviations, Done when, Evidence, Open questions, Plan: `rfactory meetings`, list a project's recent calls from the CLI, Post-merge, Proposed outcome, Review triage (+3 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "takeInventory"
Cohesion: 0.17
Nodes (14): takeInventory(), compareBeforePhase(), preCheck(), Deviations, Done when, Evidence, Plan: `e2e-*` removal script (dry-run by default), offline tests, and operator runbook, Post-merge (+6 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.09
Nodes (18): start(), createAgentTools(), agent, assert, clock, error(), listed, lister (+10 more)

### Community 164 - "desktop-routes.test.js"
Cohesion: 0.10
Nodes (25): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+17 more)

### Community 165 - "rfactory-follow.test.js"
Cohesion: 0.12
Nodes (12): assert, BIN, { describe, it }, FOLLOW, fs, http, { join }, LOOKUP (+4 more)

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "Plan: An action's result stays with the call that asked for it"
Cohesion: 0.12
Nodes (16): Deviations, Done when, Evidence, Plan: Say "stopped" once a stop that was only accepted is confirmed, Post-merge, Review triage, Rollback, Steps (+8 more)

### Community 168 - "Plan: remove a card created from a call through RFactory (#188)"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: remove a card created from a call through RFactory (#188), Post-merge, Review triage, Rollback, Tests

### Community 169 - "teams-tap-spike.js"
Cohesion: 0.29
Nodes (6): child, [repo, stt], segs, { spawn }, transcribe(), wav()

### Community 170 - "Design"
Cohesion: 0.18
Nodes (10): 1. The wake rule (`core/src/call/hearing.js:3`), 2. A rejected mention still ends the request before it (`hearing.js:50-71`), 3. What people are told, 4. The shared views (`desktop/guest/agent/viewer/board.js:30`, `:35`), 5. Tests, Alternatives rejected, Design, Risks (+2 more)

### Community 171 - "Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Approval (2026-11-27), Constraints, Intent: clean up the `e2e-*` test repositories (GitHub and CFactory), Open questions, Problem, Proposed outcome

### Community 172 - "Plan: audio listening hears "Hay Factory" and "good bye""
Cohesion: 0.14
Nodes (13): wakePattern(), Design, Deviations, Done when, Evidence, Plan: audio listening hears "Hay Factory" and "good bye", Post-merge, Proposed outcome (+5 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "core/test/actions.test.js"
Cohesion: 0.10
Nodes (27): agentName(), cardBusy(), cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE (+19 more)

### Community 175 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "Spec: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.13
Nodes (14): 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected (+6 more)

### Community 178 - "ref_node_fs"
Cohesion: 0.05
Nodes (36): run(), markHang(), assert, base, fs, os, path, test (+28 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.12
Nodes (13): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.07
Nodes (25): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+17 more)

### Community 182 - "tts.test.js"
Cohesion: 0.13
Nodes (14): after(), assert, { EventEmitter }, fs, os, { PassThrough }, path, test (+6 more)

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "meeting-browser.test.js"
Cohesion: 0.13
Nodes (13): peer(), fs, path, assert, { chromium }, { EventEmitter, once }, fixture(), fs (+5 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Steps"
Cohesion: 0.14
Nodes (15): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests, Waves, Steps (+7 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.37
Nodes (12): agent_fixture(), atl_fixture(), bad(), FAKE_BYTES, FAKE_LOG, fixture(), key_file(), PATH (+4 more)

### Community 188 - "liveview.js"
Cohesion: 0.29
Nodes (12): main(), connect(), handshake(), main(), out(), runPage(), { isIPv4 }, parseCookies() (+4 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Plan: Agent workspace, a disposable desktop per call (#3)"
Cohesion: 0.17
Nodes (12): stopShare(), Decisions carried over from the approved spec, Facts checked in the real repos, Open questions for the owner, Plan: Agent workspace, a disposable desktop per call (#3), Prerequisites (named revisions), Rollback, Steps (+4 more)

### Community 191 - "Intent: Agent workspace, a disposable desktop per call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Agent workspace, a disposable desktop per call, Open questions, Problem, Proposed outcome

### Community 192 - "Intent: Meeting agent Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Meeting agent Phase 1a, a text standup in the web UI, Open questions, Problem, Proposed outcome

### Community 193 - "Third-party notices"
Cohesion: 0.29
Nodes (6): Bot dependencies (npm), Core dependencies (npm, from core/package-lock.json), Portraits, Programs outside the repository, Third-party notices, Web page dependencies (vendored)

### Community 194 - "Spec: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.15
Nodes (12): 1. The service: `rfactory-stt`, 2. In the bot (`bot/run.js`, both deployments): cut speech, send segments, 3. In the call manager (`web/call.js`): transcribe and hear, 4. The listen setting, 5. Packaging and deploy, Alternatives rejected, Design, Measured on p620 (2026-11-21) (+4 more)

### Community 195 - "index.js"
Cohesion: 0.07
Nodes (37): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+29 more)

### Community 197 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 198 - "reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "scope.test.js"
Cohesion: 0.17
Nodes (11): source, commit, path, repo, assert, fixture(), fs, jiraWriteFixture() (+3 more)

### Community 203 - "Intent: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: finish the "Factory" rename and stop false wakes at a caption block start, Open questions, Problem, Proposed outcome

### Community 206 - "u8ArrayToBigInt"
Cohesion: 0.23
Nodes (5): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher, DHPublicKey

### Community 207 - "Design"
Cohesion: 0.17
Nodes (11): 1. Operator setting (`core/src/scope.js`), 3. Proposal and approval (`web/actions.js`), 4. Card text (`core/src/actions/effects.js`), 5. Send and reply (`core/src/sinks/cfactory-write.js`), 6. Hearing the request, 7. Docs, Alternatives rejected, Design (+3 more)

### Community 208 - "Design"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.10
Nodes (19): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+11 more)

### Community 212 - "confluence-write.js"
Cohesion: 0.21
Nodes (8): createConfluenceWriter(), { createHash }, { Readable }, assert, setup(), test, confluenceHarness(), h

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "boundary.test.js"
Cohesion: 0.20
Nodes (10): assert, ATTEMPTS_CARD, CURRENT, NOT_IN_CARD, opt(), redactor, review(), STALE (+2 more)

### Community 215 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 216 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 217 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 218 - "Design"
Cohesion: 0.18
Nodes (10): 1. The bot reports a failed join (`bot/run.js` `start()`), 2. The bot retries a refused join, within one 300 s budget (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Alternatives rejected, Design, Risks, Spec: see why Meet refuses the call bot, and recover from it (+2 more)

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
Cohesion: 0.25
Nodes (18): Design, binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+10 more)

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

### Community 227 - "github-web.test.js"
Cohesion: 0.10
Nodes (21): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+13 more)

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 229 - "Design"
Cohesion: 0.20
Nodes (10): Alternatives rejected, Brains, Design, Risks, Scopes, roles, credentials, Shape, Slices, Source adapters (+2 more)

### Community 230 - "Plan: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.15
Nodes (12): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Decisions carried over (intent and spec, approved 2026-11-27), Deviations (+4 more)

### Community 231 - "Plan: Require elevation for card edits that can start a build"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 232 - "deflator.js"
Cohesion: 0.10
Nodes (35): Steps, Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Steps, Tests, Steps (+27 more)

### Community 233 - "confirmStop"
Cohesion: 0.12
Nodes (18): Alternatives rejected, Design, Risks, Spec: Revoke stops the builds the grant started, Verification, What the action manager does (`web/actions.js`), What the writer reports (`core/src/sinks/cfactory-write.js`), Alternatives rejected (+10 more)

### Community 234 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 235 - "gitlab.test.js"
Cohesion: 0.19
Nodes (13): validNumber(), createGitlabSource(), snapshot(), collect(), readDetails(), get(), list(), LIST_QUERY (+5 more)

### Community 236 - "Intent: remove a card created from a call through RFactory"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: remove a card created from a call through RFactory, Open questions, Problem, Proposed outcome

### Community 237 - "boundedJson"
Cohesion: 0.22
Nodes (10): perform(), get(), run(), boundedJson(), createGithubRead(), newest(), request(), repoUrl() (+2 more)

### Community 238 - "items.test.js"
Cohesion: 0.08
Nodes (23): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), assert (+15 more)

### Community 239 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.25
Nodes (14): createCfactorySource(), call(), connect(), view(), attemptsOf(), comments(), freshness(), scopedCards() (+6 more)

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

### Community 246 - "Spec: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.15
Nodes (12): 1. The readiness-check tool (slice 1, code), 2. The runbook page (slice 1, docs), 3. How the results are scored without a code change, 4. The day (slice 2, no code), 5. Deferred, Alternatives rejected, Approval (2026-11-27), Design (+4 more)

### Community 247 - "How the bot hears"
Cohesion: 0.14
Nodes (14): Captions or audio for spoken commands, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+6 more)

### Community 248 - "allowlist.js"
Cohesion: 0.15
Nodes (19): ACTIONS, AGENT_NAMES, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS (+11 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.07
Nodes (43): DESTINATIONS, fs, LISTEN, loadJiraWriteBindings(), registerCredential(), loadScope(), name(), parseJiraToken() (+35 more)

### Community 252 - "Plan: captions demo card and leave turns (#202)"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: captions demo card and leave turns (#202), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 253 - "Plan: Measure and test one desktop boot saving"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Measure and test one desktop boot saving, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 254 - "Spec: Phase 0, the Linux call test"
Cohesion: 0.20
Nodes (9): Alternatives rejected, Context for later phases (not decided here), Decisions on the intent's Phase 0 questions, Design, Goal, Pass / fail, Risks, Spec: Phase 0, the Linux call test (+1 more)

### Community 255 - "Plan: signed-in CLI decisions"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: signed-in CLI decisions, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 256 - "Design"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Design, Hearing: wake phrase and end of a question, Packaging, Risks, Spec: Phase 1b, a voice standup in Google Meet, Speech (TTS), The bot process (`bot/run.js`) (+4 more)

### Community 257 - "Plan: `rfactory investigations <id> --follow`"
Cohesion: 0.13
Nodes (14): Design, Deviations, Done when, Evidence, Open questions, Plan: `rfactory investigations <id> --follow`, Post-merge, Proposed outcome (+6 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "Plan: Watch the recorded test stage of one card"
Cohesion: 0.18
Nodes (11): projectId(), Deviations, Done when, Evidence, Plan: Watch the recorded test stage of one card, Post-merge, Review triage, Rollback (+3 more)

### Community 262 - "meeting.js"
Cohesion: 0.28
Nodes (12): endpoint(), get(), labels, link(), listSources(), projectLink(), questionStates, recapStates (+4 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "Plan: Approve durable card descriptions from the call"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve durable card descriptions from the call, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 265 - "cap"
Cohesion: 0.67
Nodes (3): cap(), collect(), walk()

### Community 266 - "`e2e-*` cleanup operator runbook"
Cohesion: 0.10
Nodes (19): Canary 1: single `remove` set without a card, Canary 2: single `remove` set with a `backlog` card, Carry each CFactory canary into the next approval, CLI reference, `core/bin/e2e-inventory.js` (read-only), `core/tools/e2e-remove.js`, `e2e-*` cleanup operator runbook, Final verification (+11 more)

### Community 267 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 268 - "Design"
Cohesion: 0.13
Nodes (14): 11. Not in this slice, 1. The switch, 2. Hearing a note, 3. Shaping a note, 4. The notes of a call, 6. Approving and downloading, 8. The spoken headline, 9. The record (+6 more)

### Community 269 - "Plan: `rfactory notes`, list a project's call notes from the CLI"
Cohesion: 0.17
Nodes (11): Deviations, Done when, Evidence, Open questions, Plan: `rfactory notes`, list a project's call notes from the CLI, Post-merge, Proposed outcome, Review triage (+3 more)

### Community 270 - "Plan: run RFactory in the factory cluster"
Cohesion: 0.15
Nodes (13): Branches and worktrees, Corrections to the approved spec, Decisions (from the approved spec; owner defaults accepted 2026-11-24), Deviations, Landing record (2026-11-24), Lead steps, in order, Live check results (step 12), Plan: run RFactory in the factory cluster (+5 more)

### Community 271 - "k14 results: agent workspace desktops on k3d with KubeVirt"
Cohesion: 0.12
Nodes (14): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+6 more)

### Community 272 - "Plan: one live test call with 5-10 team members talking to Factory"
Cohesion: 0.18
Nodes (11): wait(), bash(), Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Open questions, Plan: one live test call with 5-10 team members talking to Factory, Rollback (+3 more)

### Community 273 - "investigations.js"
Cohesion: 0.22
Nodes (8): count(), COUNT_CLAIM, { hashPayload, revalidate, investigationApprovalText, investigationTermsText, INVESTIGATION_LIMITS }, QUANTITY, { randomUUID }, readTests(), TERMINAL, TEST_WORD

### Community 274 - "Plan: Recover complete commands and dismiss the captions dialog in Meet"
Cohesion: 0.22
Nodes (8): Deviations, Evidence, Plan: Recover complete commands and dismiss the captions dialog in Meet, Post-merge, Review triage, Rollback, Steps, Tests

### Community 275 - "Desktop VMs on the k3d factory cluster"
Cohesion: 0.20
Nodes (10): 1. Prerequisites, 2. TLS: `mk-tls.sh`, 3. Images: `import-images.sh`, 4. Before the first sync: `prep.sh`, 5. The ArgoCD app, 6. The gate: `gate.sh`, 7. Desktops on: `k11.sh`, 8. Problems we hit (+2 more)

### Community 276 - "notes-publication.js"
Cohesion: 0.50
Nodes (12): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), recovery() (+4 more)

### Community 277 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Each turn's end condition, Host load, Records, Risks, Spec: A scripted standup with 5-10 synthetic participants, run and judged by one script, The script (`standup.sh`), in order (+5 more)

### Community 278 - "Desktop startup timing baseline"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 279 - "Multi-participant live test"
Cohesion: 0.22
Nodes (9): a. The invitation, b. The timeline, c. The script, d. The score sheet, Demo scenario, e. The results comment template, Multi-participant live test, Synthetic standup (+1 more)

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Plan: say why a spoken card request made no proposal (#196)"
Cohesion: 0.08
Nodes (25): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+17 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "lookup-endpoint.test.js"
Cohesion: 0.18
Nodes (6): assert, { Client }, http, { StreamableHTTPClientTransport }, test, tools

### Community 285 - "Plan: Phase 0, the Linux call test"
Cohesion: 0.15
Nodes (11): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 0, the Linux call test, Rollback, Tests, Findings, Not done, Phase 0 results: can a guest bot join Google Meet, speak and read captions? (+3 more)

### Community 286 - "Plan: POST /api/call returns the new call's generation"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: POST /api/call returns the new call's generation, Post-merge, Review triage, Rollback (+4 more)

### Community 287 - "README.md"
Cohesion: 0.29
Nodes (3): env_of(), bootstrap-secrets.sh script, write_secret()

### Community 288 - "points"
Cohesion: 0.12
Nodes (16): points, C, JL, JR, LB, LL, LM, LR (+8 more)

### Community 289 - "Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: elevated calls, slice 1: pair a call in the portal and hold a grant for it, Open questions, Problem, Proposed outcome

### Community 290 - "RFactory user guide"
Cohesion: 0.12
Nodes (16): Address Factory in a call, Avatar and shared view, Choose a listening mode, CLI approvals and decisions, Common requests during a call, Leave the call, Meeting workspace, Open the project page and join a call (+8 more)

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
Cohesion: 0.18
Nodes (10): Alternatives rejected, D1. Switch, D2. Hearing, D3. Call routing, D5. Manager: bind, approve, report, D7. Page, Design, Risks (+2 more)

### Community 299 - "des.js"
Cohesion: 0.18
Nodes (10): PC2, SP1, SP2, SP3, SP4, SP5, SP6, SP7 (+2 more)

### Community 300 - "Intent: Require elevation for card edits that can start a build"
Cohesion: 0.13
Nodes (13): Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome, 1. Dual capability switch (`core/src/scope.js`, `deploy/pod.sh`, `deploy/k8s/bootstrap-secrets.sh`), 2. Grant-gated `code_card` and `run_card` lifecycle (`web/actions.js`) (+5 more)

### Community 301 - "RFactory operator guide"
Cohesion: 0.09
Nodes (22): Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`), Brain highlights, CLI approvals and decisions, Cluster deployment, Components, Confluence standup notes, Credential provisioning, In-call answer providers: Gemini (+14 more)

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

### Community 312 - "Plan: the call event stream says when the bot stops speaking"
Cohesion: 0.18
Nodes (13): speechPause(), Deviations, Done when, Evidence, Open questions, Plan: the call event stream says when the bot stops speaking, Post-merge, Proposed outcome (+5 more)

### Community 313 - "Plan: Linked pull request state as close evidence"
Cohesion: 0.22
Nodes (8): redact(), agreesWithWindow(), assert, evicted(), evictedInBatches(), longLabel, test, { toModel, logSafe }

### Community 314 - "Plan: "show us the issue list" shares the board (#186)"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Plan: "show us the issue list" shares the board (#186), Post-merge, Proposed outcome, Review triage (+3 more)

### Community 315 - "Spec: Let an MCP agent list a project's recent calls"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Let an MCP agent list a project's recent calls, Verification, readGrant()

### Community 316 - "Plan: Atlassian bindings can be bootstrapped into the cluster"
Cohesion: 0.18
Nodes (10): Design, Deviations, Done when, Evidence, Plan: Atlassian bindings can be bootstrapped into the cluster, Post-merge, Review triage, Rollback (+2 more)

### Community 317 - "jira-write.test.js"
Cohesion: 0.15
Nodes (13): adf, assert, binding, context, create, credentials, fetch(), issue (+5 more)

### Community 318 - "Design"
Cohesion: 0.18
Nodes (10): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+2 more)

### Community 319 - "claude-cli.test.js"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: MCP agents may propose stopping a stage, Post-merge, Review triage, Rollback, Tests

### Community 320 - "e2e-remove.js"
Cohesion: 0.14
Nodes (33): boundedFetch(), applyGithubStep(), buildRemovalPlan(), { Client }, defaultWriteClientFactory(), DELETE_TOOLS, describeStep(), fail() (+25 more)

### Community 321 - "Intent: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Clear the RFactory web release gate for the Meet captions fixes, Open questions, Problem, Proposed outcome

### Community 322 - "Intent: Give every Factory meeting a project workspace"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Give every Factory meeting a project workspace, Open questions, Problem, Proposed outcome

### Community 323 - "redact.test.js"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: Prove elevated calls and revoke-stops-builds live (#22), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 324 - "Intent: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Probe Keycloak JWKS reachability from the RFactory pod, Open questions, Problem, Proposed outcome

### Community 325 - "Spec: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.11
Nodes (16): 1. Sign-in and proxy path (Decisions 1, 3, 4), 2. Commands and HTTP mapping (Decisions 2, 5–10), 3. Output, terminal safety, and exit codes, 4. Deferred beyond slice A (Decisions 2, 10, 11), Alternatives rejected, Decisions (2026-11-28), Design, Open questions (+8 more)

### Community 326 - "logSafeWindow"
Cohesion: 0.09
Nodes (25): logSafeWindow(), pemScan(), pemSpans(), Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines, Open questions, Problem (+17 more)

### Community 327 - "el"
Cohesion: 0.24
Nodes (15): ago(), clear(), clock(), day(), el(), fill(), loadMeetings(), loadReviewCard() (+7 more)

### Community 328 - "Intent: Reduce the wait for the desktop bot to enter Meet"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Reduce the wait for the desktop bot to enter Meet, Open questions, Problem, Proposed outcome

### Community 329 - "Spec: Clear the RFactory web release gate for the Meet captions fixes"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Clear the RFactory web release gate for the Meet captions fixes, Verification

### Community 330 - "Intent: Let an MCP agent list a project's recent calls"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Let an MCP agent list a project's recent calls, Open questions, Problem, Proposed outcome

### Community 331 - "Intent: run the desktop runner and guest from main"
Cohesion: 0.29
Nodes (6): Affected, Constraints, Intent: run the desktop runner and guest from main, Open questions, Outcome, Problem

### Community 332 - "projectId"
Cohesion: 0.36
Nodes (9): createClient(), checkExpiry(), follow(), heard(), listProjects(), request(), investigation, relogin() (+1 more)

### Community 333 - "RSAAESAuthenticationState"
Cohesion: 0.12
Nodes (4): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin, encodeUTF8()

### Community 334 - "desktop.js"
Cohesion: 0.30
Nodes (11): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+3 more)

### Community 335 - "Intent: decide on existing proposals from the signed-in CLI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: decide on existing proposals from the signed-in CLI, Open questions, Problem, Proposed outcome

### Community 336 - "Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "Plan: a partial caption "stop" no longer ends the call at once (#197)"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Plan: a partial caption "stop" no longer ends the call at once (#197), Post-merge, Proposed outcome, Review triage (+3 more)

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "fill_window"
Cohesion: 0.35
Nodes (11): arraySet(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), fill_window(), flush_block_only() (+3 more)

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "createInvestigationManager"
Cohesion: 0.22
Nodes (16): approve(), expire(), list(), proposalPayload(), publicEntry(), reject(), request(), requestAgent() (+8 more)

### Community 343 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 344 - "Intent: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Release the speech queue when a lookup cue is cancelled, Open questions, Problem, Proposed outcome

### Community 345 - "Plan: A rejection answers success only when it is in the audit record"
Cohesion: 0.29
Nodes (3): http, [portA, portB], state

### Community 346 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 347 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 348 - "compareAfter"
Cohesion: 0.11
Nodes (20): compareAfter(), compareAfterPhase(), comparePartial(), Design, Deviations, Done when, Evidence, Open questions (+12 more)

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

### Community 355 - "standup.sh"
Cohesion: 0.24
Nodes (17): ambiguous_pause(), close_call(), discard_notes(), extra_cleanup(), guests, is_idle(), poll_idle(), probe_features() (+9 more)

### Community 356 - "Plan: in audio mode the standup waits for the bot's speech and matches the note on content"
Cohesion: 0.13
Nodes (16): content(), normalize(), noteHeard(), sharedWords(), sharesContent(), Design, Deviations, Done when (+8 more)

### Community 357 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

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

### Community 364 - "lifecycle.js"
Cohesion: 0.07
Nodes (28): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+20 more)

### Community 366 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.20
Nodes (10): headline(), Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback (+2 more)

### Community 367 - "profile.test.js"
Cohesion: 0.27
Nodes (6): createProfile(), readHead(), assert, KEY, setup(), { test }

### Community 368 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 369 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.20
Nodes (6): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome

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

### Community 375 - "Plan: Measure the desktop startup baseline"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Measure the desktop startup baseline, Rollback, Steps, Tests

### Community 376 - "resolveListen"
Cohesion: 0.08
Nodes (32): pageLeft(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions, Plan: Phase 2, slice A: the bot joins a Zoom meeting as a guest (+24 more)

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

### Community 387 - "agent/call.js"
Cohesion: 0.08
Nodes (26): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+18 more)

### Community 388 - "md5.js"
Cohesion: 0.35
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 389 - "Design"
Cohesion: 0.20
Nodes (9): Alternatives rejected, D1. `logSafeWindow` gains two options (`core/src/redact.js:351-553`), D2. `web/shares.js` `frameFor`, log view (`web/shares.js:95-105`), D3. What "never less than main" means, Design, Risks, Spec: sticky non-PEM masks for the share log window, Suggestions taken (+1 more)

### Community 390 - "Design"
Cohesion: 0.18
Nodes (10): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions, Risks, Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup (+2 more)

### Community 391 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 392 - "Plan: sticky non-PEM masks for the share log window"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: sticky non-PEM masks for the share log window, Post-merge, Review triage, Rollback (+1 more)

### Community 393 - "Intent: Say "stopped" once a stop that was only accepted is confirmed"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Say "stopped" once a stop that was only accepted is confirmed, Open questions, Problem, Proposed outcome

### Community 394 - "spec/2026-12-12-27-grant-status.md"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 397 - "rfactory-auth.js"
Cohesion: 0.13
Nodes (27): argumentsFor(), DECISIONS, hideToken(), human(), main(), MULTILINE, { parseArgs }, SCOPED (+19 more)

### Community 398 - "Plan: the standup's note failure says when the observer may not see notes"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Plan: the standup's note failure says when the observer may not see notes, Post-merge, Proposed outcome, Review triage (+3 more)

### Community 399 - "Plan: check that a guest sees the shared board (#187)"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: check that a guest sees the shared board (#187), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 400 - "Intent: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: show why a desktop call was refused when the bot transcribes the call itself, Open questions, Problem, Proposed outcome

### Community 401 - "Spec: Approve durable card descriptions from the call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Approve durable card descriptions from the call, Verification

### Community 402 - "Intent: Stop one stage run by asking the bot"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Stop one stage run by asking the bot, Open questions, Problem, Proposed outcome

### Community 403 - "Plan: Publish approved standup notes to Confluence"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Publish approved standup notes to Confluence, Post-merge, Review triage, Rollback, Tests

### Community 404 - "Spec: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Keep the owner and the source on a backlog card made from an approved action item, Verification

### Community 405 - "Design"
Cohesion: 0.14
Nodes (13): A. The bot reports caption readiness (`bot/run.js`), Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design (+5 more)

### Community 406 - "grants.js"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

### Community 407 - "Plan: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.29
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome

### Community 408 - "handleCall"
Cohesion: 0.42
Nodes (9): confluencePageLink(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderConfluence(), button(), renderNote() (+1 more)

### Community 409 - "Plan: PEM eviction carry agrees with the whole window on doubled carriage returns"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: PEM eviction carry agrees with the whole window on doubled carriage returns, Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 410 - "notes-publication.js"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: a quiet partial caption no longer blocks the completed request, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 411 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.18
Nodes (10): Deviations, Done when, Evidence, Plan: Prove the daily prune end to end for Confluence recovery rows, Post-merge, Proposed outcome, Review triage, Rollback (+2 more)

### Community 413 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.20
Nodes (9): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem (+1 more)

### Community 414 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 415 - "k8s-lifecycle.test.js"
Cohesion: 0.20
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 416 - "Plan: choose the coding agent for a build from the call"
Cohesion: 0.18
Nodes (10): Approved decisions, Before step 1, Deviations, Done when, Evidence, Plan: choose the coding agent for a build from the call, Post-merge, Review triage (+2 more)

### Community 417 - "Plan: MCP `meetings`, list a project's recent calls"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: MCP `meetings`, list a project's recent calls, Post-merge, Review triage, Rollback (+1 more)

### Community 418 - "Intent: The standalone standup page uses the chosen brain"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: The standalone standup page uses the chosen brain, Open questions, Problem, Proposed outcome

### Community 419 - "Design"
Cohesion: 0.10
Nodes (20): mapCard(), Approved decisions (copied from the spec, so this plan stands alone), Plan: Review and standup from the board (#28, slice 1), Roles, Rollback, Tests, 10. Intent constraints carried into slice 1, 1. Data comes from four CFactory read tools, all on the existing read key (+12 more)

### Community 420 - "Intent: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Keep the owner and the source on a backlog card made from an approved action item, Open questions, Problem, Proposed outcome

### Community 421 - "Intent: Show what each plan, build and test attempt produced"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show what each plan, build and test attempt produced, Open questions, Problem, Proposed outcome

### Community 422 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, CLI, Design, Documentation, Page, Risks, Spec: The standalone standup page uses the chosen brain, Switch (+2 more)

### Community 423 - "Intent: Standalone highlights through an approved remote OpenAI-compatible brain"
Cohesion: 0.18
Nodes (9): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, { notesHash }, outcomes, RECORD_ERROR, STALE (+1 more)

### Community 424 - "Intent: Revoke stops the builds the grant started"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Revoke stops the builds the grant started, Open questions, Problem, Proposed outcome

### Community 425 - "Intent: Atlassian bindings can be bootstrapped into the cluster"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Atlassian bindings can be bootstrapped into the cluster, Open questions, Problem, Proposed outcome

### Community 426 - "Plan: Let an MCP agent propose an investigation"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Open questions, Plan: Let an MCP agent propose an investigation, Post-merge, Review triage, Rollback (+1 more)

### Community 427 - "portraits"
Cohesion: 0.25
Nodes (8): anchors, file, sha256, file, sha256, portraits, f01, f09

### Community 428 - "Plan: A scripted standup with 5-10 synthetic participants, run and judged by one script"
Cohesion: 0.11
Nodes (18): Decisions (the spec, carried over), Done when, Each turn's end condition, Evidence, Host load, Open questions, Plan: A scripted standup with 5-10 synthetic participants, run and judged by one script, Post-merge (+10 more)

### Community 429 - "Intent: inventory a tenant whose `e2e-*` GitHub repositories are already gone"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: inventory a tenant whose `e2e-*` GitHub repositories are already gone, Open questions, Problem, Proposed outcome

### Community 430 - "Intent: POST /api/call returns the new call's generation"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: POST /api/call returns the new call's generation, Open questions, Problem, Proposed outcome

### Community 431 - "Plan: Show what each plan, build and test attempt produced"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: Show what each plan, build and test attempt produced, Post-merge, Review triage, Rollback (+1 more)

### Community 432 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: MCP agents may propose stopping a stage, Open questions, Problem, Proposed outcome

### Community 433 - "Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script, Open questions, Problem, Proposed outcome

### Community 434 - "Intent: the first question after the bot joins is heard in Meet captions mode"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: Keep the owner and the source on a backlog card made from an approved action item, Post-merge, Review triage, Rollback (+1 more)

### Community 435 - "share.test.js"
Cohesion: 0.08
Nodes (26): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+18 more)

### Community 437 - "Spec: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 438 - "Plan: Stop one stage run by asking the bot"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: Stop one stage run by asking the bot, Post-merge, Review triage, Rollback (+1 more)

### Community 439 - "Plan: say why a spoken card request made no proposal (#196)"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: say why a spoken card request made no proposal (#196), Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 440 - "scoped"
Cohesion: 0.30
Nodes (14): Steps, 4. Web server and page (`web/server.js`, `web/public/app.js`), loadReview(), localTime(), openPage(), run(), scoped(), wireCall() (+6 more)

### Community 441 - "web"
Cohesion: 0.13
Nodes (15): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 442 - "Spec: Let an MCP agent propose a card action"
Cohesion: 0.40
Nodes (4): toSpeech(), assert, test, Steps

### Community 444 - "Spec: POST /api/call returns the new call's generation"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: POST /api/call returns the new call's generation, Verification

### Community 445 - "Plan: Stop one stage run by asking the bot"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 446 - "Intent: Read-only standalone Linear standup"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Read-only standalone Linear standup, Open questions, Problem, Proposed outcome

### Community 447 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 448 - "Intent: Show the linked pull request state when a standup note proposes closing a card"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show the linked pull request state when a standup note proposes closing a card, Open questions, Problem, Proposed outcome

### Community 449 - "Spec: Standalone web standup from one local Git clone"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Design, Inference and presentation, Repository boundary and commands, Risks, Scope and access, Spec: Standalone web standup from one local Git clone, Verification

### Community 450 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 451 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

### Community 453 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Tests

### Community 454 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 455 - "Intent: An action's result stays with the call that asked for it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: An action's result stays with the call that asked for it, Open questions, Problem, Proposed outcome

### Community 456 - "Plan: show the raw caption text the hearing receives, for test projects only"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: show the raw caption text the hearing receives, for test projects only, Post-merge, Review triage, Rollback, Tests

### Community 457 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 458 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 459 - "Plan: Read-only standalone Linear standup"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read-only standalone Linear standup, Post-merge, Review triage, Rollback, Tests

### Community 460 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 461 - "Plan: Revoke stops the builds the grant started"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Revoke stops the builds the grant started, Post-merge, Review triage, Rollback, Tests

### Community 462 - "actions.js"
Cohesion: 0.10
Nodes (17): Alternatives rejected, Design, Risks, Spec: Require elevation for card edits that can start a build, Verification, { agreedCardDescription, closeEvidence }, ELEVATED_ACTIONS, FINAL (+9 more)

### Community 463 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f07

### Community 464 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f08

### Community 465 - "Spec: Linked pull request state as close evidence"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Linked pull request state as close evidence, Verification

### Community 466 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f10

### Community 467 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f11

### Community 468 - "readRows"
Cohesion: 0.20
Nodes (10): parseIssueRef(), Design, Done when, Evidence, Plan: Linked pull request state as close evidence, Post-merge, Review triage, Rollback (+2 more)

### Community 469 - "Intent: show the raw caption text the hearing receives, for test projects only"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: show the raw caption text the hearing receives, for test projects only, Open questions, Problem, Proposed outcome

### Community 470 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f12

### Community 471 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f14

### Community 472 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f15

### Community 473 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f16

### Community 474 - "Avatar portraits"
Cohesion: 0.50
Nodes (3): Avatar portraits, Changes, Provenance

### Community 475 - "Intent: Review and control the Factories from the standup and the bot"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 484 - "Intent: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: see why Meet refuses the call bot, and recover from it, Open questions, Problem, Proposed outcome

### Community 485 - "desktop-ui.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, { loadRoles }, noop, path, test

### Community 486 - "Intent: choose the coding agent for a build from the call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: choose the coding agent for a build from the call, Open questions, Problem, Proposed outcome

### Community 487 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.25
Nodes (8): Deviations, Done when, Evidence, Plan: Voice shortcut "Factory, what's next?" (#111), Post-merge, Review triage, Rollback, Tests

### Community 488 - "Spec: Read-only standalone Linear standup"
Cohesion: 0.29
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read-only standalone Linear standup, Verification

### Community 489 - "Plan: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.29
Nodes (6): Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Tests

### Community 490 - "@modelcontextprotocol/sdk"
Cohesion: 0.33
Nodes (5): @modelcontextprotocol/sdk@1.32.2, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport }, @modelcontextprotocol/sdk

### Community 491 - "Plan: Remote OpenAI-compatible highlight brains with a 0600 key file"
Cohesion: 0.25
Nodes (7): Done when, Evidence, Plan: Remote OpenAI-compatible highlight brains with a 0600 key file, Post-merge, Review triage, Rollback, Tests

### Community 492 - "callevents.js"
Cohesion: 0.29
Nodes (5): filter(), HEARING, LOG_CLASSES, PLAYBACK_RESULTS, STATES

### Community 493 - "Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions, Proposed outcome

### Community 494 - "Intent: Standalone web standup from one local Git clone"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone web standup from one local Git clone, Open questions, Problem, Proposed outcome

### Community 495 - "Intent: removal script and operator runbook for `e2e-*` cleanup"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome

### Community 496 - "Intent: Standalone highlights through an approved remote OpenAI-compatible brain"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Standalone highlights through an approved remote OpenAI-compatible brain, Open questions, Problem, Proposed outcome

### Community 497 - "cap"
Cohesion: 0.20
Nodes (10): investigationApprovalText(), investigationTermsText(), revalidate(), Steps, Steps, Alternatives rejected, Design, Risks (+2 more)

### Community 498 - "Plan: Phase 1a, a text standup in the web UI"
Cohesion: 0.29
Nodes (6): Before step 1 (gates, all needed), Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Phase 1a, a text standup in the web UI, Rollback, Tests

### Community 499 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 500 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.29
Nodes (6): Decisions carried over (approved intent and spec), Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 501 - "Plan: An action's result stays with the call that asked for it"
Cohesion: 0.13
Nodes (19): Deviations, Done when, Evidence, Plan: An action's result stays with the call that asked for it, Post-merge, Review triage, Rollback, Steps (+11 more)

### Community 502 - "Design"
Cohesion: 0.29
Nodes (7): 1. Call session identity and lifecycle (`web/call.js`), 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 3. Pairing code and bot display (`bot/run.js`, `bot/avatar/renderer.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Deferred to later slices, Design

### Community 503 - "Spec: Show what each plan, build and test attempt produced"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Show what each plan, build and test attempt produced, Verification, reviewData()

### Community 504 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 505 - "Intent: Answer "Factory, what's next?" from the project's ready queue"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Answer "Factory, what's next?" from the project's ready queue, Open questions, Problem, Proposed outcome

### Community 506 - "grants.js"
Cohesion: 0.25
Nodes (7): allows(), crypto, SCOPES, assert, crypto, fixture(), test

### Community 507 - "spec/2026-11-17-2-standalone-mode.md"
Cohesion: 0.25
Nodes (4): Alternatives rejected, Risks, Spec: Standalone GitLab standup on the web page (slice S3 of #2), Verification

### Community 508 - "Intent: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone GitLab standup on the web page (slice S3 of #2), Open questions, Problem, Proposed outcome

### Community 509 - "Intent: Publish approved standup notes to Confluence"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Publish approved standup notes to Confluence, Open questions, Problem, Proposed outcome

### Community 510 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.33
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 511 - "Spec: One test-stage watch per project call"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: One test-stage watch per project call, Verification

### Community 512 - "Spec: Let an MCP agent propose a card action"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose a card action, Verification

### Community 513 - "Spec: show why a desktop call was refused when the bot transcribes the call itself"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: show why a desktop call was refused when the bot transcribes the call itself, Verification

### Community 514 - "Spec: Remote OpenAI-compatible highlight brains"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Remote OpenAI-compatible highlight brains, Verification

## Knowledge Gaps
- **38 isolated node(s):** `BEATS`, `PODUID`, `RUNNER_URL`, `VERIFY_CA`, `VERIFY_CERT` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 4168 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `browser.js`, `rfb.js`, `Debug`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 17 inferred relationships involving `makeRedactor()` (e.g. with `redact.js` and `containsNormalisedSecret()`) actually correct?**
  _`makeRedactor()` has 17 INFERRED edges - model-reasoned connections that need verification._
- **What connects `BEATS`, `PODUID`, `RUNNER_URL` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `makeRedactor()` connect `makeRedactor` to `test/call.test.js`, `cfactory-write.js`, `Plan: Refuse a spoken request that carries a wrapped credential`, `redact.js`, `server.js`, `core/test/notes.test.js`, `cfactory-write.test.js`, `cfactory.js`, `lookups.test.js`, `rfactory-notes.test.js`, `rfactory.test.js`, `core/test/actions.test.js`, `e2e-inventory.js`, `spike hello-call.test.js`, `ref_node_fs`, `scoped`, `Plan: Linked pull request state as close evidence`, `Plan: `e2e-*` cleanup, first slice: the read-only inventory script`, `e2e-remove.js`, `logSafeWindow`, `scope.test.js`, `cli.test.js`, `gemini.test.js`, `bot run()`, `rfactory-meetings.test.js`, `mapCard`, `gateway.test.js`, `deflator.js`, `cfactory.test.js`, `Intent: removal script and operator runbook for `e2e-*` cleanup`, `Plan: Phase 1a, a text standup in the web UI`, `resolveListen`, `loadScope`, `Intent: Standalone GitLab standup on the web page (slice S3 of #2)`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08712121212121213 - nodes in this community are weakly interconnected._
- **Why does `portraits` connect `portraits` to `web/call.js`, `anchors`, `scope.test.js`, `anchors`, `anchors`, `anchors`, `anchors`, `anchors`, `anchors`, `anchors`, `spike hello-call.test.js`, `anchors`, `anchors`, `anchors`, `anchors`, `loadScope`, `eyes`, `mesh`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._