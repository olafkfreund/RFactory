---
status: approved
issue: 80
intent: intent/2026-12-07-80-web-release-security.md
---

# Spec: Clear the RFactory web release gate for the Meet captions fixes

## Design

- Refresh `APT_REFRESH` in `web/Containerfile` so the existing Bookworm `apt-get update` and upgrade run after Debian published DLA-4964-1. The resulting amd64 image must contain `libtiff6` at `4.5.0-6+deb12u5` or a newer fixed Bookworm version. Use the existing trusted Debian repositories and the ordinary upgrade path. [Debian advisory](https://security-tracker.debian.org/tracker/DLA-4964-1)
- Update the transitive `cross-spawn` entry in `core/package-lock.json` from `7.0.6` to `7.1.2`, including its registry URL and integrity. The MCP SDK already accepts `^7.0.5`, and `7.1.2` retains the prior dependency ranges while including the `7.1.1` security fix. Keep `core/package.json` unchanged and reject unrelated lockfile churn. [Upstream releases](https://github.com/moxystudio/node-cross-spawn/releases)
- Keep the existing high and critical Trivy gate, signature, and attestations. Promotion uses the signed web digest from the exact merged release commit. Carry forward the already built guest from `ffb8fe6` through PR #97 only after checking that this release refresh did not change its bot runtime inputs. Preserve the previous production web reference and guest digest pair for rollback.

## Alternatives rejected

- Retry the unchanged build. The Debian layer can stay cached, and the npm lockfile will still resolve the flagged transitive package.
- Upgrade the Node or Debian major version or bump the MCP SDK. The two available fixes fit the current base image and dependency ranges.
- Suppress the findings. That would remove the release gate's protection for this image.

## Risks

- Refreshing APT can expose other available upgrades. The candidate image must still pass its normal scan before promotion.
- A registry, base-image, or package-cache difference can change the candidate between a local test and the release. Check the installed versions and signature on the actual release digest before deployment.
- The web and desktop guest roll out separately. Wait for both Argo applications to be synced and healthy on the requested image pins before live Meet acceptance.

## Verification

- Run a clean production-style npm install in `core`, assert the installed `cross-spawn` is `7.1.2`, and run the core tests covering MCP and child-process behavior. Verify the diff contains only the intended lock entry and APT refresh within production inputs.
- Build the amd64 web image. Inspect `dpkg-query` for the fixed Bookworm libtiff version and the installed package metadata for the new `cross-spawn` version. Confirm the release workflow's scan, signature and attestation succeed for that digest. Stop promotion if the gate reports another fixable finding.
- Recheck the staged KubeVirt boot and disk digests and command line from PR #97 on the desktop node. Verify the deployed web digest and guest references, and confirm both applications are synced and healthy. Continue with the separately authorised #80 hosted check on an ordinary disposable card, leaving the proposal unapproved.
