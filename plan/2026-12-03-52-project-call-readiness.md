---
status: draft
issue: 52
spec: spec/2026-12-03-52-project-call-readiness.md
coders:
  1: codex  # Call and share observations have to remain scoped when requests and streams overlap.
  2: agy    # The browser fixture can target the page and markup contract independently.
tiers:
  1: "heavy — asynchronous streams and reads can expose or restore stale project call controls"
  2: "standard — browser coverage for accessible announcements, keyboard use and the project entry path"
  3: "standard — lead-run disposable microVM checks and repository graph refresh"
reviewers:
  - codex  # Review the event contract, hearing evidence and state transitions.
  - agy    # Review keyboard behavior, announcements and project scope.
files:
  - web/public/app.js
  - web/public/index.html
  - web/public/style.css
  - web/test/app.test.js
  - web/test/shell-browser.test.js
  - graphify-out/**  # Generated graph refresh required by CLAUDE.md.
  - plan/2026-12-03-52-project-call-readiness.md
dependencies: []
---

# Plan: Show Factory's readiness on the project call page

Use the existing `projects` switch and resolved `/p/<slug>` page. Combine call state and observed hearing in one status beside the existing controls. Show progress and failures in the existing share panel and link to the existing project board after a successful scoped read. Keep membership, approval, project binding, hash-bound decisions and generation-qualified Leave as they are. The hearing and call producers supply the events for this slice. If implementation uncovers a necessary producer change, take it back for a separately scoped and reviewed step.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The bound project and readiness are visible with guidance for the observed state. | Project-entry DOM regressions cover both hearing modes, call lifecycle, replay and project scope. | pre-merge |
| O2 Board share status and recovery are visible, with the board link for viewers with access. | DOM tests cover share events, scoped reads, permitted controls and failed access. | pre-merge |
| O3 A keyboard or screen-reader user can get the status and reach the existing controls. | Chromium fixture checks live-region semantics, focused controls and keyboard navigation on the real page. | pre-merge |
| O4 Project entry and approved #80 captions checks run using a disposable microVM. | Lead records the Chromium fixture and focused #80 suite results from the microVM. | pre-merge |

## Steps

1. `web/public/app.js:202–215,964–1035,1277–1308,1369–1455,1467–1515`, `web/public/index.html:67–88,138–164`, `web/public/style.css:99–112`, `web/test/app.test.js:128–160,458–494,591–721`. Add the initially hidden `#call-readiness` status, near the bound project and call controls, and `#project-board-link` pointing to the existing board with `id="project-board"` and a focusable fragment target. Update the board shortcut only on a successful scoped board render or when that read is denied. Enhance the project share panel using a dedicated stable `#share-progress` status for state changes, retaining `#share-status` for decision feedback. All new status elements use `role="status"` with atomic, polite announcements. Show plain text alongside existing controls and use existing theme tokens and focus styles. Avoid duplicate status text and preserve focus when the same share control remains available. Wire these changes only after the existing `projects` gate and successful slug resolution.

   Map `joining` to **Connecting**, `lobby` to **Waiting for admission**, and terminal `left`, `removed`, `error`, `stopped` or scoped `ended` to **Call ended**. Show **No call running** for confirmed idle on a page that has observed no call. An `in-call` event can use hearing replayed before it. Show **Checking hearing** with unknown input or startup `own`, **Unable to hear** with `captions-off` or `no-audio`, and **Ready for questions** with `captions` or `own` bearing a numeric `dropped` count. `web/call.js:1014–1016` seeds `own` without that field. `web/call.js:889–900` forwards the input-path updates. Label the mode in the guidance and ask a participant to try “Hey Factory…” when ready. Report `notice-failed` separately in the guidance. It preserves prior evidence from the same stream and leaves replay with no such evidence at **Checking hearing**. Greeting and mic observations stay independent. Ask the host to admit Factory in the lobby; check captions availability when captions are off, and mention switching to Own transcription on rejoin only where the event does not report `notConfigured`. For `no-audio`, ask a participant to check their microphone and speak, then suggest rejoining with Captions if needed. Use fixed guidance for documented join codes and start failures (`lobby-timeout`, `denied`, `auth-required`, `blocked-by-admin`, `bad-link`, `stt-not-configured`), with a generic retry message as fallback. Preserve specific termination guidance through `stopped` and `ended`.

   Use the status poll's matching project ID and generation to own the scoped stream. Ignore older status responses and callbacks from a retired stream. On disconnect, clear live claims and use the next status poll and SSE replay to recover. Clear per-call hearing and share observations when generation changes or the call ends, and keep other-project busy text generic. On the project path use scoped SSE replay as the source for share rows and keep the existing scoped GET for `can_approve`, defaulting to false. This keeps a slow GET from restoring an old share. Consume only events for the current stream, ignore mismatching share project or generation when present, and retain the existing scoped mutation URL, hash and Stop ID. Keep legacy share rendering and lists on the legacy path. Give board proposals an **Awaiting approval** label, approved or starting shares **Starting share**, running shares **Sharing board**, and stopping shares **Stopping share**. Keep failure or unavailable guidance until the next board proposal or call end. Remove stopped, rejected and expired rows. Keep investigation-log shares distinct, preserve Approve and Reject for approvers, and keep Stop available under its existing member semantics. Known disabled, missing desktop or too-large reasons direct the user to the scoped board, when available. Other reasons suggest the board or retry when ready. Use the existing action result treatment for HTTP refusals and text-only rendering for event data.

   Use the new readiness status in place of the existing raw state and hearing announcements on the resolved project page. Before changing `app.js`, add a red regression in the existing project-page harness: drive a matching-project call to a running board share, verify Stop is present, switch to another project's busy slot, then deliver an old stream callback and delayed share response. Assert the old Stop control is gone and cannot return. The original page fails this assertion using its existing share panel. Add focused tests for ready text resetting on the same transition or a same-project replacement, both event orders, lobby retry, hearing modes and missing evidence, notice failure live and on replay, `notConfigured`, mic and greeting, terminal guidance, reconnect, malformed data, project-off and unresolved paths, member versus approver decisions, share stages and reasons, duplicate refresh, hidden board link on denied reads, and existing scoped requests including Leave. Verify with `node --test web/test/app.test.js web/test/server.test.js`.

   Deps: none
   Traps: A numeric zero is a valid `dropped` count. Use the observed hearing event in Auto mode. `notice-failed` may be the only hearing event on reload. Keep the project ID, generation and share ID tied to the current controls. A generic busy message carries no foreign call or share data. Never infer an unreported share refusal from silence or from unrelated output.

2. `web/test/shell-browser.test.js:1–10,33–99`. Extend the existing Playwright/Chromium harness with a browser fixture that opens `/p/alpha` through the real page route with a fake CFactory source, synthetic roles and controlled same-origin call/share events. Drive the fixtures to cover lobby, captions off, ready and ended, plus awaiting approval, running and a failed share. Assert text, `role="status"`, polite atomic updates and no repeat announcement or focus loss on an identical share refresh. On a narrow viewport, tab through the meaningful Join, Leave, board and approval controls as they become available. Activate the board link with the keyboard and verify the focusable project board fragment. Check the member and approver views and denied project or member access. Use `#call-readiness`, `#share-progress`, `#project-board-link` and `#project-board` as agreed markup targets. Run in the disposable microVM with `CHROMIUM_BIN=<chromium> node --test web/test/shell-browser.test.js` and require the readiness fixture to report a pass. The fixture can be authored independently against the markup contract in step 1.

   Deps: none
   Traps: Use synthetic data and fixture events. Ensure browser executable discovery cannot quietly turn the acceptance fixture into a skip. Assert accessibility semantics and keyboard behavior the harness can observe. Consent, actual admission and microphone or screen output in a hosted call require separate evidence.

3. The lead runs the targeted checks below in a disposable microVM with the existing lockfiles, including #80's approved caption turn-completion and Chromium dialog regressions. Confirm the step 1 regression failed for stale call state or controls on the original code and passes after the change. Record runs and skip counts in this plan's Evidence section. Refresh `graphify-out/**` with `graphify update .` per `CLAUDE.md`. Obtain the listed reviews before the PR.

   Deps: 1, 2
   Traps: Keep fixture output separate from hosted evidence. Use the team's authorized microVM host and synthetic inputs.

## Post-merge

1. After separately authorized deployment, the lead may verify the project entry path in the authorized test Meet. Observe admission, the transition from captions unavailable to ready if it occurs, a board-share proposal and call end. Use the existing #80 acceptance scenarios if that check is still pending and leave their proposals unapproved. Record which conditions occurred. Fixture tests supply pre-merge evidence for forced hearing or share failure.

## Tests

- `node --test web/test/app.test.js web/test/server.test.js` passes the project, scope, share and legacy page fixtures.
- `CHROMIUM_BIN=<chromium> node --test web/test/shell-browser.test.js` passes the project-page browser fixture in the microVM without skips.
- `node --test core/test/hearing.test.js core/test/actions.test.js core/test/claude-cli.test.js web/test/call.test.js web/test/actions.test.js web/test/investigations.test.js` passes the approved #80 focused checks.
- `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/*.test.js` passes the #80 dialog fixture in the microVM without browser skips.

## Rollback

Revert the page and test changes together to restore the previous project call UI. The slice makes no schema or runtime configuration changes. The lead owns any hosted rollback.

## Deviations

None yet.

## Evidence

Pending implementation and verification.

## Review triage

Pending review.
