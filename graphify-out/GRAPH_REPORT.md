# Graph Report - 57-w14  (2026-12-25)

## Corpus Check
- 641 files · ~1,105,852 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: (none) 11, .nix 6, .graphql 1)

## Summary
- 7796 nodes · 13104 edges · 507 communities (472 shown, 35 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 1800 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b28b3441`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- verify lib.sh
- app.test.js
- hearing.js
- test/call.test.js
- checkFactsDetailed
- shell-browser.test.js
- rfb.js
- createLifecycle
- ref_node_crypto
- cfactory-write.js
- local-git.js
- rfactory-meetings.test.js
- podSelector
- redact.js
- demo
- agent-tools.js
- e2e-inventory.test.js
- browser.js
- Plan: Send no investigation request after the call ended
- RFB
- server.test.js
- makeRedactor
- claude-cli.test.js
- Profiles
- server.js
- agents.test.js
- Steps
- containers
- rules
- cfactory-write.test.js
- e2e-remove.test.js
- Steps
- makeRedactor
- claude-cli.test.js
- containers
- destination.js
- lookups.test.js
- rfactory-standup.js
- stt-bridge.test.js
- web/notes.js
- rfactory-notes.test.js
- Design
- verify.test.js
- rfactory.test.js
- boundary.test.js
- startup-timing.test.js
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
- verify net.sh
- verify profiles.sh
- isLive
- e2e-inventory.js
- spike hello-call.test.js
- app.js
- claude-cli.js
- note
- ._updateClip
- proxy.js
- protocol.js
- runner.test.js
- schedule.test.js
- vnc.test.js
- HextileDecoder
- k8s-policy.js
- web/package.json
- agent-endpoint.js
- Plan: Release the speech queue when a lookup cue is cancelled
- avatar-state.test.js
- Design
- investigations.test.js
- verify/standup.test.js
- rfactory-auth.js
- Design
- createCallManager
- bot bot/package.json
- Plan: the bot hears a short request in audio, and a boot failure logs its reason
- createPublications
- cli.test.js
- verify/standup.js
- Plan: see why Meet refuses the call bot, and recover from it
- createShareManager
- vm-call.js
- Design
- spike spike/package.json
- protocol.test.js
- test run.test.js
- el
- github-web.test.js
- core/package.json
- Keyboard
- bot run()
- loadActions
- ._handleMouse
- rfactory-client.js
- desktop desktop/package.json
- createNotesManager
- Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`
- Spec: an approved, read-only Claude investigation from the call
- Design
- test/standup.test.js
- deflate.js
- gateway.test.js
- k3d k14-env.sh
- verify handover.sh
- Intent: project-aware calls
- createActionManager
- cfactory.test.js
- verify lifecycle.sh
- Design
- Plan: a partial caption "stop" no longer ends the call at once (#197)
- Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing)
- k3d gate.sh
- Websock
- Design
- refresh.js
- web/test/actions.test.js
- steps
- lifecycle.js
- ref_node_child_process
- providers
- Intent: call the bot "Factory"
- wireProjectCall
- des.js
- createHearing
- verify e2e.sh
- inflate.js
- k11.sh
- k3d mk-tls.sh
- logging.js
- verify liveview.sh
- spec
- Design
- spec
- shares.test.js
- linear.js
- Display
- web/test/notes.test.js
- createMeetings
- jira.test.js
- agent-endpoint.test.js
- createCfactorySource
- trees.js
- steps
- verify share.sh
- k3d prep.sh
- verify capacity.sh
- verify secrets.sh
- deploy check-image.sh
- k3d import-images.sh
- gemini.test.js
- guard guard/package.json
- proxy proxy/package.json
- spike run.sh
- Plan: Give every Factory meeting a project workspace
- Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled
- checkFacts
- check-egress.test.sh
- DESCBCCipher
- Spec: call the bot "Factory"
- review.js
- Plan: `rfactory meetings`, list a project's recent calls from the CLI
- readiness.sh
- takeInventory
- agent-tools.test.js
- desktop-routes.js
- refuseKeyEnv
- with
- Plan: Say "stopped" once a stop that was only accepted is confirmed
- Plan: remove a card created from a call through RFactory (#188)
- teams-tap-spike.js
- Design
- Intent: clean up the `e2e-*` test repositories (GitHub and CFactory)
- hearing.js
- Intent: run a Claude terminal from the call, and show it
- effects.js
- name
- Intent: run RFactory in the factory cluster like the other Factory services
- Design
- ref_node_fs
- Intent: A face for the bot that talks when it speaks
- live-view.test.js
- Intent: an MCP server for agents, slice A: read RFactory with a read key
- tts.test.js
- Intent: Meeting agent Phase 3, act on the Factories from the call
- meeting-browser.test.js
- Intent: Meeting agent Phase 1b, a voice standup in Google Meet
- Plan: Revoke stops the builds the grant started
- bootstrap-secrets.test.sh
- liveview.js
- Intent: Meeting agent web app for the Factories
- Design
- Intent: Agent workspace, a disposable desktop per call
- Intent: Meeting agent Phase 1a, a text standup in the web UI
- Third-party notices
- Spec: the bot hears the call itself (its own speech-to-text)
- index.js
- TightDecoder
- Plan: cleanup day for the p620 RFactory pod leftovers
- reaper.test.js
- theme.js
- agent/call.js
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
- Standalone mode S1: end-to-end results (#2 step 10)
- Plan: MCP `meetings`, list a project's recent calls
- Intent: the call Chrome runs with its sandbox on, so Meet admits the bot
- ref_node_assert
- spec
- hard
- ports
- ZRLEDecoder
- rbac.yaml
- Role rfactory-runner
- Design
- createGrantManager
- spec
- steps
- Service rfactory-proxy
- Deployment rfactory-runner
- Plan: #57 overlap and interruption turns, and close-out of the standup test
- Intent: the bot hears in audio mode, and joins Meet on the first try
- spec/2026-11-17-2-standalone-mode.md
- getCard
- Plan: Require elevation for card edits that can start a build
- items.test.js
- confirmStop
- live-view.test.js
- gitlab.test.js
- Intent: remove a card created from a call through RFactory
- Plan: Linked pull request state as close evidence
- fill_window
- cfactory.js
- Design
- Intent: one live test call with 5-10 team members talking to Factory
- Spec: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: Share one selected Factory card after approval
- Plan: Standalone web standup from one local Git clone
- Plan: Let an MCP agent propose a card action
- review.test.js
- How the bot hears
- core/test/actions.test.js
- Plan: Count quoted sentences in spoken answers
- Intent: a user guide and a feature list for RFactory
- loadScope
- Plan: captions demo card and leave turns (#202)
- Plan: Measure and test one desktop boot saving
- Spec: Phase 0, the Linux call test
- Plan: signed-in CLI decisions
- a
- Plan: `rfactory investigations <id> --follow`
- Design
- containers
- projectId
- Cursor
- meeting.js
- Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest
- Plan: Approve durable card descriptions from the call
- net.js
- `e2e-*` cleanup operator runbook
- containers
- Design
- Plan: `rfactory notes`, list a project's call notes from the CLI
- Plan: run RFactory in the factory cluster
- k14 results: agent workspace desktops on k3d with KubeVirt
- Plan: Stop one stage run by asking the bot
- investigations.js
- Plan: Recover complete commands and dismiss the captions dialog in Meet
- Desktop VMs on the k3d factory cluster
- createConfluencePublications
- Design
- desktop-startup-timing.md
- Multi-participant live test
- Intent: the bot hears the call itself (its own speech-to-text)
- Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner
- Plan: Per-call choice of Claude or OpenAI
- Spec: Choose Claude or OpenAI for read-only answers in a call
- Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download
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
- redact.test.js
- Design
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
- Plan: Read the current call's elevation grant over MCP
- Plan: "show us the issue list" shares the board (#186)
- renderNotes
- Plan: Atlassian bindings can be bootstrapped into the cluster
- jira-write.test.js
- Design
- Plan: one live test call with 5-10 team members talking to Factory
- e2e-remove.js
- Intent: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Give every Factory meeting a project workspace
- redact.test.js
- Intent: Probe Keycloak JWKS reachability from the RFactory pod
- Spec: `rfactory` CLI, slice A: sign in, read, join and leave
- logSafeWindow
- client.js
- Intent: Reduce the wait for the desktop bot to enter Meet
- Spec: Clear the RFactory web release gate for the Meet captions fixes
- Intent: Let an MCP agent list a project's recent calls
- Intent: run the desktop runner and guest from main
- createClient
- RSAAESAuthenticationState
- desktop-ui.test.js
- Intent: decide on existing proposals from the signed-in CLI
- Steps
- Plan: Show Factory's readiness on the project call page
- ref_node_net
- Deployment rfactory-proxy
- spoken
- Intent: Turn standup follow-ups into approved Jira changes
- createInvestigationManager
- metadata
- Intent: Release the speech queue when a lookup cue is cancelled
- Design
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
- ref_node_assert
- namespace.yaml
- metadata
- roleRef
- subjects
- promote
- meta
- lifecycle.js
- signin.sh
- scoped
- Spec: RFactory README and feature list (slice 1)
- Plan: finish the "Factory" rename and stop false wakes at a caption block start
- refuseKeyEnv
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
- project
- md5.js
- Design
- Design
- Spec: Establish a desktop startup latency baseline
- Plan: sticky non-PEM masks for the share log window
- Intent: Say "stopped" once a stop that was only accepted is confirmed
- spec/2026-12-12-27-grant-status.md
- Spec: Test whether preloading launcher images brings admission forward
- Spec: rebuild and pin the runner and guest images
- Plan: the call Chrome runs with its sandbox on, so Meet admits the bot
- Plan: the standup's note failure says when the observer may not see notes
- Plan: check that a guest sees the shared board (#187)
- Intent: show why a desktop call was refused when the bot transcribes the call itself
- Spec: Approve durable card descriptions from the call
- Intent: Stop one stage run by asking the bot
- Plan: Publish approved standup notes to Confluence
- Spec: Keep the owner and the source on a backlog card made from an approved action item
- Design
- Spec: Let an MCP agent list a project's recent calls
- Intent: standup notes: record what is agreed, turn it into cards, publish the notes
- containsSpokenCredential
- Plan: PEM eviction carry agrees with the whole window on doubled carriage returns
- Plan: a quiet partial caption no longer blocks the completed request
- Plan: Prove the daily prune end to end for Confluence recovery rows
- AESEAXCipher
- Plan: show the raw caption text the hearing receives, for test projects only
- eyes
- k8s-lifecycle.test.js
- Plan: choose the coding agent for a build from the call
- Spec: Gemini as a third answer provider in a call
- Intent: The standalone standup page uses the chosen brain
- Spec: Show what each plan, build and test attempt produced
- Intent: Keep the owner and the source on a backlog card made from an approved action item
- Intent: Show what each plan, build and test attempt produced
- Guest
- notes-publication.js
- Intent: Revoke stops the builds the grant started
- Intent: Atlassian bindings can be bootstrapped into the cluster
- Plan: Let an MCP agent propose an investigation
- portraits
- Plan: A scripted standup with 5-10 synthetic participants, run and judged by one script
- Intent: inventory a tenant whose `e2e-*` GitHub repositories are already gone
- Intent: POST /api/call returns the new call's generation
- Plan: Show what each plan, build and test attempt produced
- Intent: MCP agents may propose stopping a stage
- Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script
- Plan: Keep the owner and the source on a backlog card made from an approved action item
- share.test.js
- LegacyCrypto
- source-guard.test.js
- Intent: Standalone mode, without the Factories
- Intent: Publish approved standup notes to Confluence
- Plan: `rfactory` CLI, slice A: sign in, read, join and leave
- web
- Spec: Let an MCP agent propose a card action
- crypto.js
- Spec: POST /api/call returns the new call's generation
- Plan: project-aware calls, slice B (writes for every project)
- Plan: Publish approved standup notes through a pull request
- mesh
- Intent: Show the linked pull request state when a standup note proposes closing a card
- Plan: in-call agents, slice 1: live read-only lookups
- move
- spec/2026-11-17-2-standalone-mode.md
- Node
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- anchors
- Intent: An action's result stays with the call that asked for it
- web/notes.js
- anchors
- anchors
- Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer
- anchors
- readRows
- actions.js
- anchors
- anchors
- Spec: Linked pull request state as close evidence
- anchors
- anchors
- callevents.js
- Intent: show the raw caption text the hearing receives, for test projects only
- anchors
- anchors
- anchors
- anchors
- Avatar portraits
- Spec: RFactory README and feature list (slice 1)
- Buf16
- Buf32
- Buf8
- deflateInfo
- inflateInfo
- join
- desktop-ui.test.js
- Intent: choose the coding agent for a build from the call
- Plan: the bot hears the call itself (its own speech-to-text)
- @modelcontextprotocol/sdk
- openai-compat.js
- checkClaudeHome
- Intent: Standalone web standup from one local Git clone
- Design
- Intent: Standalone highlights through an approved remote OpenAI-compatible brain
- Plan: an approved, read-only Claude investigation from the call (RFactory side)
- createApp
- Spec: a read-only standup from one Jira project, on the page (first slice of #59)
- Plan: An action's result stays with the call that asked for it
- spec/2026-12-12-27-grant-status.md
- Spec: Standalone GitLab standup on the web page (slice S3 of #2)
- Spec: Publish approved standup notes to Confluence
- Plan: Voice shortcut "Factory, what's next?" (#111)
- Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence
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
- `When a turn fails` --references--> `turns()`  [INFERRED]
  plan/2026-12-23-57-synthetic-standup.md → desktop/verify/standup.js
- `When a turn fails` --references--> `turns()`  [INFERRED]
  spec/2026-12-23-57-synthetic-standup.md → desktop/verify/standup.js
- `Deviations` --references--> `evaluate()`  [INFERRED]
  plan/2026-12-24-188-card-delete.md → desktop/verify/standup.js
- `Design` --references--> `evaluate()`  [INFERRED]
  plan/2026-12-24-190-captions-judge.md → desktop/verify/standup.js
- `Review triage` --references--> `evaluate()`  [INFERRED]
  plan/2026-12-25-57-standup-live.md → desktop/verify/standup.js

## Import Cycles
- 2-file cycle: `core/src/share/board.js -> core/src/sources/cfactory.js -> core/src/share/board.js`

## Communities (507 total, 35 thin omitted)

### Community 0 - "verify lib.sh"
Cohesion: 0.07
Nodes (53): act(), admin(), api(), api_up(), approver(), as_pod_user(), ask(), beat() (+45 more)

### Community 1 - "app.test.js"
Cohesion: 0.08
Nodes (14): renderFooter(), sourceUrl(), actionShim(), ALPHA, assert, base, BETA, Node (+6 more)

### Community 2 - "hearing.js"
Cohesion: 0.12
Nodes (15): BARE_ACTION, BARE_SHARE, CAPTION_WAKE, DISPLAY, FCT_KEY, NOTE, NOTES, SELF_NAMES (+7 more)

### Community 3 - "test/call.test.js"
Cohesion: 0.05
Nodes (20): assert, audio(), CAPTURE_SCOPE, captureBinding, CLAUDE_CHOICE, deferred(), { EventEmitter }, fakeManager() (+12 more)

### Community 4 - "checkFactsDetailed"
Cohesion: 0.07
Nodes (42): guestHelper(), checkFactsDetailed(), join(), Affected users and systems, Constraints, Decisions (2026-11-28), Intent: Captions mode robustness for repository names, card keys, wake words, and Meet dialogs, Open questions (+34 more)

### Community 5 - "shell-browser.test.js"
Cohesion: 0.15
Nodes (6): assert, { chromium }, { loadRoles }, { makeRedactor }, { spawnSync }, test

### Community 6 - "rfb.js"
Cohesion: 0.04
Nodes (14): CopyRectDecoder, HextileDecoder, JPEGDecoder, RawDecoder, RREDecoder, Deflator, encodings, clientCutText() (+6 more)

### Community 7 - "createLifecycle"
Cohesion: 0.10
Nodes (35): findVeth(), createLifecycle(), accept(), action(), allowAccept(), attachAgent(), boot(), callAttach() (+27 more)

### Community 8 - "ref_node_crypto"
Cohesion: 0.08
Nodes (25): Alternatives rejected, Audio cache, Capability gaps for the lead to file, Cleanup, Decisions during a turn, Design, Deviations, Done when (+17 more)

### Community 9 - "cfactory-write.js"
Cohesion: 0.09
Nodes (25): authenticatedClient(), getClient(), invoke(), { Client }, createCfactoryNotesPublication(), createCfactoryWriter(), { createHash }, createNotesPublicationSink() (+17 more)

### Community 10 - "local-git.js"
Cohesion: 0.20
Nodes (14): check(), collect(), commands(), cp, createLocalGitSource(), fixed, fs, layout() (+6 more)

### Community 11 - "rfactory-meetings.test.js"
Cohesion: 0.22
Nodes (11): crypto, FILE, fs, main(), net, parseCidrs(), path, refresh() (+3 more)

### Community 12 - "podSelector"
Cohesion: 0.05
Nodes (62): NetworkPolicy rfactory-default-deny, NetworkPolicy rfactory-runner-guest-channels, NetworkPolicy rfactory-runner-api, NetworkPolicy rfactory-runner-egress-guard, NetworkPolicy rfactory-api-egress, NetworkPolicy rfactory-proxy-ingress, NetworkPolicy rfactory-proxy-egress-public, NetworkPolicy rfactory-runner-egress-media-probe (+54 more)

### Community 13 - "redact.js"
Cohesion: 0.10
Nodes (28): JOINED_RULES, jwtSpans(), KEY_VALUE_AT, keyValueAt(), keyValueMatch(), keyValueSpans(), legacyPemSpans(), LINEAR_BODY (+20 more)

### Community 14 - "demo"
Cohesion: 0.15
Nodes (18): decision(), demo(), share(), decisionsOf(), Steps, Steps, Design, Deviations (+10 more)

### Community 15 - "agent-tools.js"
Cohesion: 0.13
Nodes (17): actionVisible(), action, atom(), baseNames, invoke(), descriptions, freshness, investigation (+9 more)

### Community 16 - "e2e-inventory.test.js"
Cohesion: 0.12
Nodes (23): assert, clone(), endpointsOf(), { EventEmitter }, fixture(), fs, ghFake(), ghRow() (+15 more)

### Community 17 - "browser.js"
Cohesion: 0.10
Nodes (22): clearInterval(), createK8s(), fs, clientStatus(), createHandler(), createUpgrade(), crypto, dgram (+14 more)

### Community 18 - "Plan: Send no investigation request after the call ended"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Open questions, Plan: Send no investigation request after the call ended, Post-merge, Review triage, Rollback (+1 more)

### Community 19 - "RFB"
Cohesion: 0.13
Nodes (3): Debug(), Warn(), decodeUTF8()

### Community 20 - "server.test.js"
Cohesion: 0.05
Nodes (29): assert, boardData, fakeBrain, fs, GH_KEYS, ghItems, highlightFixture(), http (+21 more)

### Community 21 - "makeRedactor"
Cohesion: 0.15
Nodes (11): agents, assert, { Client }, fake, http, names, request(), rpc() (+3 more)

### Community 22 - "claude-cli.test.js"
Cohesion: 0.14
Nodes (22): createClaudeBrain(), answerTurn(), checkDestination(), lookupTurn(), note(), propose(), run(), stop() (+14 more)

### Community 24 - "server.js"
Cohesion: 0.06
Nodes (77): mapJira(), inScope(), ctx(), Steps, Steps, Deviations, Steps, C5. Tools and wrapper (`web/agent-tools.js`) (+69 more)

### Community 25 - "agents.test.js"
Cohesion: 0.07
Nodes (30): agentClient(), agents, answer(), assert, cards, { Client }, compose(), create (+22 more)

### Community 26 - "Steps"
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
Cohesion: 0.15
Nodes (13): assert, { EventEmitter }, fs, makeGoneWorld(), makeHarness(), makeWorld(), nodePath, os (+5 more)

### Community 31 - "Steps"
Cohesion: 0.20
Nodes (4): ZlibDecoder, ZRLEDecoder, Inflate, ZStream()

### Community 32 - "makeRedactor"
Cohesion: 0.13
Nodes (15): makeRedactor(), assert, http, item, json(), picked(), remote(), setup() (+7 more)

### Community 33 - "claude-cli.test.js"
Cohesion: 0.13
Nodes (14): assert, { execFileSync, spawn, spawnSync }, fs, k8s(), { once }, os, path, pod() (+6 more)

### Community 34 - "containers"
Cohesion: 0.06
Nodes (34): apiVersion, env, image, imagePullPolicy, name, resources, securityContext, kind (+26 more)

### Community 36 - "lookups.test.js"
Cohesion: 0.09
Nodes (17): cap(), collect(), walk(), createLookups(), FACTORY, GITHUB, JIRA, specs (+9 more)

### Community 37 - "rfactory-standup.js"
Cohesion: 0.07
Nodes (43): count(), fs, main(), path, ageOf(), approveClaude(), causes(), destinationLine() (+35 more)

### Community 38 - "stt-bridge.test.js"
Cohesion: 0.07
Nodes (16): installSttBridge(), assert, event(), fs, path, RTCRtpReceiver, RTCRtpSender, setup() (+8 more)

### Community 39 - "web/notes.js"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Propose a backlog card from an approved standup action item, Verification

### Community 40 - "rfactory-notes.test.js"
Cohesion: 0.10
Nodes (21): ALPHA, assert, BETA, BIN, { execFile }, execute, fs, http (+13 more)

### Community 41 - "Design"
Cohesion: 0.14
Nodes (13): 1. Call session identity and lifecycle (`web/call.js`), 2. Meeting schedule registry (`web/schedule.js`, `web/server.js`), 3. Pairing code and bot display (`bot/run.js`, `bot/avatar/renderer.js`), 4. Grant manager (`web/grants.js`), 5. HTTP routes, CSRF check, and UI (`web/server.js`, `web/public/app.js`, `web/public/index.html`, `web/Containerfile`), Alternatives rejected, Decisions (2026-11-28), Deferred to later slices (+5 more)

### Community 42 - "verify.test.js"
Cohesion: 0.06
Nodes (23): assert, CHECKS, demoEnv, FakeWorker, fixtureDir(), fs, guardRun(), http (+15 more)

### Community 43 - "rfactory.test.js"
Cohesion: 0.10
Nodes (22): app(), assert, BIN, cli(), run(), start(), { createRequire }, { execFile, spawn } (+14 more)

### Community 44 - "boundary.test.js"
Cohesion: 0.11
Nodes (10): assert, { createCfactorySource }, { EventEmitter }, fs, { loadRoles }, { makeRedactor }, os, path (+2 more)

### Community 45 - "startup-timing.test.js"
Cohesion: 0.12
Nodes (13): ADMISSION, BROWSER, CACHE, CAPTURE_ERRORS, ENDINGS, fs, KUBE, { performance } (+5 more)

### Community 46 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.14
Nodes (15): assert, dir, fs, path, policies, probeCidrs(), test, firstHost() (+7 more)

### Community 47 - "verify net.sh"
Cohesion: 0.16
Nodes (18): BP, connect(), deadline_left(), hello(), last_growth(), mk_target(), mkp(), NIP (+10 more)

### Community 48 - "verify profiles.sh"
Cohesion: 0.25
Nodes (18): app_restore(), app_sync(), argo_app(), attach(), ciphertext(), cm_field(), errmatch(), extra_cleanup() (+10 more)

### Community 49 - "isLive"
Cohesion: 0.15
Nodes (16): isLive(), renewLease(), Affected users and systems, Constraints, Intent: Send no investigation request after the call ended, Open questions, Problem, Proposed outcome (+8 more)

### Community 50 - "e2e-inventory.js"
Cohesion: 0.15
Nodes (29): build(), canon(), code(), codes(), { createHash }, factoryObservations(), facts(), fail() (+21 more)

### Community 51 - "spike hello-call.test.js"
Cohesion: 0.09
Nodes (19): { CALL_EVENTS }, crypto, fs, os, path, { SpeechGate: LibraryGate, MIN_SPEECH_RATIO }, TERMINAL, Steps (+11 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (34): ACTION_HEADERS, decided(), decideInvestigation(), grantRefresh, handleInvestigation(), INVESTIGATION_LIVE, investigationStateText(), investigationStoreOf() (+26 more)

### Community 53 - "claude-cli.js"
Cohesion: 0.15
Nodes (17): crypto, { hashPayload }, approve(), assert, binding, callOf(), cardCall(), { loadRoles } (+9 more)

### Community 54 - "note"
Cohesion: 0.30
Nodes (21): createInvestigationManager(), announce(), clearLiveTimers(), closeLog(), findRun(), finish(), goRunning(), note() (+13 more)

### Community 55 - "._updateClip"
Cohesion: 0.07
Nodes (3): RFB, clientToElement(), Info()

### Community 56 - "proxy.js"
Cohesion: 0.06
Nodes (43): addressBits(), BASE_PROTECTED, checkedAddresses(), createApi(), createProxy(), addresses(), answerDns(), entryFor() (+35 more)

### Community 57 - "protocol.js"
Cohesion: 0.18
Nodes (22): board(), boolean(), card(), cardRow(), columns, count(), exact(), hosts() (+14 more)

### Community 58 - "runner.test.js"
Cohesion: 0.10
Nodes (19): agentSetup(), assert, baseConfig(), cardFrame(), { EventEmitter }, fakeClock(), fs, http (+11 more)

### Community 59 - "schedule.test.js"
Cohesion: 0.14
Nodes (15): { createHash, randomUUID }, createScheduleRegistry(), add(), list(), remove(), save(), fs, path (+7 more)

### Community 60 - "vnc.test.js"
Cohesion: 0.13
Nodes (16): bridgeViewOnly(), createFilter(), assert, { Duplex }, fbReq, run(), session, setEnc (+8 more)

### Community 61 - "HextileDecoder"
Cohesion: 0.16
Nodes (20): hashLink(), bindingFor(), captureCall(), cardMeeting(), endCall(), fakeClock(), finishSpeech(), flush() (+12 more)

### Community 62 - "k8s-policy.js"
Cohesion: 0.21
Nodes (13): BASE_PROTECTED, block(), buildPolicy(), contains(), ipNumber(), net, portRules(), required() (+5 more)

### Community 63 - "web/package.json"
Cohesion: 0.13
Nodes (16): jose, dependencies, jose@6.2.17, @rfactory/core@file:../core, devDependencies, playwright-core@1.65.1, engines, node (+8 more)

### Community 64 - "agent-endpoint.js"
Cohesion: 0.19
Nodes (14): BAD, createAgentEndpoint(), find(), handle(), valid(), { createHash, timingSafeEqual }, digest(), errorResult() (+6 more)

### Community 65 - "Plan: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.18
Nodes (9): Deviations, Done when, Evidence, Plan: Release the speech queue when a lookup cue is cancelled, Post-merge, Review triage, Rollback, Steps (+1 more)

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
Cohesion: 0.08
Nodes (28): meetingAccess(), act(), action, actionHash, answer, asked(), assert, at() (+20 more)

### Community 70 - "rfactory-auth.js"
Cohesion: 0.12
Nodes (26): DECISIONS, hideToken(), main(), MULTILINE, { parseArgs }, SCOPED, USAGE, writeOutput() (+18 more)

### Community 71 - "Design"
Cohesion: 0.14
Nodes (13): 1. The inventory script (read-only), 2. The two gates, 3. The removal procedure (the owner runs it), Alternatives rejected, Approval (2026-11-27), Decisions carried from the approved intent, Design, First slice and what is deferred (+5 more)

### Community 72 - "createCallManager"
Cohesion: 0.11
Nodes (48): runner(), Deviations from the spec (for approval with this plan), Steps, Steps, Design, createCallManager(), addressed(), announceProvider() (+40 more)

### Community 73 - "bot bot/package.json"
Cohesion: 0.16
Nodes (13): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, engines, node, playwright-core, @vibeconferencing/calls, license (+5 more)

### Community 74 - "Plan: the bot hears a short request in audio, and a boot failure logs its reason"
Cohesion: 0.13
Nodes (13): SpeechGate, Captions vs own transcription, Deviations, Done when, Evidence, Plan: the bot hears a short request in audio, and a boot failure logs its reason, Post-merge, Proposed outcome (+5 more)

### Community 75 - "createPublications"
Cohesion: 0.33
Nodes (16): createPublications(), blocked(), canRead(), confirm(), current(), destination(), eligible(), list() (+8 more)

### Community 76 - "cli.test.js"
Cohesion: 0.10
Nodes (13): assert, CLI, dir, env, { EventEmitter }, { execFile }, fs, http (+5 more)

### Community 77 - "verify/standup.js"
Cohesion: 0.09
Nodes (44): actionOf(), answerKinds, cardFlow(), COMMON, content(), decide(), defaultWaits, demoLines (+36 more)

### Community 78 - "Plan: see why Meet refuses the call bot, and recover from it"
Cohesion: 0.13
Nodes (13): addInitScript(), Decisions (approved intent and spec), Deviations, Plan: see why Meet refuses the call bot, and recover from it, Rollback, Steps, Tests, Decisions (+5 more)

### Community 79 - "createShareManager"
Cohesion: 0.24
Nodes (27): createShareManager(), appendMetadata(), approvalText(), approve(), authorizeCard(), cleanup(), close(), emit() (+19 more)

### Community 80 - "vm-call.js"
Cohesion: 0.10
Nodes (21): Deviations, Done when, Evidence, Open questions, Plan: show why a desktop call was refused when the bot transcribes the call itself, Review triage, Rollback, Steps (+13 more)

### Community 81 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Exposure, Facts this rests on (checked on p620, 2026-11-18), Lifecycle, Live view, Network (replaces the approved "Network" section), Profiles (+5 more)

### Community 82 - "spike spike/package.json"
Cohesion: 0.18
Nodes (12): dependencies, playwright-core@1.65.1, @vibeconferencing/calls@0.1.0-alpha.3, playwright-core, @vibeconferencing/calls, license, name, private (+4 more)

### Community 83 - "protocol.test.js"
Cohesion: 0.10
Nodes (12): wireRoundTrip(), createDecoder(), assert, fs, net, os, path, { test } (+4 more)

### Community 84 - "test run.test.js"
Cohesion: 0.08
Nodes (13): assert, audioJoined(), { chromium }, { EventEmitter }, fs, joined(), { PassThrough }, path (+5 more)

### Community 85 - "el"
Cohesion: 0.24
Nodes (15): ago(), clear(), clock(), day(), el(), fill(), loadMeetings(), loadReviewCard() (+7 more)

### Community 86 - "github-web.test.js"
Cohesion: 0.04
Nodes (47): { Client }, connect(), call(), fetchScope(), getItem(), itemActivity(), paged(), { execFile } (+39 more)

### Community 87 - "core/package.json"
Cohesion: 0.13
Nodes (16): bin, rfactory, dependencies, openai@7.57.0, devDependencies, graphql@16.15.0, engines, node (+8 more)

### Community 88 - "Keyboard"
Cohesion: 0.05
Nodes (21): DOMKeyTable, Keyboard, codepoints, lookup(), getKey(), getKeycode(), getKeysym(), dragThreshold (+13 more)

### Community 89 - "bot run()"
Cohesion: 0.14
Nodes (32): run(), abandon(), afterJoin(), discardOpen(), idleAvatar(), joinAudio(), newGate(), onAudio() (+24 more)

### Community 90 - "loadActions"
Cohesion: 0.35
Nodes (11): Steps, decide(), handleAction(), jiraOperation(), loadActions(), loadPanels(), renderAction(), renderActions() (+3 more)

### Community 91 - "._handleMouse"
Cohesion: 0.08
Nodes (28): loadRoles(), has(), rolesOf(), assert, BIN, { execFile }, execute, fs (+20 more)

### Community 92 - "rfactory-client.js"
Cohesion: 0.12
Nodes (14): action, events, FINAL_STATES, item, LIVE_STATES, meeting, noteSet, readEvent() (+6 more)

### Community 93 - "desktop desktop/package.json"
Cohesion: 0.20
Nodes (10): dependencies, playwright-core@1.65.1, engines, node, playwright-core, name, private, scripts (+2 more)

### Community 94 - "createNotesManager"
Cohesion: 0.19
Nodes (24): Steps, Design, createNotesManager(), approvalHash(), approve(), approvedSource(), awaiting(), discard() (+16 more)

### Community 95 - "Plan: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`"
Cohesion: 0.14
Nodes (14): Affected users and systems, Constraints, Intent: Elevated calls, slice 2 — require a `branch-write` grant for `code_card` and `run_card`, Open questions, Problem, Proposed outcome, Done when, Evidence (+6 more)

### Community 96 - "Spec: an approved, read-only Claude investigation from the call"
Cohesion: 0.18
Nodes (10): 1. AIFactory: an `investigate` run kind (AIFactory repository, its own issue), 2. CFactory: an `investigate` action (CFactory repository, its own issue), 3. RFactory: hearing, approval, the shared log, the spoken result, Alternatives rejected, Design, Findings this design rests on (checked 2026-11-19), Order and dependencies, Risks (+2 more)

### Community 97 - "Design"
Cohesion: 0.13
Nodes (14): Alternatives rejected, Claude login: the shared `factory-cli-creds`, like CFactory, Design, Images: built, signed and promoted by CI, like CFactory, One pod, as today, Order and cutover, Owner decisions (proposed defaults), Pod security (+6 more)

### Community 98 - "test/standup.test.js"
Cohesion: 0.07
Nodes (38): toSpeech(), mapCard(), buildStandup(), freshnessNote(), speakNextCards(), speakStandupHeadline(), assert, build() (+30 more)

### Community 99 - "deflate.js"
Cohesion: 0.08
Nodes (32): deflate(), deflateEnd(), deflateInit(), deflateInit2(), deflateReset(), deflateResetKeep(), deflateSetDictionary(), DeflateState() (+24 more)

### Community 100 - "gateway.test.js"
Cohesion: 0.05
Nodes (36): ACTIONS, createSessions(), approveShare(), check(), get(), grant(), revoke(), origin() (+28 more)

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
Nodes (31): 3. Call and server wiring (`web/call.js`, `web/server.js`), busy(), createActionManager(), approve(), refuseElevation(), checkElevation(), detachCallEntries(), elevationLost() (+23 more)

### Community 105 - "cfactory.test.js"
Cohesion: 0.09
Nodes (15): assert, attempts, boardClient(), callTool(), invReplies(), invWith(), reply(), reviewWork() (+7 more)

### Community 106 - "verify lifecycle.sh"
Cohesion: 0.42
Nodes (7): case_hold(), egress_cut(), fresh(), hold(), settled(), lifecycle.sh script, watch_end()

### Community 107 - "Design"
Cohesion: 0.17
Nodes (11): Alternatives rejected, Bounded run time, Decisions on the intent's open questions (proposed), Design, Find first, replace once (`core/src/redact.js` `logSafeWindow`), PEM flag across polls (`web/shares.js:49-51`), PEM marker scanner, Risks (+3 more)

### Community 108 - "Plan: a partial caption "stop" no longer ends the call at once (#197)"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: a partial caption "stop" no longer ends the call at once (#197), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 109 - "Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing)"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: survive Meet's lost first caption word (captions wake rule, docs, harness phrasing), Post-merge, Proposed outcome, Review triage (+4 more)

### Community 110 - "k3d gate.sh"
Cohesion: 0.25
Nodes (7): RUNNER_URL, gate.sh script, VERIFY_CA, VERIFY_CERT, VERIFY_KEY, VERIFY_NODE_CLI, VERIFY_PROBE_IMAGE

### Community 112 - "Design"
Cohesion: 0.14
Nodes (13): Allowlist (`core/src/actions/allowlist.js`), Alternatives rejected, Approval text (O3), Brain prompt (`core/src/brains/claude-action-system-prompt.txt`), Design, Grant rule, Hearing the request (`core/src/call/hearing.js`), On the call's project board (O2) (+5 more)

### Community 113 - "refresh.js"
Cohesion: 0.14
Nodes (14): findCaptionDismiss(), watchCaptionsDialog(), Design, Deviations, Done when, Evidence, Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner, Post-merge (+6 more)

### Community 114 - "web/test/actions.test.js"
Cohesion: 0.05
Nodes (40): row(), acceptStop(), agentFixture(), agentNames, allRunning(), append(), approve(), assert (+32 more)

### Community 115 - "steps"
Cohesion: 0.07
Nodes (27): runs-on, steps, timeout-minutes, env, GH_TOKEN, HUB_PIN_SHA, SHA, jobs (+19 more)

### Community 116 - "lifecycle.js"
Cohesion: 0.13
Nodes (13): nonce(), viewData(), crypto, net, { StringDecoder }, Decisions carried over (approved intent and spec), Deviations, Gates (+5 more)

### Community 117 - "ref_node_child_process"
Cohesion: 0.08
Nodes (35): binding(), cidrFamily(), command(), createApi(), createGuard(), apply(), counters(), heartbeat() (+27 more)

### Community 118 - "providers"
Cohesion: 0.08
Nodes (23): injectRequestHeaders, name, values, audienceClaims, emailClaim, insecureSkipNonce, issuerURL, providers (+15 more)

### Community 119 - "Intent: call the bot "Factory""
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-26: "approved", with the recommendations), Intent: call the bot "Factory", Open questions, Problem, Proposed outcome

### Community 120 - "wireProjectCall"
Cohesion: 0.26
Nodes (17): announce(), decideShare(), formatProvider(), handleCall(), handleShare(), loadShares(), renderLimits(), renderShare() (+9 more)

### Community 121 - "des.js"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: start an investigation from the `rfactory` CLI, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 122 - "createHearing"
Cohesion: 0.08
Nodes (28): cardTarget(), createHearing(), heard(), invalidate(), assert, captionsHeard(), fakeClock(), headlineRequests (+20 more)

### Community 123 - "verify e2e.sh"
Cohesion: 0.53
Nodes (4): real_ids(), e2e.sh script, teams_call(), WEB_MAX

### Community 124 - "inflate.js"
Cohesion: 0.08
Nodes (28): adler32(), crc32(), makeTable(), read_buf(), inflate_fast(), fixedtables(), inflate(), inflateInit() (+20 more)

### Community 125 - "k11.sh"
Cohesion: 0.25
Nodes (8): env_of(), RFACTORY_DESKTOP, RFACTORY_RUNNER_URL, k11.sh script, down(), pod.sh script, up(), source-guard.sh script

### Community 126 - "k3d mk-tls.sh"
Cohesion: 0.70
Nodes (4): FILES, key(), leaf(), mk-tls.sh script

### Community 127 - "logging.js"
Cohesion: 0.10
Nodes (6): H264Context, H264Decoder, H264Parser, DataChannel, rawChannelProps, ReadyStates

### Community 128 - "verify liveview.sh"
Cohesion: 0.70
Nodes (4): extra_cleanup(), pod_up(), liveview.sh script, shot()

### Community 129 - "spec"
Cohesion: 0.09
Nodes (22): apiVersion, prune, selfHeal, namespace, server, exclude, kind, metadata (+14 more)

### Community 130 - "Design"
Cohesion: 0.08
Nodes (25): idle(), setCameraRenderer(), speechLevel(), Decisions carried over (approved intent and spec), Deviations after merge, Deviations (Codex review of the approved plan, 2026-11-17), Plan: A face for the bot that talks when it speaks, Rollback (+17 more)

### Community 131 - "spec"
Cohesion: 0.09
Nodes (22): pod-policies.kyverno.io/autogen-controllers, policies.kyverno.io/description, resources, apiVersion, expressions, kind, any, expression (+14 more)

### Community 132 - "shares.test.js"
Cohesion: 0.22
Nodes (8): Decisions (2026-11-27), Decisions (approved intent and spec), Deviations, Open questions, Plan: `e2e-*` cleanup, first slice: the read-only inventory script, Rollback, Rules for implementers, Tests

### Community 133 - "linear.js"
Cohesion: 0.33
Nodes (8): createLinearSource(), readPages(), snapshot(), issueItem(), queries, states, text(), source()

### Community 135 - "web/test/notes.test.js"
Cohesion: 0.09
Nodes (24): createConfluenceWriter(), { createHash }, { Readable }, assert, setup(), test, agreedActions(), agreedNotes() (+16 more)

### Community 136 - "createMeetings"
Cohesion: 0.12
Nodes (29): Steps, copyOutcomes(), createMeetings(), approve(), finish(), ids(), locked(), prune() (+21 more)

### Community 137 - "jira.test.js"
Cohesion: 0.12
Nodes (21): createJiraRead(), projectIssue(), createJiraSource(), snapshot(), currentIssues(), inProject(), jiraTransport(), get() (+13 more)

### Community 138 - "agent-endpoint.test.js"
Cohesion: 0.16
Nodes (13): previewableText(), containsNormalisedSecret(), Design, Deviations, Done when, Evidence, Plan: Refuse a spoken request that carries a wrapped credential, Post-merge (+5 more)

### Community 139 - "createCfactorySource"
Cohesion: 0.26
Nodes (15): perform(), get(), run(), createJiraWriter(), apply(), execute(), issueMatches(), get() (+7 more)

### Community 140 - "trees.js"
Cohesion: 0.17
Nodes (26): bi_flush(), bi_reverse(), bi_windup(), build_bl_tree(), build_tree(), compress_block(), copy_block(), detect_data_type() (+18 more)

### Community 141 - "steps"
Cohesion: 0.10
Nodes (19): GH_TOKEN, jobs, refresh, name, on, schedule, workflow_dispatch, permissions (+11 more)

### Community 142 - "verify share.sh"
Cohesion: 0.83
Nodes (3): ready(), share.sh script, web_stop()

### Community 148 - "gemini.test.js"
Cohesion: 0.04
Nodes (55): fs, geminiTurn(), instructions, path, plain(), validTokens(), fs, instructions (+47 more)

### Community 153 - "Plan: Give every Factory meeting a project workspace"
Cohesion: 0.20
Nodes (9): Browser contract, Deviations, Evidence, Plan: Give every Factory meeting a project workspace, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 154 - "Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 155 - "checkFacts"
Cohesion: 0.04
Nodes (59): 1. Isolation (D11, D13), 2. Standup (exit 0, 4.6 s), 3. Ask (exit 0, 5.3 s), 4. Bench (exit 0, 1 m 16 s), Found by the runs and fixed before the run above, Setup, Standalone mode S1: end-to-end results (#2 step 10), Verdict: **pass** (+51 more)

### Community 156 - "check-egress.test.sh"
Cohesion: 0.23
Nodes (11): check-egress.sh script, calls(), FAKE_ARGS, FAKE_CALLS, FAKE_OUT, FAKE_PROGRAM, fixture(), make_cert() (+3 more)

### Community 157 - "DESCBCCipher"
Cohesion: 0.10
Nodes (13): DES, DESCBCCipher, DESECBCipher, PC2, SP1, SP2, SP3, SP4 (+5 more)

### Community 158 - "Spec: call the bot "Factory""
Cohesion: 0.20
Nodes (9): 1. The name, everywhere a person sees or hears it, 2. The wake rule (`core/src/call/hearing.js`), 3. Tests, Alternatives rejected, Amendment (owner, 2026-11-26): share requests in natural words (#63), Design, Risks, Spec: call the bot "Factory" (+1 more)

### Community 159 - "review.js"
Cohesion: 0.21
Nodes (15): attempt(), attemptsView(), count(), discussionNote(), issueUrl(), NOT_IN_CARD_DATA, observed(), records() (+7 more)

### Community 160 - "Plan: `rfactory meetings`, list a project's recent calls from the CLI"
Cohesion: 0.12
Nodes (18): argumentsFor(), human(), fields(), scalar(), Design, Deviations, Done when, Evidence (+10 more)

### Community 161 - "readiness.sh"
Cohesion: 0.36
Nodes (11): alive(), answer_after_question(), extra_cleanup(), mode_checks(), settle(), readiness.sh script, stop_call(), stop_helpers() (+3 more)

### Community 162 - "takeInventory"
Cohesion: 0.16
Nodes (16): takeInventory(), compareAfterPhase(), compareBeforePhase(), comparePartial(), preCheck(), Deviations, Done when, Evidence (+8 more)

### Community 163 - "agent-tools.test.js"
Cohesion: 0.10
Nodes (16): createAgentTools(), agent, assert, clock, listed, lister, liveCall, liveGrant() (+8 more)

### Community 164 - "desktop-routes.js"
Cohesion: 0.10
Nodes (25): createDesktop(), handle(), request(), runnerState(), createDesktopQueue(), approve(), enqueue(), reject() (+17 more)

### Community 165 - "refuseKeyEnv"
Cohesion: 0.09
Nodes (15): assert, BIN, { describe, it }, FOLLOW, fs, http, { join }, LOOKUP (+7 more)

### Community 166 - "with"
Cohesion: 0.11
Nodes (18): with, build-args, cache-from, cache-to, context, file, if-no-files-found, name (+10 more)

### Community 167 - "Plan: Say "stopped" once a stop that was only accepted is confirmed"
Cohesion: 0.13
Nodes (17): Deviations, Done when, Evidence, Plan: Say "stopped" once a stop that was only accepted is confirmed, Post-merge, Review triage, Rollback, Steps (+9 more)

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

### Community 172 - "hearing.js"
Cohesion: 0.14
Nodes (13): wakePattern(), Design, Deviations, Done when, Evidence, Plan: audio listening hears "Hay Factory" and "good bye", Post-merge, Proposed outcome (+5 more)

### Community 173 - "Intent: run a Claude terminal from the call, and show it"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-19), Intent: run a Claude terminal from the call, and show it, Open questions, Problem, Proposed outcome

### Community 174 - "effects.js"
Cohesion: 0.10
Nodes (27): agentName(), cardBusy(), cardWriteNeedsElevation(), deriveEffects(), describe(), descriptionDestination(), mayCreateDescriptionIssue(), SERVICE (+19 more)

### Community 175 - "name"
Cohesion: 0.16
Nodes (15): ServiceAccount rfactory-guard, Role rfactory-reaper, RoleBinding rfactory-guard, name, namespace, apiVersion, kind, metadata (+7 more)

### Community 176 - "Intent: run RFactory in the factory cluster like the other Factory services"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decided, Intent: run RFactory in the factory cluster like the other Factory services, Open questions, Problem, Proposed outcome

### Community 177 - "Design"
Cohesion: 0.13
Nodes (14): 2. The agent listener (decision 2; constraints "never taken for a person", "keys are secrets"), 3. Shared reads (the one control API), 4. The tools, 5. What an agent sees: the wrapper, 7. Limits and the page (constraint "agents must not get in the page's way"), 8. The log (decision 11; constraint "attributable"), 9. Deployment, Alternatives rejected (+6 more)

### Community 178 - "ref_node_fs"
Cohesion: 0.04
Nodes (42): run(), markHang(), assert, cp, fs, os, path, test (+34 more)

### Community 179 - "Intent: A face for the bot that talks when it speaks"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: A face for the bot that talks when it speaks, Open questions, Problem, Proposed outcome (first slice), Source of the portraits

### Community 180 - "live-view.test.js"
Cohesion: 0.15
Nodes (8): assert, clientSession, fbUpdate, { loadRoles }, net, start(), test, version

### Community 181 - "Intent: an MCP server for agents, slice A: read RFactory with a read key"
Cohesion: 0.07
Nodes (25): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: an MCP server for agents, slice A: read RFactory with a read key, Open questions, Problem, Proposed outcome, Affected users and systems (+17 more)

### Community 182 - "tts.test.js"
Cohesion: 0.07
Nodes (23): assert, { execFileSync }, fs, https, os, { PassThrough, Duplex }, path, { test } (+15 more)

### Community 183 - "Intent: Meeting agent Phase 3, act on the Factories from the call"
Cohesion: 0.22
Nodes (8): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 3, act on the Factories from the call, Not in this slice, Open questions, Problem, Proposed outcome

### Community 184 - "meeting-browser.test.js"
Cohesion: 0.07
Nodes (28): peer(), Tests, 6. Project ids on proposals and record lines, createRecord(), files(), lastEntries(), prune(), readDay() (+20 more)

### Community 185 - "Intent: Meeting agent Phase 1b, a voice standup in Google Meet"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions at approval (owner, 2026-11-17), Intent: Meeting agent Phase 1b, a voice standup in Google Meet, Open questions, Problem, Proposed outcome

### Community 186 - "Plan: Revoke stops the builds the grant started"
Cohesion: 0.10
Nodes (19): Decisions carried over from the approved spec and intent, Deviations from the spec (approved with this plan), Plan: Phase 3, act on the Factories from the call, Rollback, Steps, Tests, Waves, Design (+11 more)

### Community 187 - "bootstrap-secrets.test.sh"
Cohesion: 0.37
Nodes (12): agent_fixture(), atl_fixture(), bad(), FAKE_BYTES, FAKE_LOG, fixture(), key_file(), PATH (+4 more)

### Community 188 - "liveview.js"
Cohesion: 0.17
Nodes (17): filter(), HEARING, LOG_CLASSES, main(), PLAYBACK_RESULTS, STATES, connect(), handshake() (+9 more)

### Community 189 - "Intent: Meeting agent web app for the Factories"
Cohesion: 0.13
Nodes (12): Affected users and systems, Constraints, Intent: Meeting agent web app for the Factories, Open questions, Problem, Proposed outcome, Affected users and systems, Constraints (+4 more)

### Community 190 - "Design"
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
Cohesion: 0.08
Nodes (31): assert, browser, http, { test, mock }, octets(), parseCmdline(), capText(), createControl() (+23 more)

### Community 197 - "Plan: cleanup day for the p620 RFactory pod leftovers"
Cohesion: 0.18
Nodes (10): Decisions (2026-11-27), Decisions (the approved intent and spec), Deviations, Evidence, Names used below, Open questions, Plan: cleanup day for the p620 RFactory pod leftovers, Rollback (+2 more)

### Community 198 - "reaper.test.js"
Cohesion: 0.18
Nodes (12): createReaper(), leaseStale(), tick(), fs, main(), assert, fake(), http (+4 more)

### Community 199 - "theme.js"
Cohesion: 0.67
Nodes (3): applyTheme(), dark, observer

### Community 200 - "agent/call.js"
Cohesion: 0.08
Nodes (27): createCallWorker(), fs, MEET_GUEST, meetGuestScript(), { PassThrough }, assert, { EventEmitter }, fixture() (+19 more)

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
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: The standalone standup page uses the chosen brain, Open questions, Problem, Proposed outcome

### Community 209 - "deploy.yml"
Cohesion: 0.17
Nodes (10): assert-signature-location.sh script, concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch (+2 more)

### Community 210 - "Plan: Probe Keycloak JWKS reachability from the RFactory pod"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Probe Keycloak JWKS reachability from the RFactory pod, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 211 - "Standalone mode S1: end-to-end results (#2 step 10)"
Cohesion: 0.25
Nodes (6): Decisions carried over from the approved spec, Deviations from the spec (approved with this plan), Plan: Standalone mode, slice S1 (GitHub, read-only, OpenAI-compatible and Ollama brains), Recorded GitHub inventory (pinned 1.14.0, captured 2026-11-17), Rollback, Tests

### Community 212 - "Plan: MCP `meetings`, list a project's recent calls"
Cohesion: 0.12
Nodes (14): fs, LABEL, { randomUUID, hkdfSync }, admin, assert, fakeK8s(), fixture(), fs (+6 more)

### Community 213 - "Intent: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (approved 2026-11-27), Intent: the call Chrome runs with its sandbox on, so Meet admits the bot, Open questions, Problem, Proposed outcome

### Community 214 - "ref_node_assert"
Cohesion: 0.24
Nodes (18): done(), judge(), line(), manifest(), overlapTurns(), participants(), fixture(), notes() (+10 more)

### Community 215 - "spec"
Cohesion: 0.15
Nodes (13): podAntiAffinity, nameservers, kubernetes.io/hostname, requiredDuringSchedulingIgnoredDuringExecution, affinity, dnsConfig, dnsPolicy, nodeSelector (+5 more)

### Community 216 - "hard"
Cohesion: 0.15
Nodes (12): apiVersion, count/virtualmachineinstances.kubevirt.io, limits.cpu, limits.memory, requests.cpu, requests.memory, kind, metadata (+4 more)

### Community 217 - "ports"
Cohesion: 0.18
Nodes (13): app.kubernetes.io/name, name, nodePort, port, targetPort, app.kubernetes.io/name, matchLabels, spec (+5 more)

### Community 218 - "ZRLEDecoder"
Cohesion: 0.20
Nodes (9): Affected users and systems, Candidate causes, and what the code says, Constraints, Decisions (2026-11-27), How a caption becomes a question today, Intent: the first question after the bot joins is heard in Meet captions mode, Open questions, Problem (+1 more)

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
Cohesion: 0.17
Nodes (23): allows(), binding(), createGrantManager(), clearCode(), clearGrant(), emit(), endCall(), expireGrant() (+15 more)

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

### Community 227 - "Plan: #57 overlap and interruption turns, and close-out of the standup test"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Plan: #57 overlap and interruption turns, and close-out of the standup test, Post-merge, Proposed outcome, Review triage (+3 more)

### Community 228 - "Intent: the bot hears in audio mode, and joins Meet on the first try"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: the bot hears in audio mode, and joins Meet on the first try, Open questions, Problem, Proposed outcome

### Community 229 - "spec/2026-11-17-2-standalone-mode.md"
Cohesion: 0.22
Nodes (8): Alternatives rejected, Design, Inference and presentation, Repository boundary and commands, Risks, Scope and access, Spec: Standalone web standup from one local Git clone, Verification

### Community 230 - "getCard"
Cohesion: 0.15
Nodes (12): Approval (2026-11-27), C1. Scope (`core/src/scope.js`), C2. Shared reads (`web/reads.js`), C3. Project ids on entries, C4. The listener (`core/src/agent-endpoint.js`), Contracts (fixed; steps refer to them), Decisions carried over (intent and spec, approved 2026-11-27), Deviations (+4 more)

### Community 231 - "Plan: Require elevation for card edits that can start a build"
Cohesion: 0.18
Nodes (10): Decisions, Deviations, Done when, Evidence, Plan: Require elevation for card edits that can start a build, Post-merge, Review triage, Rollback (+2 more)

### Community 232 - "items.test.js"
Cohesion: 0.07
Nodes (27): FAIL, failing(), GITLAB_FAIL, labelNames(), logins(), mapGithub(), mapGitlab(), assert (+19 more)

### Community 233 - "confirmStop"
Cohesion: 0.12
Nodes (19): Steps, Alternatives rejected, Design, Risks, Spec: Revoke stops the builds the grant started, Verification, What the action manager does (`web/actions.js`), What the writer reports (`core/src/sinks/cfactory-write.js`) (+11 more)

### Community 234 - "live-view.test.js"
Cohesion: 0.15
Nodes (12): Alternatives rejected, Answers to the intent's open questions, Design, Driving apps, Feasibility gate (first plan step), Lifecycle and disposal, Live view, Network (+4 more)

### Community 235 - "gitlab.test.js"
Cohesion: 0.19
Nodes (13): validNumber(), createGitlabSource(), snapshot(), collect(), readDetails(), get(), list(), LIST_QUERY (+5 more)

### Community 236 - "Intent: remove a card created from a call through RFactory"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: remove a card created from a call through RFactory, Open questions, Problem, Proposed outcome

### Community 237 - "Plan: Linked pull request state as close evidence"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: start an investigation from the `rfactory` CLI, Open questions, Problem, Proposed outcome

### Community 238 - "fill_window"
Cohesion: 0.30
Nodes (12): arraySet(), deflate_fast(), deflate_huff(), deflate_rle(), deflate_slow(), deflate_stored(), fill_window(), flush_block_only() (+4 more)

### Community 239 - "cfactory.js"
Cohesion: 0.10
Nodes (31): COLUMNS, projectBoard(), projectRow(), safeText(), STAGES, { Client }, createCfactorySource(), call() (+23 more)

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

### Community 246 - "review.test.js"
Cohesion: 0.20
Nodes (10): assert, ATTEMPTS_CARD, CURRENT, NOT_IN_CARD, opt(), redactor, review(), STALE (+2 more)

### Community 247 - "How the bot hears"
Cohesion: 0.14
Nodes (14): Captions or audio for spoken commands, Environment and scope reference, How the bot hears, Language, `listen` values and the per-platform `auto` rule, Per-call worker environment variables (set internally), Privacy, Rollback (+6 more)

### Community 248 - "core/test/actions.test.js"
Cohesion: 0.15
Nodes (19): ACTIONS, AGENT_NAMES, bounded(), canonical(), CREATE_STATUSES, { createHash }, criteria(), FIELDS (+11 more)

### Community 249 - "Plan: Count quoted sentences in spoken answers"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Count quoted sentences in spoken answers, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 250 - "Intent: a user guide and a feature list for RFactory"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a user guide and a feature list for RFactory, Open questions, Problem, Proposed outcome

### Community 251 - "loadScope"
Cohesion: 0.05
Nodes (62): source, commit, path, repo, checkClaudeModel(), checkGeminiDestination(), checkOpenAiDestination(), { createHash } (+54 more)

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

### Community 256 - "a"
Cohesion: 0.13
Nodes (14): clearCaptionsNotice(), advance(), Design, Deviations, Done when, Evidence, Plan: report the captions-dialog notice state, so #136 O2 can be proven, Post-merge (+6 more)

### Community 257 - "Plan: `rfactory investigations <id> --follow`"
Cohesion: 0.13
Nodes (14): Design, Deviations, Done when, Evidence, Open questions, Plan: `rfactory investigations <id> --follow`, Post-merge, Proposed outcome (+6 more)

### Community 258 - "Design"
Cohesion: 0.18
Nodes (10): Alternatives rejected, Design, Documentation, Embedded Node 22 probe (`jwks:<url>`), JWKS URL setting and validation, Offline test coverage (`deploy/k8s/check-egress.test.sh`), Risks, Spec: Probe Keycloak JWKS reachability from the RFactory pod (+2 more)

### Community 259 - "containers"
Cohesion: 0.22
Nodes (9): env, image, imagePullPolicy, name, ports, resources, securityContext, volumeMounts (+1 more)

### Community 260 - "projectId"
Cohesion: 0.08
Nodes (24): projectId(), Affected users and systems, Constraints, Intent: Require elevation for card edits that can start a build, Open questions, Problem, Proposed outcome, Deviations (+16 more)

### Community 262 - "meeting.js"
Cohesion: 0.27
Nodes (12): get(), labels, link(), listSources(), projectLink(), questionStates, recapStates, refresh() (+4 more)

### Community 263 - "Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: Phase 2, slice A: the bot joins a Zoom meeting as a guest, Open questions, Problem, Proposed outcome

### Community 264 - "Plan: Approve durable card descriptions from the call"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Approve durable card descriptions from the call, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 265 - "net.js"
Cohesion: 0.31
Nodes (9): cidr(), contains(), ipValue(), net, preview(), assert, protectedRanges, test (+1 more)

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
Cohesion: 0.13
Nodes (13): After k14 (2026-11-19), Checks, Evidence, Images under test, k14 results: agent workspace desktops on k3d with KubeVirt, Manual capacity checks (real desktops), Measurements, Open findings (+5 more)

### Community 272 - "Plan: Stop one stage run by asking the bot"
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

### Community 276 - "createConfluencePublications"
Cohesion: 0.50
Nodes (12): confluenceFailure(), createConfluencePublications(), access(), confirm(), current(), payload(), preview(), recovery() (+4 more)

### Community 277 - "Design"
Cohesion: 0.14
Nodes (13): Alternatives rejected, Design, Each turn's end condition, Host load, Records, Risks, Spec: A scripted standup with 5-10 synthetic participants, run and judged by one script, The script (`standup.sh`), in order (+5 more)

### Community 278 - "desktop-startup-timing.md"
Cohesion: 0.33
Nodes (6): Before the run, Cache cohorts, Capture a sample, Desktop startup timing baseline, Preserve and report results, Read the timing

### Community 279 - "Multi-participant live test"
Cohesion: 0.20
Nodes (10): a. The invitation, b. The timeline, c. The script, d. The score sheet, Demo scenario, e. The results comment template, Multi-participant live test, Overlap scenario (+2 more)

### Community 280 - "Intent: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (owner, 2026-11-21: "approved"), Intent: the bot hears the call itself (its own speech-to-text), Open questions, Problem, Proposed outcome

### Community 281 - "Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner"
Cohesion: 0.07
Nodes (26): captions(), Affected users and systems, Constraints, Intent: Count quoted sentences in spoken answers, Open questions, Problem, Proposed outcome, Approval (2026-11-27) (+18 more)

### Community 282 - "Plan: Per-call choice of Claude or OpenAI"
Cohesion: 0.33
Nodes (5): Deviations, Plan: Per-call choice of Claude or OpenAI, Rollback, Steps, Tests

### Community 283 - "Spec: Choose Claude or OpenAI for read-only answers in a call"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Choose Claude or OpenAI for read-only answers in a call, Verification

### Community 284 - "Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download"
Cohesion: 0.20
Nodes (10): headline(), Approval (2026-11-27), Choices made in this plan (for approval with it), Contracts between the steps, Decisions (the approved intent and spec), Deviations, Plan: standup notes, slice 1: dictated notes, review on the page, a Markdown download, Rollback (+2 more)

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

### Community 299 - "redact.test.js"
Cohesion: 0.22
Nodes (8): redact(), agreesWithWindow(), assert, evicted(), evictedInBatches(), longLabel, test, { toModel, logSafe }

### Community 300 - "Design"
Cohesion: 0.20
Nodes (9): 2. Shared canonical-origin parser (`desktop/verify/origin.js`), 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`), 4. Chunked cookies in `desktop/verify/liveview.js`, 5. Documentation (`docs/operator-guide.md`), 6. Post-merge live Keycloak cleanup (Lead only), Alternatives rejected, Design, Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback (+1 more)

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
Cohesion: 0.17
Nodes (14): speechPause(), Design, Deviations, Done when, Evidence, Open questions, Plan: the call event stream says when the bot stops speaking, Post-merge (+6 more)

### Community 313 - "Plan: Read the current call's elevation grant over MCP"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: Read the current call's elevation grant over MCP, Post-merge, Review triage, Rollback, Tests

### Community 314 - "Plan: "show us the issue list" shares the board (#186)"
Cohesion: 0.17
Nodes (11): Design, Deviations, Done when, Evidence, Plan: "show us the issue list" shares the board (#186), Post-merge, Proposed outcome, Review triage (+3 more)

### Community 315 - "renderNotes"
Cohesion: 0.42
Nodes (9): confluencePageLink(), handleNotes(), loadNotes(), notesStoreOf(), postNote(), renderConfluence(), button(), renderNote() (+1 more)

### Community 316 - "Plan: Atlassian bindings can be bootstrapped into the cluster"
Cohesion: 0.18
Nodes (10): Design, Deviations, Done when, Evidence, Plan: Atlassian bindings can be bootstrapped into the cluster, Post-merge, Review triage, Rollback (+2 more)

### Community 317 - "jira-write.test.js"
Cohesion: 0.14
Nodes (14): adf, assert, binding, context, create, credentials, fetch(), fixture() (+6 more)

### Community 318 - "Design"
Cohesion: 0.18
Nodes (10): 1. CFactory: projects on the server (CFactory PR A, then PR B), 2. RFactory: the allowlist and its secrets (`core/src/scope.js`), 4. RFactory: a call is bound to one project (`web/server.js`, `web/call.js`), 5. RFactory: each proposal keeps its target (`web/actions.js`, `web/shares.js`, `web/investigations.js`), 6. Rollout order, Alternatives rejected, Design, Risks (+2 more)

### Community 319 - "Plan: one live test call with 5-10 team members talking to Factory"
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
Cohesion: 0.10
Nodes (23): base64(), logSafeWindow(), pemScan(), pemSpans(), tokenChar(), Affected users and systems, Constraints, Intent: redact credentials that wrap across log lines (+15 more)

### Community 327 - "client.js"
Cohesion: 0.29
Nodes (4): createRunnerClient(), fs, https, ROUTE_TIMEOUT_MS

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

### Community 332 - "createClient"
Cohesion: 0.33
Nodes (10): createClient(), checkExpiry(), follow(), heard(), listProjects(), request(), investigation, relogin() (+2 more)

### Community 334 - "desktop-ui.test.js"
Cohesion: 0.30
Nodes (11): API(), boot(), clear(), countdownText(), el(), post(), render(), renderProfiles() (+3 more)

### Community 335 - "Intent: decide on existing proposals from the signed-in CLI"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: decide on existing proposals from the signed-in CLI, Open questions, Problem, Proposed outcome

### Community 336 - "Steps"
Cohesion: 0.29
Nodes (6): Decisions (2026-11-28), Deviations, Open questions, Plan: Elevated calls, slice 1 — portal-verified pairing, schedule, and grant, Rollback, Tests

### Community 337 - "Plan: Show Factory's readiness on the project call page"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: Show Factory's readiness on the project call page, Post-merge, Review triage, Rollback, Steps (+1 more)

### Community 338 - "ref_node_net"
Cohesion: 0.39
Nodes (6): addressBits(), assert, assertPolicySchema(), cidrContains(), input, test

### Community 339 - "Deployment rfactory-proxy"
Cohesion: 0.25
Nodes (7): apiVersion, kind, spec, Deployment rfactory-proxy, replicas, template, metadata

### Community 340 - "spoken"
Cohesion: 0.32
Nodes (7): Alternatives rejected, Design, Risks, Spec: Count quoted sentences in spoken answers, Verification, firstSentences(), spoken()

### Community 341 - "Intent: Turn standup follow-ups into approved Jira changes"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Turn standup follow-ups into approved Jira changes, Open questions, Problem, Proposed outcome

### Community 342 - "createInvestigationManager"
Cohesion: 0.22
Nodes (16): Review triage, approve(), expire(), list(), proposalPayload(), publicEntry(), reject(), request() (+8 more)

### Community 343 - "metadata"
Cohesion: 0.32
Nodes (8): metadata, app.kubernetes.io/name, rfactory.io/api-client, labels, name, namespace, metadata, metadata

### Community 344 - "Intent: Release the speech queue when a lookup cue is cancelled"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Release the speech queue when a lookup cue is cancelled, Open questions, Problem, Proposed outcome

### Community 345 - "Design"
Cohesion: 0.06
Nodes (30): Affected users and systems, Constraints, Decisions (owner, 2026-11-17), Intent: Show the Factories in the call, Open questions, Problem, Proposed outcome, Affected users and systems (+22 more)

### Community 346 - "storageclass.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, kind, metadata, name, provisioner, reclaimPolicy, volumeBindingMode

### Community 347 - "Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave"
Cohesion: 0.25
Nodes (7): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: a command-line tool for RFactory, slice A: sign in, read, join and leave, Open questions, Problem, Proposed outcome

### Community 348 - "compareAfter"
Cohesion: 0.08
Nodes (30): compare(), compareAfter(), Affected users and systems, Constraints, Intent: removal script and operator runbook for `e2e-*` cleanup, Open questions, Problem, Proposed outcome (+22 more)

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
Nodes (19): ambiguous_pause(), ask_second(), close_call(), discard_notes(), extra_cleanup(), guests, is_idle(), poll_idle() (+11 more)

### Community 356 - "Plan: in audio mode the standup waits for the bot's speech and matches the note on content"
Cohesion: 0.20
Nodes (9): Done when, Evidence, Plan: in audio mode the standup waits for the bot's speech and matches the note on content, Post-merge, Proposed outcome, Review triage, Rollback, Tests (+1 more)

### Community 357 - "ref_node_assert"
Cohesion: 0.05
Nodes (30): assert, { chromium }, fs, path, test, assert, crypto, dir (+22 more)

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
Cohesion: 0.20
Nodes (8): Alternatives rejected, Design, Risks, Spec: start an investigation from the `rfactory` CLI, Verification, cliDecisionAuthorized(), { createRemoteJWKSet, jwtVerify }, realmKeys

### Community 366 - "scoped"
Cohesion: 0.54
Nodes (8): localTime(), scoped(), wireElevation(), changeGrant(), changeSchedule(), loadSchedule(), mutate(), refreshGrant()

### Community 367 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Atlassian bindings can be bootstrapped into the cluster, Verification

### Community 368 - "Plan: finish the "Factory" rename and stop false wakes at a caption block start"
Cohesion: 0.29
Nodes (6): Decisions (the approved intent and spec), Deviations, Plan: finish the "Factory" rename and stop false wakes at a caption block start, Rollback, Steps, Tests

### Community 369 - "refuseKeyEnv"
Cohesion: 0.04
Nodes (44): Affected users and systems, Amendments (owner, 2026-11-26), Constraints, Decisions (owner, 2026-11-26: "approve with your recommendations"), Intent: in-call agents, the model with live tools, provider chosen per call, Open questions, Problem, Proposed outcome (+36 more)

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
Cohesion: 0.09
Nodes (33): pageLeft(), failureReport(), leftConfirmed(), watchLeft(), resolveListen(), Decisions (2026-11-28), Deviations, Open questions (+25 more)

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

### Community 381 - "RSACipher"
Cohesion: 0.19
Nodes (4): decode(), encode(), RSACipher, _checkWebCodecsH264DecodeSupport()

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

### Community 387 - "project"
Cohesion: 0.20
Nodes (13): attemptNumber(), capture(), correlate(), keep(), main(), matches(), parse(), positive() (+5 more)

### Community 388 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 389 - "Design"
Cohesion: 0.20
Nodes (9): Alternatives rejected, D1. `logSafeWindow` gains two options (`core/src/redact.js:351-553`), D2. `web/shares.js` `frameFor`, log view (`web/shares.js:95-105`), D3. What "never less than main" means, Design, Risks, Spec: sticky non-PEM masks for the share log window, Suggestions taken (+1 more)

### Community 390 - "Design"
Cohesion: 0.17
Nodes (11): 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`), 5. Operator runbook (`docs/e2e-removal-runbook.md`), Alternatives rejected, Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`, Design, Open questions, Risks, Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup (+3 more)

### Community 391 - "Spec: Establish a desktop startup latency baseline"
Cohesion: 0.33
Nodes (5): Alternatives considered, Design, Risks, Spec: Establish a desktop startup latency baseline, Verification

### Community 392 - "Plan: sticky non-PEM masks for the share log window"
Cohesion: 0.10
Nodes (17): Deviations, Done when, Evidence, Plan: Read-only standalone Linear standup, Post-merge, Review triage, Rollback, Tests (+9 more)

### Community 393 - "Intent: Say "stopped" once a stop that was only accepted is confirmed"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Say "stopped" once a stop that was only accepted is confirmed, Open questions, Problem, Proposed outcome

### Community 395 - "Spec: Test whether preloading launcher images brings admission forward"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Test whether preloading launcher images brings admission forward, Verification

### Community 396 - "Spec: rebuild and pin the runner and guest images"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: rebuild and pin the runner and guest images, Verification

### Community 397 - "Plan: the call Chrome runs with its sandbox on, so Meet admits the bot"
Cohesion: 0.29
Nodes (6): Accepted risk, Decisions carried over (approved intent and spec), Deviations, Plan: the call Chrome runs with its sandbox on, so Meet admits the bot, Rollback, Tests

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
Cohesion: 0.15
Nodes (12): Alternatives rejected, B. The manager holds the greeting (`web/call.js`), C. The call log places a miss (`web/call.js`), D. The page (`web/public/app.js`), Decisions (2026-11-27), Deferred, Design, E. Docs (+4 more)

### Community 406 - "Spec: Let an MCP agent list a project's recent calls"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Let an MCP agent list a project's recent calls, Verification, readGrant()

### Community 407 - "Intent: standup notes: record what is agreed, turn it into cards, publish the notes"
Cohesion: 0.14
Nodes (12): Affected users and systems, Constraints, Decisions (2026-11-27), Intent: standup notes: record what is agreed, turn it into cards, publish the notes, Open questions, Problem, Proposed outcome, Alternatives rejected (+4 more)

### Community 408 - "containsSpokenCredential"
Cohesion: 0.11
Nodes (18): containsPreviewCredential(), containsSpokenCredential(), Affected users and systems, Constraints, Intent: show what the bot heard in an audio call, for test projects only, Open questions, Problem, Proposed outcome (+10 more)

### Community 409 - "Plan: PEM eviction carry agrees with the whole window on doubled carriage returns"
Cohesion: 0.20
Nodes (9): Deviations, Done when, Evidence, Plan: PEM eviction carry agrees with the whole window on doubled carriage returns, Post-merge, Proposed outcome, Review triage, Rollback (+1 more)

### Community 410 - "Plan: a quiet partial caption no longer blocks the completed request"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: a quiet partial caption no longer blocks the completed request, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 411 - "Plan: Prove the daily prune end to end for Confluence recovery rows"
Cohesion: 0.15
Nodes (12): Design, Deviations, Done when, Evidence, Plan: Prove the daily prune end to end for Confluence recovery rows, Post-merge, Proposed outcome, Review triage (+4 more)

### Community 413 - "Plan: show the raw caption text the hearing receives, for test projects only"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Plan: show the raw caption text the hearing receives, for test projects only, Post-merge, Review triage, Rollback, Tests

### Community 414 - "eyes"
Cohesion: 0.22
Nodes (11): eyes, maxDrop, anchors, file, sha256, anchors, anchors, file (+3 more)

### Community 415 - "k8s-lifecycle.test.js"
Cohesion: 0.20
Nodes (6): assert, { EventEmitter }, pod, setup(), Socket, test

### Community 416 - "Plan: choose the coding agent for a build from the call"
Cohesion: 0.18
Nodes (10): Approved decisions, Before step 1, Deviations, Done when, Evidence, Plan: choose the coding agent for a build from the call, Post-merge, Review triage (+2 more)

### Community 417 - "Spec: Gemini as a third answer provider in a call"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: MCP `meetings`, list a project's recent calls, Post-merge, Review triage, Rollback (+1 more)

### Community 418 - "Intent: The standalone standup page uses the chosen brain"
Cohesion: 0.20
Nodes (9): Design, Deviations, Done when, Evidence, Plan: Stop one stage run by asking the bot, Post-merge, Review triage, Rollback (+1 more)

### Community 419 - "Spec: Show what each plan, build and test attempt produced"
Cohesion: 0.29
Nodes (6): Alternatives rejected, Design, Risks, Spec: Show what each plan, build and test attempt produced, Verification, reviewData()

### Community 420 - "Intent: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Keep the owner and the source on a backlog card made from an approved action item, Open questions, Problem, Proposed outcome

### Community 421 - "Intent: Show what each plan, build and test attempt produced"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show what each plan, build and test attempt produced, Open questions, Problem, Proposed outcome

### Community 423 - "notes-publication.js"
Cohesion: 0.15
Nodes (10): BUSY, { createHash, randomUUID }, FORBIDDEN, MISSING, { notesHash }, outcomes, RECORD_ERROR, STALE (+2 more)

### Community 424 - "Intent: Revoke stops the builds the grant started"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Revoke stops the builds the grant started, Open questions, Problem, Proposed outcome

### Community 425 - "Intent: Atlassian bindings can be bootstrapped into the cluster"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Atlassian bindings can be bootstrapped into the cluster, Open questions, Problem, Proposed outcome

### Community 426 - "Plan: Let an MCP agent propose an investigation"
Cohesion: 0.22
Nodes (8): Deviations, Done when, Evidence, Open questions, Plan: Let an MCP agent propose an investigation, Post-merge, Rollback, Tests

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

### Community 432 - "Intent: MCP agents may propose stopping a stage"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: MCP agents may propose stopping a stage, Open questions, Problem, Proposed outcome

### Community 433 - "Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: A scripted standup with 5-10 synthetic participants, run and judged by one script, Open questions, Problem, Proposed outcome

### Community 434 - "Plan: Keep the owner and the source on a backlog card made from an approved action item"
Cohesion: 0.14
Nodes (14): Steps, Design, Deviations, Done when, Evidence, Plan: Keep the owner and the source on a backlog card made from an approved action item, Post-merge, Review triage (+6 more)

### Community 435 - "share.test.js"
Cohesion: 0.08
Nodes (26): createShare(), capture(), matches(), start(), stop(), tabGone(), teardown(), installCaptureGuard() (+18 more)

### Community 437 - "source-guard.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, git(), guard, os, path, repo(), { spawnSync } (+1 more)

### Community 438 - "Intent: Standalone mode, without the Factories"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone mode, without the Factories, Open questions, Problem, Proposed outcome

### Community 439 - "Intent: Publish approved standup notes to Confluence"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Publish approved standup notes to Confluence, Open questions, Problem, Proposed outcome

### Community 440 - "Plan: `rfactory` CLI, slice A: sign in, read, join and leave"
Cohesion: 0.33
Nodes (5): Deviations, Open questions, Plan: `rfactory` CLI, slice A: sign in, read, join and leave, Rollback, Tests

### Community 441 - "web"
Cohesion: 0.13
Nodes (15): web(), Affected users and systems, Constraints, Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback, Open questions, Problem, Proposed outcome, Deviations (+7 more)

### Community 442 - "Spec: Let an MCP agent propose a card action"
Cohesion: 0.25
Nodes (7): Decisions (approved intent and spec, as delivered in slice A), Delivery in two slices (a plan decision; the approved spec is unchanged), Deviations, Plan: project-aware calls, slice A (project-aware reads), Rollback (in reverse order), Steps, Tests

### Community 444 - "Spec: POST /api/call returns the new call's generation"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: POST /api/call returns the new call's generation, Verification

### Community 445 - "Plan: project-aware calls, slice B (writes for every project)"
Cohesion: 0.22
Nodes (8): Approval (2026-11-27), Decisions (approved intent and spec, as they apply to slice B), Deviations, Open questions, Plan: project-aware calls, slice B (writes for every project), Rollback, State on 2026-11-27 (checked read-only), Tests

### Community 446 - "Plan: Publish approved standup notes through a pull request"
Cohesion: 0.33
Nodes (6): Deviations, Implementation record, Plan: Publish approved standup notes through a pull request, Rollback, Steps, Tests

### Community 447 - "mesh"
Cohesion: 0.33
Nodes (6): mesh, anchors, file, sha256, triangles, f17

### Community 448 - "Intent: Show the linked pull request state when a standup note proposes closing a card"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Show the linked pull request state when a standup note proposes closing a card, Open questions, Problem, Proposed outcome

### Community 449 - "Plan: in-call agents, slice 1: live read-only lookups"
Cohesion: 0.40
Nodes (5): Decisions (approved intent and spec, with the owner's amendments of 2026-11-26), Plan: in-call agents, slice 1: live read-only lookups, Rollback, Shared contracts (steps 2 to 6 all follow these), Tests

### Community 450 - "move"
Cohesion: 0.33
Nodes (6): move, C, JL, JR, LB, LM

### Community 451 - "spec/2026-11-17-2-standalone-mode.md"
Cohesion: 0.29
Nodes (4): Alternatives rejected, Risks, Spec: Standalone mode, with a choice of source and brain, Verification

### Community 453 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.29
Nodes (6): Decisions carried over (approved intent and spec), Deviations, Gates, Plan: an approved, read-only Claude investigation from the call (RFactory side), Rollback, Tests

### Community 454 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f02

### Community 455 - "Intent: An action's result stays with the call that asked for it"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: An action's result stays with the call that asked for it, Open questions, Problem, Proposed outcome

### Community 456 - "web/notes.js"
Cohesion: 0.40
Nodes (4): { checkNote, sentence, headline, toMarkdown, notesHash, agreedCardDescription }, { hashPayload }, { randomUUID }, same()

### Community 457 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f03

### Community 458 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f05

### Community 459 - "Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: a share log keeps a credential masked after the line that revealed it leaves the buffer, Open questions, Problem, Proposed outcome

### Community 460 - "anchors"
Cohesion: 0.50
Nodes (4): anchors, file, sha256, f06

### Community 461 - "readRows"
Cohesion: 1.00
Nodes (3): readRows(), push(), receiveLine()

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

### Community 468 - "callevents.js"
Cohesion: 0.15
Nodes (13): parseIssueRef(), createGithubRead(), newest(), request(), Design, Done when, Evidence, Plan: Linked pull request state as close evidence (+5 more)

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

### Community 475 - "Spec: RFactory README and feature list (slice 1)"
Cohesion: 0.22
Nodes (8): 1. Structure of `README.md`, 2. Deferred to slice 2, Alternatives rejected, Design, Open questions, Risks, Spec: RFactory README and feature list (slice 1), Verification

### Community 484 - "join"
Cohesion: 0.29
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read-only standalone Linear standup, Verification

### Community 485 - "desktop-ui.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, { loadRoles }, noop, path, test

### Community 486 - "Intent: choose the coding agent for a build from the call"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: choose the coding agent for a build from the call, Open questions, Problem, Proposed outcome

### Community 489 - "Plan: the bot hears the call itself (its own speech-to-text)"
Cohesion: 0.29
Nodes (6): Decisions (carried from the approved intent and spec), Deviations found during implementation, Deviations from the spec (made while planning, for approval with this plan), Plan: the bot hears the call itself (its own speech-to-text), Rollback, Tests

### Community 490 - "@modelcontextprotocol/sdk"
Cohesion: 0.33
Nodes (5): @modelcontextprotocol/sdk@1.32.2, { ListToolsRequestSchema, CallToolRequestSchema }, { Server }, { StdioServerTransport }, @modelcontextprotocol/sdk

### Community 491 - "openai-compat.js"
Cohesion: 0.07
Nodes (30): OVERRIDES, checkDestination(), turn(), createClient(), highlightSnapshot(), OpenAI, highlight(), Deviations (+22 more)

### Community 492 - "checkClaudeHome"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Read-only standalone Linear standup, Open questions, Problem, Proposed outcome

### Community 493 - "Intent: Standalone web standup from one local Git clone"
Cohesion: 0.33
Nodes (6): Affected users and systems, Constraints, Intent: Standalone web standup from one local Git clone, Open questions, Problem, Proposed outcome

### Community 494 - "Design"
Cohesion: 0.33
Nodes (6): Brains, Design, Scopes, roles, credentials, Shape, Slices, Source adapters

### Community 496 - "Intent: Standalone highlights through an approved remote OpenAI-compatible brain"
Cohesion: 0.29
Nodes (6): Affected users and systems, Constraints, Intent: Standalone highlights through an approved remote OpenAI-compatible brain, Open questions, Problem, Proposed outcome

### Community 497 - "Plan: an approved, read-only Claude investigation from the call (RFactory side)"
Cohesion: 0.22
Nodes (9): investigationApprovalText(), investigationTermsText(), revalidate(), Steps, Alternatives rejected, Design, Risks, Spec: Let an MCP agent propose an investigation (+1 more)

### Community 498 - "createApp"
Cohesion: 0.20
Nodes (9): 1. The bot reports a failed join (`bot/run.js` `start()`), 2. The bot retries a refused join, within one 300 s budget (`bot/run.js` `start()`), 3. The desktop worker closes what it launched on setup failure (`desktop/guest/agent/call.js:83-90`), 4. The server logs it (`web/call.js` `incoming()`), Alternatives rejected, Design, Spec: see why Meet refuses the call bot, and recover from it, The intent's open questions (+1 more)

### Community 499 - "Spec: a read-only standup from one Jira project, on the page (first slice of #59)"
Cohesion: 0.33
Nodes (6): Alternatives rejected, Approval (2026-11-27), Open questions, Risks, Spec: a read-only standup from one Jira project, on the page (first slice of #59), Verification

### Community 501 - "Plan: An action's result stays with the call that asked for it"
Cohesion: 0.08
Nodes (26): Deviations, Done when, Evidence, Plan: An action's result stays with the call that asked for it, Post-merge, Review triage, Rollback, Tests (+18 more)

### Community 502 - "spec/2026-12-12-27-grant-status.md"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Read the current call's elevation grant over MCP, Verification

### Community 503 - "Spec: Standalone GitLab standup on the web page (slice S3 of #2)"
Cohesion: 0.40
Nodes (4): Alternatives rejected, Risks, Spec: Standalone GitLab standup on the web page (slice S3 of #2), Verification

### Community 504 - "Spec: Publish approved standup notes to Confluence"
Cohesion: 0.33
Nodes (5): Alternatives rejected, Design, Risks, Spec: Publish approved standup notes to Confluence, Verification

### Community 505 - "Plan: Voice shortcut "Factory, what's next?" (#111)"
Cohesion: 0.06
Nodes (27): Affected users and systems, Constraints, Decisions (owner, 2026-11-23: "approved"), Intent: Review and control the Factories from the standup and the bot, Open questions, Problem, Proposed outcome, Affected users and systems (+19 more)

### Community 509 - "Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence"
Cohesion: 0.11
Nodes (13): Affected users and systems, Approval (2026-11-27), Constraints, Intent: Jira and Confluence: work items from Jira, follow-ups to Jira, notes to Confluence, Open questions, Problem, Proposed outcome, Affected users and systems (+5 more)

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
- **38 isolated node(s):** `VERIFY_SCENARIO`, `guests`, `VERIFY_PROBE_IMAGE`, `VERIFY_CERT`, `VERIFY_KEY` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 4207 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `Keyboard`, `rfb.js`, `Websock`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 17 inferred relationships involving `makeRedactor()` (e.g. with `redact.js` and `containsNormalisedSecret()`) actually correct?**
  _`makeRedactor()` has 17 INFERRED edges - model-reasoned connections that need verification._
- **What connects `VERIFY_SCENARIO`, `guests`, `VERIFY_PROBE_IMAGE` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `verify lib.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `createHearing()` connect `createHearing` to `hearing.js`, `test/call.test.js`, `checkFactsDetailed`, `verify/standup.test.js`, `createCallManager`, `Design`, `Plan: a quiet partial caption no longer blocks the completed request`, `Design`, `containsSpokenCredential`, `loadActions`, `loadScope`, `Spec: call the bot "Factory"`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `app.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08266129032258064 - nodes in this community are weakly interconnected._
- **Why does `loadScope()` connect `loadScope` to `Design`, `projectId`, `gemini.test.js`, `server.js`, `makeRedactor`, `rfactory-standup.js`, `Design`, `ref_node_fs`, `Plan: Revoke stops the builds the grant started`, `Plan: in-call agents, slice 1: live read-only lookups`, `bot run()`, `compareAfter`, `gateway.test.js`, `openai-compat.js`, `Spec: RFactory README and feature list (slice 1)`, `Design`, `refuseKeyEnv`, `lifecycle.js`, `How the bot hears`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._