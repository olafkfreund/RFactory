---
status: approved
issue: 134
spec: spec/2026-12-17-134-desktop-images.md
tiers:
  1: "heavy — deployment: build and import images into the production cluster nodes"
  2: "heavy — deployment: pin, merge and roll out through ArgoCD"
  3: "heavy — deployment: live test call and release check"
reviewers:
  - codex # Check the pin diff against the import output.
files:
  - deploy/k8s/rfactory-desktops/runner.yaml
dependencies: []
---

# Plan: rebuild and pin the runner and guest images (#134)

The lead does every step; deployment never goes to a worker.

## Steps

1. **Build and import.**
   - Post on the bus.
   - Check that no call is running (`GET /api/call/status`) and that no VMI exists.
   - Run `deploy/k3d/import-images.sh image-runner guest-kubevirt-boot-image guest-kubevirt-disk-image`.
   - Save its output in Evidence.
   Deps: none.
2. **Pin and roll out.**
   - Update the changed values in `runner.yaml`.
   - Run `node --test desktop/runner/*.test.js`.
   - Have Codex review the pin diff.
   - Open the PR and merge it.
   - Wait for `rfactory-runner` to roll out with the new digest. Confirm the ArgoCD app is Synced and Healthy.
   Deps: 1.
3. **Live check.**
   - Start an observer in the test Meet.
   - Start one call (approver `POST /api/call`, project 5d78d4b9, listen auto) and confirm it reaches `in-call`.
   - Stop it with its generation. Confirm the call is idle and there are no VMIs.
   - Post on the bus.
   Deps: 2.

## Tests

`node --test desktop/runner/*.test.js`, plus the live call in step 3.

## Rollback

Revert the pin commit on main. Re-run `deploy/k3d/import-images.sh` with the same image list from a checkout of the previous pin commits (cc7146c for the runner, b85474f for the guest), and re-pin if the digests differ.

## Deviations

None.

## Evidence

- 1: pre-checks `{"running":false,"starting":false}`, no VMIs; bus post. `deploy/k3d/import-images.sh image-runner guest-kubevirt-boot-image guest-kubevirt-disk-image` exit 0 (first attempt failed only on an unwritable OUT dir, nothing built):
  - runner `lb60qa67gpmjcjx941iv7w8afw0i92dl`: server-0 `sha256:9e45ad1d…`, agent-0 `sha256:ea3f4db8…` (script warned the digests differ; the runner's nodeSelector is server-0, so server-0's is pinned);
  - guest boot `sha256:8c3c095e…` and disk `sha256:f62c11de…`, the same on both nodes; new cmdline `yzxzqgg5…-nixos-system-desktop-guest-26.11.20260917.e554fab`.
- 2: `node --test desktop/runner/*.test.js` 137 passed, 0 failed; pin diff 4 values, no old pins left.

## Review triage

- Codex 2bab9719 (pin diff against the import output): no findings.
