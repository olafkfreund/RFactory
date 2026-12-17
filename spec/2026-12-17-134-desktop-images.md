---
status: approved
issue: 134
intent: intent/2026-12-17-134-desktop-images.md
---

# Spec: rebuild and pin the runner and guest images

## Design

- Run `deploy/k3d/import-images.sh image-runner guest-kubevirt-boot-image guest-kubevirt-disk-image` from this branch, which is main plus these artifacts.
  - It builds each image with nix and imports it into both k3d nodes' containerd with the pinned label.
  - It removes older versions of the same image.
  - It prints `repo:tag@digest` and the guest kernel command line.
- Pin those values in `deploy/k8s/rfactory-desktops/runner.yaml`: the runner image, `RF_GUEST_BOOT_IMAGE`, `RF_GUEST_DISK_IMAGE` and `RF_GUEST_CMDLINE`. Pin only the values that changed.
- If the nodes' digests differ, pin the digest of the node the pod is scheduled on, as the script warns.
- Merge to main. The ArgoCD app `rfactory-desktops` follows main and self-heals, so no `kubectl set image`.
- Verify:
  1. the runner pod runs the new digest;
  2. one call into the test Meet, started with an approver `POST /api/call` from inside the web pod, reaches in-call;
  3. the generation-checked stop releases the VM.

## Alternatives rejected

- **Rebuild all six images.** Guard, proxy and reaper have not changed, and their nix tags are content hashes. A rebuild either reproduces the same images or brings unreviewed drift from the nixpkgs input.
- **`kubectl set image`.** ArgoCD self-heal reverts it.

## Risks

- **A failed rollout breaks desktop calls.** Rollback: revert the pin commit on main, then re-run the import from the previous pin commit (cc7146c for the runner, b85474f for the guest), because the import removes older images from the nodes.
- **A nixpkgs input change since the last build alters the guest system.** The rebuilt guest gets a full test call before the rollout counts as done.
- **Disk pressure.** The script removes older versions of each image.

## Verification

- `node --test desktop/runner/*.test.js` passes on the branch.
- The live checks in Design pass.
- The runner logs timing during a call with the flag on. That check is optional and happens in the #68 rerun.
