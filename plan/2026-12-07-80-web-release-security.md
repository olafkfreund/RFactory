---
status: draft
issue: 80
spec: spec/2026-12-07-80-web-release-security.md
tiers:
  1: "heavy — a security dependency change affects the core process-launch path"
  2: "heavy — the Debian refresh changes packages in the released web image"
  3: "standard — verify the assembled candidate and prepare the reviewed source PR"
reviewers:
  - "claude (plan) — check the security fixes, release verification and rollback order"
  - "claude (diff) — check dependency scope and release evidence on the final diff"
files:
  - core/package-lock.json
  - web/Containerfile
  - plan/2026-12-07-80-web-release-security.md
dependencies:
  - core/package-lock.json
---

# Plan: Clear the RFactory web release gate for the Meet captions fixes

Deployment run [47828127617](https://github.com/olafkfreund/RFactory/actions/runs/47828127617) found two fixable libtiff findings and three fixable cross-spawn findings in the web image from PR #96. Refresh the existing Bookworm upgrade layer, which must install `libtiff6` at `4.5.0-6+deb12u5` or a newer fixed Bookworm version. Resolve the existing transitive cross-spawn dependency to `7.1.2`. Keep the package manifest, application code, Node and Debian releases, and existing build pipeline unchanged. The same Trivy, signing and attestation rules apply to the exact released digest. Keep the current healthy deployment and previous rollback references until the release has passed those checks.

## Steps

1. `core/package-lock.json:33–43,249–259`: update only the `node_modules/cross-spawn` record from `7.0.6` to `7.1.2`. Use the tarball and integrity returned by `npm view cross-spawn@7.1.2 dist.tarball dist.integrity --json`. Compare registry metadata with the lock entry, including license, engines and dependency ranges. Preserve the SDK's `^7.0.5` range and keep `core/package.json` unchanged. Test the original resolved version first, then run `npm --prefix core ci --omit=dev --no-audit --no-fund`, check `node -p 'require("./core/node_modules/cross-spawn/package.json").version'` equals `7.1.2`, and run `node --test core/test/cfactory.test.js core/test/cfactory-write.test.js core/test/github.test.js core/test/github-web.test.js core/test/claude-cli.test.js`. Use a shell with enough CPU for the existing short child-start deadlines. Record any flaky result and its isolated rerun.
   Deps: none
   Traps: A major bump or blanket npm update can change transitive packages unrelated to the failed scan. Do not add a direct dependency or override to select a version already in the SDK's range.

2. `web/Containerfile:3,9–21`: update `APT_REFRESH` to `2026-12-07` so BuildKit reruns the existing signed Bookworm package upgrade. Keep the base image, package sources, Chrome build-argument behavior and upgrade command. The release scan above is the red evidence for `libtiff6` `4.5.0-6+deb12u4`. Verify `node --test web/test/containerfile.test.js` and inspect the installed package in step 3.
   Deps: none
   Traps: Do not hard-pin an intermediate Debian package or add a new repository. The security mirror must supply at least `4.5.0-6+deb12u5`.

3. `plan/2026-12-07-80-web-release-security.md`: build a disposable local amd64 web candidate with `docker buildx build --platform linux/amd64 --load -f web/Containerfile --build-arg CHROME_VERSION= --build-arg RFACTORY_COMMIT=<public-base-revision> -t <local-test-tag> .`, using the actual repo root. In read-only inspection containers, query `dpkg-query -W libtiff6` and compare the version with `dpkg --compare-versions`, then use `node -p 'require("/app/core/node_modules/cross-spawn/package.json").version'`. Record the commands, installed versions, exact source diff and local candidate identity. Run `git diff --check`; verify the only production changes are the lock entry and cache-busting argument. Get a fresh read-only diff review and open the source PR linking the intent, spec and plan.
   Deps: 1, 2
   Traps: Local candidate metadata cannot attest the final released digest. Use no credentials in the inspection containers. Keep the deploy PRs pending the release gate.

## Tests

- Clean core production install plus targeted MCP and child-process tests from step 1.
- Containerfile test, amd64 candidate build and package inspections from steps 2 and 3.
- Existing `Deploy (CD → ArgoCD)` workflow on the merged web revision. The web scan, keyless signature verification, and dual SBOM attestation checks must succeed before promotion.

## Post-merge

1. After owner-authorised merge, wait for the existing deployment workflow on the exact source commit. Check the web job's Trivy, verification, and SBOM attestation steps. Resolve the immutable web digest from that commit's tag and verify the GitHub Actions signer and OIDC issuer as configured in `.github/workflows/deploy.yml`. Inspect both installed package versions in that digest and verify its embedded source commit. Stop if any required check fails. Record the prior web digest and current guest boot, disk and command line. Announce the rollout on the agent bus and check that no RFactory desktop VMI is active.
2. When automatic GitOps promotion is disabled, use the existing digest-only promotion path in `factory-gitops` at `apps/rfactory/manifests/kustomization.yaml`. Stage only the signed web reference. Leave the existing STT pin in place. For [guest PR #97](https://github.com/olafkfreund/RFactory/pull/97), compare the guest's runtime inputs to `ffb8fe6` and verify the staged boot and disk digests are still present on the desktop node. Confirm the guest pin and command line in the server-side dry-run. Merge the pin only under the existing release authorisation, after the web workflow finishes. Verify both Argo applications report Synced and Healthy and the deployed web and guest pins match the verified values. Keep the old digest aliases for rollback.
3. For hosted #80 acceptance, run an admitted one-person Meet captions call on the test project. Check repository-name routing, one pending ordinary-card move on a complete caption, and the board-share request. Leave proposals unapproved. If the captions dialog does not occur during the call, record it as unobserved. Keep #80 open while any required hosted check remains pending.

## Rollback

Before promotion, hold the candidate and preserve the healthy release. After promotion, a separately authorised rollback reverts the web GitOps pin and the guest pin set to their recorded values, then verifies Argo health and the deployed digest pair. Roll back through GitOps, keeping the original package verification and signature rules.

## Deviations

None yet.

## Evidence

Pending implementation.

## Review triage

Pending plan review.
