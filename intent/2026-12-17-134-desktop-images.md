---
status: approved
issue: 134
author: olafkfreund
---

# Intent: run the desktop runner and guest from main

## Problem

Production's desktop runner image was built and pinned on 2026-11-25 (cc7146c), and its guest images on 2026-12-08 (b85474f). Since then, main has gained runner changes from #93 (startup timing) and runner and guest changes from #112 (the card view carried through the runner, guest and renderer). None of these are live. The #68 timing window on 2026-12-17 showed it: the runner emitted no timing events.

## Outcome

The runner and guest in `rfactory-desktops` run from main. One test call into the owner's test Meet reaches in-call and is released. With `RFACTORY_STARTUP_TIMING=1`, the runner emits timing, which unblocks #68.

## Affected

`deploy/k8s/rfactory-desktops/` image pins, the k3d-factory nodes' containerd images on p620, and live desktop calls during the rollout.

## Constraints

- Owner approval: the owner approved this release on 2026-12-17 ("approve all and use the recommendations").
- Build on p620 only. Build into the k3d node containerd, never into the home podman store.
- Post on the agent bus before and after.
- Do not change guard, proxy or reaper: nothing in their sources has changed since they were pinned.

## Open questions

None.
