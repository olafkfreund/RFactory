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
- D2 (2026-12-17 rerun): the capture driver started calls with an approver `POST /api/call` rather than a page click. It stopped sample 2 at its first refusal, so the admission rate (4 of 5 first attempts) is censored for that call. The open-access test Meet with an observer present has no host-admission step, so admission times are not comparable with meetings where a host admits the bot.

## Evidence

- 1 blocked (2026-12-17, D1 window): timing on via factory-gitops #466, off via #467 (both verified in the live Deployments; desktops app back on `main`, Synced/Healthy, site 302). Sample 1 (generation 1, project 5d78d4b9, observer in the test Meet) logged web `accepted` and `create-requested` only; the runner emitted no `startup-timing` lines while its VM ran for about 6 minutes. Cause: the deployed runner image (`rfactory/runner:bhh2yg30…`) was pinned in cc7146c on 2026-11-25, before the timing code in 2013503 (#93, 2026-11-30), and the guest images are older still. Call ended with the generation-checked stop; VM released. No usable sample; steps 2 and 3 cannot run until the runner and guest images are rebuilt from main and pinned, which is a separate release decision.

- 1 (2026-12-17 rerun, after #134 put the runner and guest on main): timing on via factory-gitops #469, off via #470 (verified in the live Deployments; desktops app back on `main`, Synced/Healthy, site 302). Five cached samples, generations 1-5, observer in the test Meet. Every sample: stop with its generation, call idle, 0 VMIs. Sanitised captures and reports are kept privately in `~/.config/rfactory-verify/record/t68b-2026-12-17/`. Driver limit: sample 2 was stopped at its first refusal, so its retry was not observed.
- 1 cache evidence (post-hoc, after agy review dcee6686): `crictl images` on both k3d nodes lists the pinned `quay.io/kubevirt/virt-launcher:v1.9.1@sha256:a8adf7b7…` right after the window, and launcher pods became ready without pull events. The `cached` label rests on that host check, not on captured pull events; whether cold launches happen in normal production use is not recorded.
- 1 lead check: `node --test desktop/verify/startup-timing.test.js` 8 passed, 0 failed; each replay byte-identical to its saved report.
- 2 (Codex run 1334c586, offline):

- 2: `node desktop/verify/startup-timing.js replay .review/capture-N.json` → all five reruns matched the saved reports. The captures were labeled `cached`, project-scoped, listen `auto`, on generations 1–5 of one web process, with one observer already in the open-access test Meet.

All durations are in milliseconds. Admitted statistics use samples 1, 3, 4 and 5 (n=4 per row). † marks intervals calculated directly from ordered capture timestamps. The first-click and admission totals span other rows. VM lifecycle intervals also overlap VMI request, scheduling and launcher intervals. No overlapping durations were summed.

| Phase | 1 | 2 | 3 | 4 | 5 | Admitted median (range) |
|---|---:|---:|---:|---:|---:|---:|
| Accepted → create requested | 0.552 | 0.728 | 0.453 | 0.466 | 0.824 | 0.509 (0.453–0.824) |
| Create requested → VMI requested | 17.911 | 7.966 | 7.588 | 8.836 | 7.094 | 8.212 (7.094–17.911) |
| VMI requested → scheduled | 72.388 | 68.264 | 74.454 | 68.130 | 74.345 | 73.367 (68.130–74.454) |
| VM reserved → created † | 24.935 | 16.214 | 18.025 | 18.530 | 20.670 | 19.600 (18.025–24.935) |
| VM created → unpaused † | 11235.050 | 11218.850 | 11331.563 | 11218.210 | 11207.931 | 11226.630 (11207.931–11331.563) |
| Scheduled → launcher ready † | 9635.296 | 9434.878 | 9727.003 | 9536.637 | 9648.125 | 9641.711 (9536.637–9727.003) |
| Launcher ready → VM unpaused | 1551.573 | 1731.840 | 1548.031 | 1631.406 | 1505.931 | 1549.802 (1505.931–1631.406) |
| VM unpaused → guest ready | 17411.531 | 17553.255 | 17460.511 | 17579.315 | 17635.579 | 17519.913 (17411.531–17635.579) |
| Guest ready → worker ready | 16.167 | 16.388 | 13.968 | 13.377 | 18.083 | 15.068 (13.377–18.083) |
| Worker ready → Chrome start | 672.016 | 524.499 | 623.280 | 502.030 | 449.928 | 562.655 (449.928–672.016) |
| Chrome start → browser ready | 1184.228 | 1082.639 | 1186.064 | 1502.513 | 1115.803 | 1185.146 (1115.803–1502.513) |
| Browser ready → join click | 6904.944 | 6964.187 | 7053.959 | 21830.504 | 7031.285 | 7042.622 (6904.944–21830.504) |
| Join click → admitted | 2217.460 | — | 29675.512 | 2093.702 | 2069.645 | 2155.581 (2069.645–29675.512) |
| Accepted → first join click | 37466.606 | 37384.644 | 37695.311 | 52673.214 | 37486.997 | 37591.154 (37466.606–52673.214) |
| Accepted → admitted † | 39684.066 | — | 67370.823 | 54766.916 | 39556.642 | 47225.491 (39556.642–67370.823) |

**Dominant phase.** Guest boot had the largest component median (17.52 s). Sample 3 spent 29.68 s waiting for admission after clicking. Sample 4 spent 21.83 s preparing to click after browser readiness.

**Outcomes and missing boundaries.** Four of five calls admitted on attempt 1. Sample 2 was refused 26.275 s after its first click and stopped by the driver. Its admission boundary and retry outcome are unavailable. There were zero observed boot failures or calls that exhausted retries. All five captures ended with a stop.

**Cache evidence.** Every launcher pod was observed scheduled and ready before VM unpause. All five lacked `image-present`, `pull-start` and `pull-end` events, so pull timing has n=0. The cohort label and pod readiness cannot verify cache state or attribute the scheduling-to-ready interval to a pull.

**Step 3.** Preloading cannot be recommended without a matched uncached cohort; a pull observed on the critical path would justify that experiment, not a recommendation. These captures have no pull events, and no disposable node was available. Retain the current setup. The effect on both latency medians and admission rate remains unmeasured.

- 3 (lead, corrected after Codex review eae80b4e): no matched uncached comparison exists, so preloading is not recommended and the deployment is unchanged. All five reports give `image-pulls` as missing, not zero, so whether launcher image work sits inside scheduled → launcher ready (9.4-9.7 s) is undetermined. Among the four first-attempt admissions guest boot had the largest component median (VM unpaused → guest ready, 17.5 s), but admission waiting (sample 3, 29.7 s) and join preparation (sample 4, 21.8 s) were larger outliers. Guest boot is a candidate for investigation, not a demonstrated saving. A preload recommendation still needs the plan's matched disposable-node comparison, with lower first-click and acceptance-to-admission medians and no admission-rate loss.

## Review triage

- Codex eae80b4e: P2 the launcher images' critical-path role is undetermined (image-pulls missing, not zero) => fixed, step 3 reworded; P2 the preload exception changed step 3's rule => fixed, a blocking pull only justifies the disposable-node experiment.
- agy dcee6686 (run marked `modified_workspace` because the lead edited the plan during it; its text verdict was NOT READY): P2 the step 3 overclaim => same fix; P2 the cached label was unsubstantiated => host image check recorded; smaller gaps (API start, sample 2 censoring, open-access admission) => recorded as D2. No finding invalidates the conservative decision.
