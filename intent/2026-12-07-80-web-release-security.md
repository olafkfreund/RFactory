---
status: approved
issue: 80
author: "olafkfreund"
---

# Intent: Clear the RFactory web release gate for the Meet captions fixes

## Problem

RFactory PR #96 merged. Release run 47828127617 built the web image, but its Trivy check found five fixable findings in the installed Bookworm libtiff package and the core npm lockfile's cross-spawn dependency. This blocks signing and promotion. Rebuilding with the same npm lockfile would still install the flagged package. The matching desktop guest images are staged and their rollout is held while the web release is blocked.

## Proposed outcome

- The web build retrieves the available Bookworm libtiff security update and resolves cross-spawn to a compatible patched version. The existing scan passes, and the ordinary release workflow signs and attests the resulting image.
- Verify the new web image and the matching staged desktop guest on the shared deployment before attempting hosted Meet acceptance. Keep recorded rollback images available until acceptance.

## Affected users and systems

RFactory web builds and the Factory meeting deployment. The affected package sources are the web Containerfile's Debian upgrade layer and the core npm dependency tree.

## Constraints

- Preserve the existing Trivy thresholds, signing, attestation and deployment checks.
- Limit the dependency refresh to the affected packages and any necessary lockfile entries. Keep the verified captions code and CFactory approval rules in place.
- Confirm the fixed Debian version is present in the configured repository and the resulting image. Verify the resolved npm version from a clean install. Treat any fresh scan failure as a release blocker.

## Open questions

None for this intent. The spec will choose the precise package versions and verification steps based on the published fixes.
