---
status: approved
issue: 68
intent: intent/2026-12-12-68-join-refusal.md
---

# Spec: Test whether preloading launcher images brings admission forward

## Design

Choose option (c). Use the live baseline outstanding from step 5 of PR #93. Follow `docs/desktop-startup-timing.md`; the collector already records acceptance, image pulls, the first join click and admission. Derive elapsed time to in-call from the accepted and admitted observations in the same sanitised capture. The bot emits admitted immediately before entering in-call. Count missing endpoints and unsuccessful calls separately.

The candidate change is to put the exact pinned launcher images on the disposable desktop node before the call. The guest boot and root disk images already require local availability. Test this candidate only if cold launcher pulls delay first submission in representative runs and cold starts occur in the intended deployment. The verified cached cohort can serve as the treatment if settings match and image availability is the only planned difference. Otherwise the lead makes a matched comparison. A saving requires an earlier first click and lower median acceptance-to-admission within comparable admission paths, without a lower observed admission rate. Publish sample sizes and ranges. If the data are insufficient or the effect is within observation uncertainty, record an inconclusive result. Keep production rollout outside this experiment.

## Alternatives rejected

- **(a) Shorter backoff after cant-join.** In `bot/run.js`, #49 already retries eligible denials, waits 15 then 45 seconds and shares a 300-second deadline across at most three attempts. The observer also saw consecutive refusals. The issue provides neither a recovery interval nor evidence that retrying earlier would succeed. More refusals could lengthen time to admission. Preserve the existing retry policy.
- **(b) Signed-in Google bot.** This changes the meeting identity and requires the lead to provision and maintain credentials, handle session expiry, and agree account use and meeting-access policy with the owner. The evidence does not establish that signing in improves admission enough to justify that scope.

## Risks

Pulls can overlap scheduling or boot. Stream delivery can shift observed boundaries. Comparing a first-attempt success with a second-attempt success can make the cache effect look larger or smaller. Cached-only production nodes have no cold-pull saving to realise.

## Verification

- O1: Replay each isolated capture. Summarise first click, admission attempt, acceptance-to-admission, refusals and missing endpoints by cache cohort.
- O2: Compare matched cold and preloaded runs, stratified by successful attempt number and listening mode, and report all failures in the admission rate. Record the observed saving and its limits, or document the failed prerequisite or inconclusive comparison.
