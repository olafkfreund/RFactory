---
status: approved
issue: 52
spec: spec/2026-12-03-52-project-call-readiness.md
coders:
  1: codex  # Call and share observations have to remain scoped when requests and streams overlap.
  2: agy    # Chromium fixture work against the markup and API contract from step 1.
tiers:
  1: "heavy — server and client changes guard project identity and controls across asynchronous streams and reads"
  2: "standard — browser coverage for accessible announcements, keyboard use and the project entry path"
  3: "standard — lead-run disposable microVM checks and repository graph refresh"
reviewers:
  - "codex (diff) — verify project isolation in response bodies, the generation handshake and caller compatibility"
  - "agy (diff) — review in plan mode for keyboard and live-region behavior, replay wording and coverage of the accepted plan"
files:
  - web/server.js
  - web/public/app.js
  - web/public/index.html
  - web/public/style.css
  - web/test/app.test.js
  - web/test/server.test.js
  - web/test/shell-browser.test.js
  - core/src/rfactory-client.js
  - core/test/rfactory.test.js
  - desktop/verify/readiness.sh
  - desktop/verify/callevents.js
  - desktop/verify/verify.test.js
  - docs/desktop-startup-timing.md
  - graphify-out/**  # Generated graph refresh required by CLAUDE.md.
  - plan/2026-12-03-52-project-call-readiness.md
dependencies: []
---

# Plan: Show Factory's readiness on the project call page

Use the existing `projects` switch and resolved `/p/<slug>` page. Combine call state, selected captions mode and observed audio evidence in one status beside the existing controls. Show board-share progress and failure guidance and link to the board after a successful scoped read. Preserve the member and approver gates, project binding, hash-bound decisions and generation-qualified Leave.

**Scope decision and cost.** The project page needs server-side call and grant status scoping and a generation-checked SSE open. Ship the server and page changes together and migrate the CLI and desktop verification uses of the changed status contract. Global call status retains slot flags and drops project and generation fields. Generic grant status retains role and availability flags without a generation. The desktop probe requires the new scoped status shape before taking ownership of cleanup. The timing runbook loses the idle generation lookup. The server adds one replay boundary frame for generation-checked subscribers. Captions wording and historical share guidance use the existing producer data.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The bound project and readiness are visible with guidance for the observed state. | DOM and server regressions cover seed-only admission, slot reservations, exact scoped call and grant requests and response bodies, and same-project replacement between poll and stream open. | pre-merge |
| O2 Board share status and recovery are visible, with the board link for viewers with access. | DOM tests cover share events, both replay histories, scoped reads, permitted controls and failed access. | pre-merge |
| O3 A keyboard or screen-reader user can get the status and reach the existing controls. | Chromium checks the empty live region is exposed before the first proposal, then updated in place, and verifies focus and keyboard navigation on the real page. | pre-merge |
| O4 Project entry and approved #80 captions checks run using a disposable microVM. | Lead records the Chromium, focused #80 and desktop probe results, including zero DELETE requests after a foreign legacy status. | pre-merge |

## Steps

1. `web/public/app.js:202–215,964–1035,1277–1308,1369–1455,1467–1515`, `web/public/index.html:67–88,138–164`, `web/public/style.css:99–112`, `web/test/app.test.js:128–160,458–494,591–721`. Add the initially hidden `#call-readiness` near the bound project and call controls, and `#project-board-link` pointing to the existing board with `id="project-board"` and a focusable fragment target. Show the shortcut after a successful scoped board render and hide it if the read is denied. On successful project resolution expose the empty, stable `#share-progress` before opening the stream. Place it outside `#share` and every hidden ancestor. Keep `#share-status` for decision feedback. Use polite, atomic `role="status"` elements and update text only when it changes. Preserve focus when the same control remains available.

   Map `joining` or a matching call awaiting state to **Connecting**, `lobby` to **Waiting for admission**, and `left`, `removed`, `error`, `stopped` or scoped `ended` to **Call ended**. Show **No call running** for confirmed idle on a page that has observed no call. An `in-call` event can use hearing replayed before it. After admission show **Checking hearing** with unknown input or seeded `own`, **Checking captions** with `captions-off`, **In call · Captions mode** with `captions`, **Unable to hear** with `no-audio`, and **Ready for questions** with `own` bearing a numeric `dropped` count. Invite people to try “Hey Factory…” in Captions mode or when Own transcription is ready. Captions mode leaves input unverified. Ask the host to check captions availability while checking captions, with Own transcription on rejoin only when `notConfigured` is absent. For `no-audio` ask a participant to check their microphone and speak, then suggest rejoining with Captions if needed. For Own transcription while checking hearing ask someone to speak briefly. Report `notice-failed` separately so the host can relay how to address Factory. Keep prior evidence from the same stream and use **Checking hearing** when replay contains only that notice. Mic and greeting leave readiness unchanged. Use the fixed join-error guidance in the spec and preserve specific terminal guidance through `stopped`, `ended` and idle after a known call.

   Wire polling and SSE after the `projects` gate and successful slug resolution. Poll `?project=<id>` and pass both project and the returned generation to EventSource. Show generic busy for a foreign call and **A call is starting** for a reservation, with Join and Leave disabled in both cases. Restore Join on idle after a failed bind. Hold Leave and share actions until `replay-complete` for the requested generation. Close on `starting`, `busy`, `idle`, `stale-generation`, `ended` or connection loss and refresh scoped status. Prevent automatic reuse of the old EventSource URL. Show status unavailable on loss until a fresh poll and replay recover it. Ignore stale polls and retired callbacks. Clear readiness and share observations and permissions as soon as the current stream is retired or the scoped status ceases to match it. Send Leave with the validated generation.

   Use scoped SSE for share rows and the scoped GET for `can_approve`, defaulting to false and discarding stale responses. Ignore mismatching share project or generation when present. Keep existing scoped mutation URLs, hash and Stop ID. Label proposed **Awaiting approval**, approved or starting **Starting share**, running **Sharing board**, and stopping **Stopping share**. Remove stopped, rejected and expired rows. Keep investigation-log shares distinct, Approve and Reject for approvers, and Stop with its existing member semantics. Direct known disabled, missing desktop or too-large cases to the board if available. For other reasons suggest the board or trying again when ready. Preserve HTTP refusal handling and text-only rendering.

   During replay, build share rows per ID and show a single **An earlier board share failed or was unavailable** notice at `replay-complete` if any retained board failure or unavailability appears. A live proposal clears the notice, a live failure replaces it with applicable guidance and call end clears it. Test A proposed → A failed → B proposed and A proposed → B proposed → A failed. The live page clears the first failure on B's proposal and shows the second failure. Both reloaded pages show the same historical notice and B's **Awaiting approval** row because both snapshots contain failed A followed by pending B.

   Use the new readiness status in place of raw state and hearing announcements on the resolved page. Test live admission and replay with only lifecycle events and the actual producer seed from `web/call.js:960,1014–1016`: Teams `captions`, Meet `captions-off`, and Own transcription `own` without `dropped`. Assert the mode or checking label and no verified hearing claim. Separately exercise Meet updates from `web/call.js:889–892`, numeric own input including zero, both event orders, lobby retry, `notConfigured`, notice failure, mic and greeting, terminal guidance and malformed data. Assert exact scoped poll and SSE request URLs. Change the denied-resolution and picker-only tests to expect zero call status requests, including after advancing the timer, and no streams. Exercise reservation through successful start and failed bind through idle, with Join disabled during the reservation.

   Before editing `app.js`, add a red regression using the existing share panel. Drive a matching call to a running board share, assert Stop is visible, poll generic busy, and deliver an old stream callback and delayed share GET. Assert Stop disappears and cannot return. Separately replace A with B on the same project between A's poll and SSE open. Assert the stale stream closes and leaves readiness and Leave/Stop controls unset until the B-qualified poll and replay restore them. Verify reconnect, member and approver decisions, share stages and reasons, duplicate refresh, denied board reads, scoped Leave and legacy rendering. Verify step 1 with `node --test web/test/app.test.js web/test/server.test.js core/test/rfactory.test.js desktop/verify/verify.test.js`.

   Implement the server contract in `web/server.js:475–477,521–548` and extend `web/test/server.test.js:730–740,777–861,2004–2022`. Keep the member gate and require a single exact allowlisted project ID when supplied, with `403 {error:'project-not-allowed'}` for invalid scope. Scoped status returns `{running,starting,busy}` plus `generation` only for a matching running call. Reserved status is `{running:false,starting:true,busy:false}`, foreign status is `{running:false,starting:false,busy:true}`, and idle has all three flags false. Unscoped status returns only global `{running,starting}`. Validate a supplied event generation as a single canonical positive safe integer and reject malformed values or generation without project with `400 {error:'bad-request'}`. Check slot, project and generation before replay and subscription in the same synchronous turn. Reservation, idle, foreign and stale same-project requests each get only `{type:'starting'}`, `{type:'idle'}`, `{type:'busy'}` or `{type:'stale-generation'}` and close. Unscoped project-mode streams get only the generic slot frame and close. A successful generation-checked stream sends snapshot, `{type:'replay-complete'}`, then live events until `ended`. Existing direct project-only readers attach to the matching call at open and follow it through its end. Preserve projects-disabled behavior and existing event visibility filters.

   Assert exact JSON bodies and parsed SSE frames for foreign, unscoped, denied, malformed and reserved requests. Poll A, replace it with B on the same project, and subscribe using A's generation. Assert the mismatch frame is the only frame, the stream closes, and a fresh B-qualified connection replays B and emits replay completion. Use a gated bind to verify reservation followed by success, and a separate gated bind rejection to verify return to idle. Update project-mode SSE tests that expected metadata in busy and the replay-boundary fixture to use a generation-checked URL.

   Scope `GET /api/call/grant` in `web/server.js:430–433` with the member gate and the same supplied-project validation as call status. In project mode include `generation` only for a running call in the requested project. Foreign, idle and unscoped reads return exactly `{grant:null,pending:false,can_verify:false,can_approve:<viewer role>,scheduled:false,display_ready:false}`. Keep the matching status shape, grant mutation checks and the projects-disabled response. Before the change, add exact-body assertions in `web/test/server.test.js:682–688,739–759` for matching, foreign and truly unscoped requests while a grant is active. Exercise both role values, idle after a call, invalid project and the project-disabled response. Keep matching request, verify and revoke assertions. In `web/test/app.test.js:496–545`, assert that `wireElevation()` sends the scoped GET on the resolved page and still uses the matching generation in grant mutations.

   Migrate status consumers. In `core/src/rfactory-client.js:59–85,214–234` and `core/test/rfactory.test.js:215–236,269–318`, keep the global CLI status at slot flags, and scope CLI Leave's status request to the supplied ID. Fall back to slug resolution only for a specific project-not-allowed response, preserving exact-ID Leave during a catalog outage and normal authentication errors. Require a valid running generation and refuse a legacy response identifying another project. CLI `heard` retains direct project-only observation, treats `starting` as a terminal slot event and strips fields from `busy`. Assert CLI request paths and bodies, foreign refusal and catalog outage behavior.

   In `desktop/verify/readiness.sh:12–34,95–116,225–247`, use the configured encoded project for the post-start status lookup. Assign `GEN` only after a successful status request yields a single JSON object with exactly `running:true`, `starting:false`, `busy:false` and `generation` as a positive safe integer. All legacy bodies fail this check. On validation failure exit with `GEN` empty, which leaves `extra_cleanup` unable to send a call DELETE. Pass a validated generation to `desktop/verify/callevents.js:44–73` using an optional generation argument. The reader treats starting and stale-generation as terminal refusals and skips the replay boundary in its output. Keep the global flags for verifying an idle slot after stop. In `desktop/verify/verify.test.js:77–102,134–259`, exercise the scoped URL and generation argument with the new response. Run the real script under the dry-run harness with a successful POST and a foreign legacy response containing `{running:true,starting:false,generation:7,project:{id:'foreign-project'}}`. Assert the start succeeded, the scoped GET was made, validation failed before the reader started, and the complete mock HTTP log contains zero DELETE requests after the real exit trap. Also assert a valid scoped response is accepted and normal stop carries the validated generation. In `docs/desktop-startup-timing.md:19–24`, document using generation 1 on a known unused test process or the previously observed generation plus one in the same isolated process with no intervening starts. Keep capture armed before Join, verify the predicted generation against the running call's scoped status, and rerun with a known baseline if the prediction cannot be verified.

   Deps: none
   Traps: A numeric zero is valid `dropped` evidence. Captions seeds and observations can share the same shape. Replay order is not share chronology. Keep project and generation out of generic responses, including unscoped status. Never infer an unreported share refusal from unrelated output.

2. `web/test/shell-browser.test.js:1–10,33–99`. Extend the existing Playwright/Chromium harness with a fixture opening `/p/alpha` through the real page route with a fake CFactory source, synthetic roles and controlled same-origin call/share events. Drive lobby, Checking captions, Captions mode, audio readiness and ended. Hold the first proposal and assert that the empty `#share-progress` is exposed outside the hidden `#share` panel. Keep a reference and verify the proposal changes that same node's text to **Awaiting approval**. Exercise running and failure announcements. Assert `role="status"`, polite atomic updates, and no repeated announcement or focus loss on an identical refresh. On a narrow viewport tab through Join, Leave, board and approval controls as they become available. Activate the board link with the keyboard and verify the focusable project board fragment. Check member and approver views and denied project or member access. Run in the disposable microVM with `CHROMIUM_BIN=<chromium> node --test web/test/shell-browser.test.js` and require the readiness fixture to pass.

   Deps: 1
   Traps: Use synthetic data and fixture events. Ensure browser executable discovery cannot quietly turn the acceptance fixture into a skip. Assert accessibility semantics and keyboard behavior the harness can observe. Hosted admission and media require separate evidence.

3. The lead runs the targeted checks below in a disposable microVM with the existing lockfiles, including #80's approved caption turn-completion and Chromium dialog regressions. Confirm step 1's red regressions fail against the original code and pass after the change. Record runs and skip counts in Evidence. Refresh `graphify-out/**` with `graphify update .` per `CLAUDE.md`. Obtain the Codex diff review and the agy diff review in plan mode before the PR.

   Deps: 1, 2
   Traps: Keep fixture output separate from hosted evidence. Use the team's authorized microVM host and synthetic inputs.

## Post-merge

1. After separately authorized deployment, the lead may verify the project entry path in the authorized test Meet. Observe admission, the change from Checking captions to Captions mode if it occurs, a board-share proposal and call end. Use the existing #80 acceptance scenarios if that check is still pending and leave their proposals unapproved. Record which conditions occurred. Fixture tests supply pre-merge evidence for forced hearing or share failure.

2. Before closing #52 (2026-12-25, no code change), the lead runs one call at a time, from scratch scripts: an observer guest that joins before the bot proves the chat notice, the greeting naming the project and the spoken answer in captions and own-audio modes; a browser check proves `/p/<slug>` and its sign-in redirect; one click from CFactory's portal switcher proves slice B live item 12.
3. The closing comment states what was not shown live: slice B live items 5-7 (move card, investigate in repository 2, two-repository board share) failed on caption mishearing on 2026-11-27 and have unit tests only, although issue point 5 says investigations and shares follow the call's project. The lead files a follow-up issue for them and links it. If no run starts signed out, the comment also says the full sign-in round trip was not shown.

## Tests

- `node --test web/test/app.test.js web/test/server.test.js core/test/rfactory.test.js desktop/verify/verify.test.js` passes the project and legacy page, scope, generation, share and caller compatibility fixtures.
- `CHROMIUM_BIN=<chromium> node --test web/test/shell-browser.test.js` passes the project-page browser fixture in the microVM without skips.
- `node --test core/test/hearing.test.js core/test/actions.test.js core/test/claude-cli.test.js web/test/call.test.js web/test/actions.test.js web/test/investigations.test.js` passes the approved #80 focused checks.
- `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/*.test.js` passes the #80 dialog fixture in the microVM without browser skips.

## Rollback

Revert the server, page, affected clients, runbook and tests together to restore the previous project call UI and wire contract. This restores the previous identity-bearing responses in project mode. The slice makes no schema or runtime configuration changes. The lead owns any hosted rollback.

## Deviations

- Following diff review, a lost SSE connection retires its controls immediately and waits for the next five-second status poll to reconnect. A slow poll can apply until a newer result applies or its stream retires.
- CLI Leave requires the scoped running flags and a valid generation. It also accepts the legacy running response when its explicit project ID matches the request.

## Evidence

Lead-run, 2026-12-12.

- 1-2 red: with the changed sources from the approved-plan commit (f7eacf5) and the new tests, the step 1 suites → 30 failed (some hung waiting for controls that never appeared); with fe70108 → 179 passed, 0 failed. `node --test desktop/verify/verify.test.js` → 32 passed.
- Review fix red: with `core/src/rfactory-client.js` and `web/public/app.js` from fe70108, `node --test core/test/rfactory.test.js web/test/app.test.js` → 4 failed; with 19ef510 → 63 passed, 0 failed.
- Full on the host: `node --test web/test/*.test.js core/test/*.test.js` → 1093 passed, 1 failed (the known load-timing flake; it passes alone).
- 3, disposable microVM (`hyprland` template, Node 22.23.0, Chromium from the guest system, the worktree at 19ef510 copied in read-only):
  - `node --test web/test/app.test.js web/test/server.test.js core/test/rfactory.test.js desktop/verify/verify.test.js` → 183 passed, 0 failed, 0 skipped. The bare guest has no `jq`, which the verify scripts need, so the first run failed 10 `readiness.sh` cases; with `jq` 1.8.2 from the store on `PATH` all pass.
  - `CHROMIUM_BIN=<chromium> node --test web/test/shell-browser.test.js` → 3 passed, 0 skipped (project-page readiness fixture included).
  - #80 focused checks (`hearing`, `actions`, `claude-cli`, `call`, web `actions`, `investigations`) → 331 passed, 0 failed, 0 skipped.
  - `RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=<chromium> node --test bot/test/*.test.js` → 97 passed, 0 skipped.
- `graphify update .` refreshed `graphify-out/**`.
- Not checked: a live Meet call against the deployed page; the desktop probe against a real hosted RFactory.

## Review triage

- Codex diff review, round 1: P1 CLI Leave accepted an identity-free status; P2 slow polls starved confirmation; P2 SSE reconnect storm; P2 early hearing announcement; P2 Leave errors suggested a new link; P2 evidence missing. The five code findings were fixed in 19ef510 (recorded in Deviations); the evidence is above.
- Codex re-review: no P1 or P2.
- agy diff review (plan mode): READY. One minor note: with no hearing evidence the in-call fallback says "Checking hearing. Ask someone to speak briefly." even when the mode is unknown. Won't fix: it doesn't claim readiness, and an earlier agy run on the pre-fix diff was cancelled as superseded.

claude-plan: review of the 2026-12-25 close-out plan (verdict NOT READY), checked against the code; fixed in the scratch scripts and commands.

- High, greeting check passed on any caption containing "factory": accepted. It now needs "factory here" and a project-name word, matching `greet` in `web/call.js`.
- Medium, a signal or `timeout` left the call running: accepted. SIGINT, SIGTERM and SIGHUP now stop the call by generation, replacing Playwright's handlers (which exit on SIGINT first); `timeout` runs inside `xvfb-run`, at 1800 s, in the background. The signal path was not exercised.
- Low, commands needed an earlier shell's environment: accepted. Each sources `owner.env` and sets `CHROME_PATH`, which that file does not set.
- Medium, "slice B steps 5-7 not asked for by the issue": accepted, the claim was wrong (issue point 5). See Post-merge 3.
- Low, signed-out check accepted 401/403: accepted. It now requires a 302 to another host whose `state` returns to `/p/<slug>` (production answered so for a GET on `/p/x`). The completed round trip still depends on L3; see Post-merge 3.
