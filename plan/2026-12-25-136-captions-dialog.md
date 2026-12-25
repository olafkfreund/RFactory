---
status: approved
issue: 136
tiers:
  1: "standard — the captions watcher reports the banner state, with a regression check in bot/test/run.test.js"
  2: "light — three entries in the callevents.js log classes and their filter assertion"
reviewers:
  - codex (diff) # the manager implements, so another provider reviews the diff
files:
  - plan/2026-12-25-136-captions-dialog.md
  - bot/run.js
  - bot/test/run.test.js
  - desktop/verify/callevents.js
  - desktop/verify/verify.test.js
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: report the captions-dialog notice state, so #136 O2 can be proven

## Why

The fix is merged (plan `2026-12-17-136-captions-notice`, O1). Its O2 is half proven: on 2026-12-23 captions came on and the bot
answered. "No notice on the bot's view" is not proven. Nothing logs the banner (`#vibeconf-status`, on the bot's own Meet page),
shared pages hide the status bar by CSS (`desktop/guest/agent/share.js:136`), so an observer screenshot proves nothing, and a
screenshot of the bot's own view needs control of its desktop.

## Proposed outcome

- **O1.** While captions are on, the call's event stream says whether the bot's banner carries the captions-dialog notice. It carries no page text.
- **O2.** In a live captions call with the new images, the bot answers a spoken question and the last report is "absent".

## Design

`clearCaptionsNotice` (`bot/run.js:278-286`) already reads the banner every second while captions are on. Its `page.evaluate`
returns one of three fixed words: `no-banner` (element missing, so nothing is proven), `cleared` (the notice was there and was
reset), `absent`. When the word differs from the last one, the worker sends `log("captions notice: <word>")`. `web/call.js`
already forwards worker log lines in platform mode. `callevents.js` maps the three lines to classes for its text-free mode.

Rejected: a screenshot through the desktop (needs control of the bot's desktop); forwarding the provider's `Status:` console
lines (carries page text); a new event type (web and UI changes for one check).

Risk: up to a few extra log lines per call in the Call log. Only changes are reported.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 banner state is reported, fixed words only | `cd bot && node --test test/run.test.js` and `node --test desktop/verify/verify.test.js` | pre-merge |
| O2 live call: bot answers, last report is absent | the lead's O2 script, every line PASS | post-merge |

## Steps

1. `bot/run.js` (`:278-286`, plus one `captionsNotice` variable next to `captionsOn` at `:77`): return the word from the
   evaluate, and log it when it is truthy and differs from the last. In `bot/test/run.test.js`, extend the Chromium `#136`
   test: after each `advance()` case, assert the `captions notice:` lines in `s.out` (`absent`, `cleared`; no line while captions
   are off; no repeat for an unchanged state). Then, with captions on, remove `#vibeconf-status`, advance, and assert
   `captions notice: no-banner`, so a missing element never reads as `absent`. → verify with `cd bot && RFACTORY_REQUIRE_BROWSER=1 node --test test/run.test.js`
   Deps: none
   Traps: fake pages in other tests may return undefined from `evaluate`, so log only a truthy word. The `if (!captionsOn || closing)` guard stays.
   Skills: none
2. `desktop/verify/callevents.js` `LOG_CLASSES`: add `captions notice: absent|cleared|no-banner` as
   `captions-notice-absent|-cleared|-no-banner`, with one filter assertion in `desktop/verify/verify.test.js`.
   → verify with `node --test desktop/verify/verify.test.js`, then `cd bot && npm test` and `graphify update .`
   Deps: 1
   Traps: timings mode must keep no message text.
   Skills: none

## Post-merge

1. With no call running, from merged main: `deploy/k3d/import-images.sh guest-kubevirt-boot-image guest-kubevirt-disk-image`.
   The import removes the old guest images, so straight away pin both digests and the printed `RF_GUEST_CMDLINE` in
   `deploy/k8s/rfactory-desktops/runner.yaml`, commit on main, and confirm the ArgoCD app `rfactory-desktops` is Synced and
   the runner rolled out. The runner image needs no rebuild (`deploy/images/default.nix` does not include `bot/`).
2. Run the lead's O2 script (one synthetic call, project 5d78d4b9-35f9-4445-92c1-78f3ff60a494) and post its PASS lines on #136. Close #136.

## Tests

As in Done when; all pass, and the Chromium test is not skipped.

## Rollback

Revert the merge commit, rebuild the same two guest images from the reverted main with `deploy/k3d/import-images.sh`, and pin
them and the printed `RF_GUEST_CMDLINE` in `deploy/k8s/rfactory-desktops/runner.yaml` as in Post-merge 1.

## Deviations

None yet.

## Evidence

- `cd bot && RFACTORY_REQUIRE_BROWSER=1 RF_TEST_CHROME=$(command -v chromium) node --test test/run.test.js` -> 82 pass, 0 fail, 0 skipped
- `node --test desktop/verify/verify.test.js` -> 100 pass, 0 fail
- `cd bot && npm test` -> 105 pass, 0 fail, 0 skipped
- `cd core && node --test` -> 786 pass, 0 fail, 1 skipped
- `cd web && node --test` -> 990 pass, 0 fail
- `graphify update .` -> exit 0
- After the diff review: `graphify update .` -> exit 0; `bot` `npm test` -> 104 pass, 1 fail (the `#136` Chromium test, host load
  above 80), then `test/run.test.js` three times -> 82 pass, 0 fail each; `verify.test.js` 100 pass; `core` 786 pass, 0 fail,
  1 skipped; `web` 990 pass, 0 fail

## Review triage

- claude-plan, high, wrong deploy path (factory-gitops): accepted. The guest pins are in `deploy/k8s/rfactory-desktops/runner.yaml`
  (lines 49-51), ArgoCD syncs that path from this repo's main, and `import-images.sh` removes older versions of what it imports.
  Post-merge and Rollback rewritten; the O2 script comment and live-check notes corrected.
- claude-plan, low, `no-banner` untested: accepted. Added to step 1.
- claude-diff, round 1: no code defect, one process finding.
- claude-diff, low, plan still `status: draft` and untracked: accepted, no code change. Left to the lead: record the owner's
  approval as its own `docs(plan): approve` commit before committing the code.
- agy-diff r1: 0 findings
