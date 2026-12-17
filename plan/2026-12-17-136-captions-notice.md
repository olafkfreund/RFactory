---
status: draft
issue: 136
tiers:
  1: "standard — new branch in bot/run.js's captions handler that writes to the Meet page, with a new regression test in bot/test/run.test.js"
  2: "light — live check, changes no code"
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

In `bot/run.js` `captions(on)` (`:464-471`), which handles both `captionsReady` and `captionsState` (`:653-654`): when `on` is true and the platform is Meet in captions mode (the same condition that starts `watchCaptionsDialog`), run one `page.evaluate` on `call._inner.page`. If `#vibeconf-status`'s text starts with `Notice: an unhandled Meet dialog appeared: "Captions and translation"`, set it to `Participating in Meet` and its class to `status active`, as the provider's `sendStatus` does (`:1723-1735`). Errors are ignored, because the page may be navigating. It uses the private page, like the mic read (`:487`) and `watchCaptionsDialog`, so it is marked `shortcut:`.

Why this is safe: the sweeper posts the notice while captions are still off, because the pop-up still offers "Turn on captions". So the captions-on report always comes after the notice, and the sweeper never posts it again for the same title. A notice about some other dialog is left alone.

Alternatives rejected:
- Patch the provider (raise the flag inside `setCaptions`). That needs patch-package, a new dependency, or a fork of a third-party package.
- Pre-seed the provider's `_unknownModalNotified`. It is block-scoped inside an init script (`hosts/playwright/index.js:237`), so it cannot be reached.
- Close as a false alarm. The owner chose the fix (2026-12-17).
- Raise an upstream issue on wanderingstan/vibeconf-app. That posts outside this repo; it can be offered separately and is not part of this plan.

Risks: if Meet ever shows this pop-up on its own and it really blocks the call, the notice is cleared once captions report on. That is correct, because captions on means the pop-up did not stop the bot hearing. The pop-up is not closed by this change, and `watchCaptionsDialog` (#80) still handles it as before.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 captions-on report clears only the captions-dialog notice | new Chromium test in bot/test/run.test.js: `cd bot && node --test test/run.test.js` passes | pre-merge |
| O2 live call: captions on, bot answers, no notice | live test call with an observer after the image rebuild and gitops bump; observer screenshot | post-merge |

## Steps

1. `bot/run.js:464-471` and `bot/test/run.test.js` (next to the captions-dialog test at `:153-232`): add the banner reset in `captions(on)` as the Design says, plus a Chromium test.
   The test renders `<div id="vibeconf-status" class="status">` with the notice, fires captions on, and expects `Participating in Meet` with class `status active`. It also checks that a different notice (for example `"Settings"`) and `Participating in Meet` are unchanged, and that captions off changes nothing. Add a fake-page case: an `evaluate` that throws must not break the handler, and the `captions` message must still be sent. → verify with `cd bot && node --test test/run.test.js`
   Deps: none
   Traps: `captions()` runs twice back to back (`captionsReady` then `captionsState`), so the reset must be idempotent; `closing` guards it like the other calls; keep the chat-line latch unchanged.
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

Revert the merge commit and bump the runner pin back to the previous digest in factory-gitops.

## Deviations

None yet.

## Evidence

## Review triage
