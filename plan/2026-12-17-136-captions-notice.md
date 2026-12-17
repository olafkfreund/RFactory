---
status: approved
issue: 136
tiers:
  1: "standard — new branch in bot/run.js's 1 s captions-dialog watcher that writes to the Meet page, with a new regression test in bot/test/run.test.js"
  2: "light — runs the existing bot suite and graphify update, changes no source"
reviewers:
  - codex # Plan reviewer (agent-team on): checks the cause and the reset condition before any code.
  - codex (diff) # Diff reviewer, fresh read-only: the manager (Claude) implements, so another provider reviews.
files:
  - plan/2026-12-17-136-captions-notice.md
  - bot/run.js
  - bot/test/run.test.js
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: clear the false "unhandled Captions and translation dialog" notice from the bot's banner

## Why

In the #134 live check (2026-12-17) the bot's shared view showed:

> Notice: an unhandled Meet dialog appeared: "Captions and translation" (buttons: Turn on captions / Turn on speech translation). It may be blocking the call UI; ...

The bot still hears. The kept screenshot (`~/.config/rfactory-verify/record/rf134-2026-12-17/view.png`) shows the captions toolbar button pressed and the bot's own greeting as a caption line.

The cause is in the provider, `@vibeconferencing/calls` 0.1.0-alpha.3 (third-party, from npm):

- `setCaptions` (`providers/google-meet-provider.js:135-164`) opens the "Captions and translation" pop-up itself and keeps it open for up to about 2 s while it looks for the toggle.
- It does not raise `_settingsDialogInProgress`, the flag the Settings walk uses (`:3790`, `:3930`) to tell the 1 s dialog sweeper "this dialog is ours".
- So the sweeper (`:439-471`) sees the pop-up while captions are still off, and posts the notice once per title with `sendStatus`. The notice stays in the in-page banner (`#vibeconf-status`) until another status replaces it, which may never happen.

Participants see the bot's view, so the notice tells them the call may be blocked when it is not.

## Proposed outcome

- **O1.** When the provider reports captions on, the bot's banner no longer shows the "Captions and translation" unhandled-dialog notice. It shows the provider's in-call status, `Participating in Meet`. Any other banner text, other notices included, is left unchanged.
- **O2.** In a live test call with the rebuilt bot, captions come on, the bot answers a spoken "hey Factory" question, and the bot's view shows no captions-dialog notice.

## Design

Reconcile on every tick, not on one event:

- `captions(on)` (`bot/run.js:464-471`) already runs for `captionsReady`, `captionsState` and the first-caption fallback (`:649-654`), in no guaranteed order. It also records the latest value in a new `captionsOn` variable.
- `watchCaptionsDialog` (`:231-254`) already runs every 1 s on Meet in captions mode until the call closes. Each tick, when `captionsOn` is true, it runs one `page.evaluate` on `call._inner.page`. If `#vibeconf-status`'s current text starts with `Notice: an unhandled Meet dialog appeared: "Captions and translation"`, it sets the text to `Participating in Meet` and the class to `status active`, as the provider's `sendStatus` does (`:1723-1735`).
- The check reads the banner inside the page on each tick, so any other text, a newer warning included, is left alone.
- Errors are ignored, because the page may be navigating. It uses the private page, like the mic read (`:487`) and the existing watcher, so it is marked `shortcut:`.

Why per tick: `setCaptions` clicks the toggle, then waits 250 ms before closing the pop-up (`providers/google-meet-provider.js:148-160`). So a captions-on report can arrive before the sweeper (`:439-471`, about every 1 s) posts the notice. A one-time reset on the event would miss it (Codex plan review r1 F1). Within one provider page script the sweeper posts a given title only once (`:459-460`), so after one reset the notice does not come back. If it did, the next tick would clear it again.

Alternatives rejected:
- Patch the provider (raise the flag inside `setCaptions`). That needs patch-package, a new dependency, or a fork of a third-party package.
- Pre-seed the provider's `_unknownModalNotified`. It is block-scoped inside an init script (`hosts/playwright/index.js:237`), so it cannot be reached.
- Close as a false alarm. The owner chose the fix (2026-12-17).
- Raise an upstream issue on wanderingstan/vibeconf-app. That posts outside this repo; it can be offered separately and is not part of this plan.

Risks: one extra `page.evaluate` per second while captions are on; it reads one element. If Meet ever shows this pop-up on its own and it really blocks the call, the notice is cleared once captions report on. That is correct, because captions on means the pop-up did not stop the bot hearing. The pop-up is not closed by this change, and `watchCaptionsDialog` (#80) still handles it as before.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 captions-on report clears only the captions-dialog notice | new Chromium test in bot/test/run.test.js: `cd bot && node --test test/run.test.js` passes | pre-merge |
| O2 live call: captions on, bot answers, no notice | live test call with an observer after the image rebuild and gitops bump; observer screenshot | post-merge |

## Steps

1. `bot/run.js` (`captions()` `:464-471`, `watchCaptionsDialog` `:231-254`) and `bot/test/run.test.js` (next to the captions-dialog test at `:153-232`): record `captionsOn` and add the per-tick banner reset as the Design says, plus a Chromium test driven by the watcher's 1 s timer, as the existing test does. Cases:
   - (a) the notice is present, then captions turn on, and the next tick restores `Participating in Meet` with class `status active`;
   - (b) captions turn on first, the notice is written afterwards, and the next tick clears it with no further captions event;
   - (c) captions turn on, then off, then the notice is written, and it stays;
   - (d) a different notice (`"Settings"`) and other text stay unchanged while captions are on;
   - (e) the existing dismissal assertions still pass.
   Also confirm the test ran (not skipped for a missing Chromium). → verify with `cd bot && node --test test/run.test.js`
   Deps: none
   Traps: `captionsReady`, `captionsState` and the first-caption fallback fire in no guaranteed order and more than once, so the reset is idempotent and reads only the latest `captionsOn`. `closing` guards it like the rest of the watcher. Keep the chat-line latch and the dismissal logic unchanged.
   Skills: none
2. Pre-merge checks: run the full bot suite, then `graphify update .`. → verify with `cd bot && npm test`
   Deps: 1
   Traps: none
   Skills: none

## Post-merge

1. Rebuild the runner and guest images from main with `deploy/k3d/import-images.sh`. Pin server-0's runner digest and merge straight away; the import removes older images, and the runner uses imagePullPolicy Never. Then bump factory-gitops by hand, because GITOPS_PAT is unset.
2. Run a live test call into the test Meet with an observer. Ask "hey Factory" a question, save the observer screenshot, and post O2's result on #136. Stop the call with `DELETE /api/call` and the body `{"generation": N}`.

## Tests

- `cd bot && node --test test/run.test.js`: all pass, the new test included. It is skipped without Chromium, so check that it ran.
- `cd bot && npm test`: all pass.

## Rollback

Revert the merge commit on main. Then rebuild the runner and guest images from the reverted main with `deploy/k3d/import-images.sh`, check that the new runner image is present on server-0, and pin that digest in factory-gitops. Do not just restore the old pin: the import removes older images from the nodes and the runner uses imagePullPolicy Never, so the old digest may be gone (Codex plan review r1 F3).

## Deviations

None yet.

## Evidence

- 1: bot/run.js
- 1: `RF_TEST_CHROME=chromium RFACTORY_REQUIRE_BROWSER=1 node --test --test-name-pattern='#136|captions' test/run.test.js` → 12 pass, 0 fail, 0 skipped (both new #136 tests ran)
- 1 red: `git checkout bot/run.js` then `node --test --test-name-pattern='#136' test/run.test.js` → 0 pass, 2 fail
- 2: `cd bot && RFACTORY_REQUIRE_BROWSER=1 node --test` → 99 pass, 0 fail, 0 skipped; `graphify update .` → exit 0
- O1: bot/test/run.test.js

## Review triage

- codex r1: 4 findings
- codex r1 F1 [blocker] captions-on can arrive before the notice (toggle clicked 250 ms before the pop-up closes), so a one-time reset misses it => fixed (Design and step 1: reset every watcher tick on the latest captions state)
- codex r1 F2 [blocker] the O1 test always writes the notice first and would pass with the race intact => fixed (step 1 cases b and c, and the check that the test ran)
- codex r1 F3 rollback restores a digest the import may have removed => fixed (Rollback rebuilds from the reverted main and pins that digest)
- codex r1 F4 step 2's tier text said live check, but the step runs the suite => fixed (tiers 2 text)
- codex-diff r1: 1 finding
- codex-diff r1 F1 [blocker] O1 unverified: the reviewer's Chromium launches failed with EROFS creating /tmp/playwright-artifacts-* in its read-only sandbox (94 pass, 5 fail, all five browser launches) => rejected: reviewer environment, not the code; the manager's run with RFACTORY_REQUIRE_BROWSER=1 passed 99/99 with 0 skipped (Evidence 2), and the new tests fail without the fix (Evidence 1 red)
