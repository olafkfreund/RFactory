---
status: approved
issue: 68
spec: spec/2026-12-12-68-join-refusal.md
coders:
  2: codex # Independent offline analysis of the lead's sanitised captures.
tiers:
  1: "standard — lead collects observations in an isolated live meeting"
  2: "light — summarise replayable evidence with the existing collector"
  3: "standard — lead verifies a matched cache comparison and the admission outcome"
reviewers:
  - codex # Check phase attribution and comparable admission paths.
  - agy # Check operator procedure and limits of the live evidence.
files:
  - plan/2026-12-12-68-join-refusal.md
dependencies: []
---

# Plan: Measure and test one desktop boot saving

Choose option (c), conditional on cold launcher pulls delaying real calls. Use the existing #93 diagnostic switch and #49 retry behaviour. The experiment changes only whether the pinned launcher images are already available. Record aggregate results under Evidence. Store private run settings and sanitised per-call captures as specified in the existing runbook.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Account for startup and admission on the current release | Live replay summaries by cache class with failed and incomplete runs counted | pre-merge |
| O2 Decide whether preloading reduces time to in-call | Matched comparison showing the observed saving or a documented reason to leave the deployment alone | pre-merge |

## Steps

1. **Lead collects the baseline first.** Follow `docs/desktop-startup-timing.md` from “Before the run” through “Preserve and report results”. Agree host, load, cohorts, sample count and window with the owner. Use matching instrumented releases, enable `RFACTORY_STARTUP_TIMING=1` on test web and runner, pre-arm the streams, and capture each normal join through admission or stop. Record launcher cache evidence and whether cold launches occur in the intended environment. Keep the meeting setup, load, mode and revisions fixed. Replay each sample with `node desktop/verify/startup-timing.js replay "$timing_dir/capture.json"`; check the collector with `node --test desktop/verify/startup-timing.test.js`.
   Deps: none.
   Traps: Use a disposable node for cold runs. Preserve partial runs, follow generation-checked cleanup, and export only the runbook's sanitised data.
2. **Codex analyses the baseline offline.** Use `desktop/verify/startup-timing.js` (report, lines 150–219) and record results in this plan's Evidence. For each generation-matched capture subtract accepted.observed_ms from admitted.observed_ms only when both exist in order. Record the first-click metric separately. Group by cache class, mode and admission attempt. Give sample counts, median, range, refused attempts, failed calls and missing durations. Use event order to check whether a cold pull held up readiness. The retry row starts at the previous click and includes time waiting for a decision. Check by replaying the captures and running `node --test desktop/verify/startup-timing.test.js`.
   Deps: 1.
   Traps: Overlapping phases cannot be added. Report missing or uncertain evidence explicitly.
3. **Lead checks the cache decision.** Use the matched cold and verified cached captures from step 1 if available. If cold pulls delay startup in the intended environment and a matched treatment sample is missing, preload only the same pinned launcher images on the disposable node and repeat the runbook under the same settings. Compare first-click and acceptance-to-admission medians within comparable admission paths, and admissions per attempted call across each cohort. Record sample sizes, ranges and uncertainty in Evidence. Recommend preloading only for a reproducible reduction in both medians with no observed admission-rate loss. Otherwise record the limiting evidence and retain the current setup. Verify with the replay command from step 1 and `node --test desktop/verify/startup-timing.test.js`.
   Deps: 1, 2.
   Traps: A missing pull event cannot establish cache state. Do not attribute admission differences to boot when the call paths or settings differ.

## Post-merge

The lead records the aggregate result on #68. Any production preload change follows a separate release decision.

## Tests

Run `node --test desktop/verify/startup-timing.test.js` for fixture coverage of timing boundaries, retries, cache evidence and incomplete captures. Live comparisons establish the latency effect.

## Rollback

The lead ends the test call, confirms the desktop was released, restores the previous test diagnostic setting and releases disposable test infrastructure under the existing runbook.

## Deviations

- D1 (2026-12-17, owner-approved option A): step 1 runs on the production deployment (`k3d-factory`, web `factory/rfactory`, runner `rfactory-desktops`), not an isolated test deployment. `RFACTORY_STARTUP_TIMING=1` is on for web (factory-gitops env) and runner (ArgoCD app pointed at an RFactory ops branch that only adds the env) for one capture window, then both are reverted. Five cached samples into the owner's open-access test Meet, project 5d78d4b9, listen `auto`, started by an approver `POST /api/call` from inside the web pod instead of the project page. No disposable node exists, so the uncached cohort is not measured; step 3 records that the cache decision is incomplete.
- D2 (2026-12-17): stopped after sample 1, because the production runner image lacks the #93 timing code. Codex analysis and the Codex/agy reviews are deferred: there is no timing data to analyse.

## Evidence

- 1 blocked (2026-12-17, D1 window): timing on via factory-gitops #466, off via #467 (both verified in the live Deployments; desktops app back on `main`, Synced/Healthy, site 302). Sample 1 (generation 1, project 5d78d4b9, observer in the test Meet) logged web `accepted` and `create-requested` only; the runner emitted no `startup-timing` lines while its VM ran for about 6 minutes. Cause: the deployed runner image (`rfactory/runner:bhh2yg30…`) was pinned in cc7146c on 2026-11-25, before the timing code in 2013503 (#93, 2026-11-30), and the guest images are older still. Call ended with the generation-checked stop; VM released. No usable sample; steps 2 and 3 cannot run until the runner and guest images are rebuilt from main and pinned, which is a separate release decision.

## Review triage

Pending review.
