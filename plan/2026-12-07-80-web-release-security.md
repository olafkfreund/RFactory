---
status: approved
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

1. `core/package-lock.json:33–43,249–259`: update only the `node_modules/cross-spawn` record from `7.0.6` to `7.1.2`. Use the tarball and integrity returned by `npm view cross-spawn@7.1.2 dist.tarball dist.integrity --json`. Compare registry metadata with the lock entry, including license, engines and dependency ranges. Preserve the SDK's `^7.0.5` range and keep `core/package.json` unchanged. Before and after editing, run `npm --prefix core ci --omit=dev --no-audit --no-fund`, inspect the resolved version with `node -p 'require("./core/node_modules/cross-spawn/package.json").version'` (original `7.0.6`, required `7.1.2`), and run `node --test core/test/cfactory.test.js core/test/cfactory-write.test.js core/test/github.test.js core/test/github-web.test.js core/test/claude-cli.test.js`. Use a shell with enough CPU for the existing short child-start deadlines. Record any flaky result and its isolated rerun.
   Deps: none
   Traps: A major bump or blanket npm update can change transitive packages unrelated to the failed scan. Do not add a direct dependency or override to select a version already in the SDK's range.

2. `web/Containerfile:3,9–21`: update `APT_REFRESH` to `2026-12-07` so BuildKit reruns the existing signed Bookworm package upgrade. Keep the base image, package sources, Chrome build-argument behavior and upgrade command. The release scan above is the red evidence for `libtiff6` `4.5.0-6+deb12u4`. Run `node --test web/test/containerfile.test.js` as a no-regression check of the copy directives. The installed package check in step 3 is the APT acceptance check.
   Deps: none
   Traps: Do not hard-pin an intermediate Debian package or add a new repository. The security mirror must supply at least `4.5.0-6+deb12u5`.

3. `plan/2026-12-07-80-web-release-security.md`: build a disposable local amd64 web candidate with `docker buildx build --platform linux/amd64 --load -f web/Containerfile --build-arg CHROME_VERSION= --build-arg RFACTORY_COMMIT=<public-base-revision> -t <local-test-tag> .`, using the actual repo root. In read-only inspection containers, query `dpkg-query -W libtiff6` and compare the version with `dpkg --compare-versions`, then use `node -p 'require("/app/core/node_modules/cross-spawn/package.json").version'`. Run the same pre-merge gate as CI: `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 <local-test-tag>` using Trivy 0.77.0 with a current database. If the binary is unavailable, use the project’s official versioned release in a temporary directory and verify its published checksum before use. Record the installed versions, scan result, exact source diff and local candidate identity. Run `git diff --check` and verify the only production changes are the lock entry and cache-busting argument. Get a fresh read-only diff review and open the source PR linking the intent, spec and plan.
   Deps: 1, 2
   Traps: Local candidate metadata cannot attest the final released digest. Use no credentials in the inspection containers. Keep the deploy PRs pending the release gate.

## Tests

- Clean core production install plus targeted MCP and child-process tests from step 1.
- Containerfile test, amd64 candidate build, package inspections and a passing pre-merge Trivy scan from steps 2 and 3.
- Existing `Deploy (CD → ArgoCD)` workflow on the merged web revision. The web scan, keyless signature verification, and dual SBOM attestation checks must succeed before promotion.

## Post-merge

1. **Before merging the source PR**, establish that automatic promotion is off. Check the repository owner type, Actions secret names, and the `promote` job in the workflow. For the current personal repository the job uses the repository `GITOPS_PAT` name and declares no GitHub environment. If automatic promotion is on or its state cannot be established, hold the merge for a coordinated release decision because automation would also update the STT pin. Record the prior web digest and current guest boot, disk and command line. Announce the rollout on the agent bus and check that no RFactory desktop VMI is active. The implementation plan does not itself approve a production merge.
2. After owner-authorised merge, wait for the existing deployment workflow on the exact source commit. Require successful web Trivy, signature and SBOM verification steps. Read the digest from that run's build, scan or signing output and confirm that the commit tag resolves to it. Verify the configured GitHub Actions signer and OIDC issuer on that digest. Inspect both installed package versions and the embedded source commit in the image. Check that promotion emitted the expected unset-secret notice and skipped the GitOps write. If automation wrote pins unexpectedly, hold the manual rollout and report the actual deployed pins before any corrective action.
3. Use the existing digest-only promotion path in `factory-gitops` at `apps/rfactory/manifests/kustomization.yaml`. Stage only the signed web reference. Leave the existing STT pin in place. For [guest PR #97](https://github.com/olafkfreund/RFactory/pull/97), compare the guest's runtime inputs to `ffb8fe6` and verify the staged boot and disk digests are still present on the desktop node. Confirm the guest pin and command line in the server-side dry-run. Merge the pin only under the existing release authorisation, after the web workflow finishes. Recheck that the desktop is idle before any pin merge. Verify both Argo applications report Synced and Healthy and the deployed web and guest pins match the verified values. Keep the old digest aliases for rollback.
4. For hosted #80 acceptance, run an admitted one-person Meet captions call on the test project. Check repository-name routing, one pending ordinary-card move on a complete caption, and the board-share request. Leave proposals unapproved. If the captions dialog does not occur during the call, record it as unobserved. Keep #80 open while any required hosted check remains pending.

## Rollback

Before promotion, hold the candidate and preserve the healthy release. After promotion, a separately authorised rollback reverts the web GitOps pin and the guest pin set to their recorded values, then verifies Argo health and the deployed digest pair. Roll back through GitOps, keeping the original package verification and signature rules.

## Deviations

None yet.

## Evidence

- 1 red: `npm --prefix core ci --omit=dev --no-audit --no-fund` followed by `node -p 'require("./core/node_modules/cross-spawn/package.json").version'` → the original production install resolved `7.0.6`. The targeted suite passed 92 tests before editing.
- 1: `npm --prefix core ci --omit=dev --no-audit --no-fund` followed by the same version query → `7.1.2`. The targeted suite passed 92 tests after editing. A parsed JSON comparison confirmed only that record's version, tarball URL and integrity changed.
- 2 red: `gh run view 47828127617 --log-failed` → release Trivy scan reported `libtiff6` `4.5.0-6+deb12u4`, with the fix available in `4.5.0-6+deb12u5`.
- 2: `node --test web/test/containerfile.test.js` → one copy-coverage check passed. Inspection in the candidate confirmed `libtiff6` `4.5.0-6+deb12u5`, satisfying `dpkg --compare-versions`.
- 3: `docker buildx build --platform linux/amd64 --load -f web/Containerfile --build-arg CHROME_VERSION= --build-arg RFACTORY_COMMIT=ffb8fe67ae37669d26e2b0f662fc64bd3f3604cb -t rfactory-local:80-security-dec07 .` → amd64 image ID `sha256:b7cf9295d749eea9b14bfdded1ce0deffab261416413aaeffae48bf7f6fc4691`. Read-only inspection found `libtiff6` `4.5.0-6+deb12u5` and `cross-spawn` `7.1.2`.
- 3: `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 rfactory-local:80-security-dec07` → exit 0 using Trivy 0.77.0 with the 2026-12-07 13:03 UTC database. The candidate had zero findings under the release gate. `git diff --check` passed, and the guest runtime sources and release workflow had no diff against the merged captions source base `ffb8fe6`.

## Review triage

- claude-plan r1: 5 findings
- claude-plan r1 F1 [blocker] The plan never runs the failed gate before merge => fixed (step 3 requires the same Trivy scan against the locally built candidate)
- claude-plan r1 F2 [blocker] The plan does not handle automatic promotion => fixed (post-merge section steps 1 and 2 add a pre-merge check and a stop condition for an unexpected GitOps write)
- claude-plan r1 F3 A mutable commit tag is insufficient to identify the tested digest => fixed (post-merge section step 2 takes the digest from the exact workflow run and checks the tag against it)
- claude-plan r1 F4 Step 1 does not name a red check => fixed (step 1 verifies the original installed version and reruns the same tests before and after)
- claude-plan r1 F5 The Containerfile test does not verify the APT change => fixed (steps 2 and 3 distinguish copy regression coverage from installed-package acceptance)

Claude Opus (medium) returned NOT READY on the initial draft. Both required fixes and the three smaller corrections are incorporated above. The original findings, versions, SDK range and release workflow digest checks were confirmed from the pinned source and release log. Debian publishes the fixed package, and its installation in the actual candidate remains to be verified. No application, image or cluster changes were made during review.

- claude-diff r1: 4 findings
- claude-diff r1 F1 Package-version commands were absent from the test logs => fixed (production installs and version-query output recorded in step 1 evidence, and read-only image inspection confirmed 7.1.2)
- claude-diff r1 F2 Scan log omitted scanner version, database date, invocation and exit code => fixed (the manager verified the scanner metadata and invocation; step 3 records 0.77.0, the active database timestamp, release flags and exit 0)
- claude-diff r1 F3 Candidate was built before the source commit => fixed (the copied lockfile and the committed lockfile both hash to `5c1c49fe480e7c81215219c45ff154ccb73d4df5030c1fe11a21de8918b6b9d9`; the build log shows the committed APT refresh argument. Release CI still scans the exact signed release candidate)
- claude-diff r1 F4 Evidence did not show the registry metadata comparison => fixed (`npm view cross-spawn@7.1.2 license engines dependencies --json` confirmed MIT, Node `>= 8`, and the unchanged `which`, `path-key`, and `shebang-command` ranges)

Claude Opus (medium) returned READY for the diff. The manager also reran the Containerfile test and confirmed one pass. The reviewer did not execute builds, scans or tests, or verify the later GitOps and Meet steps.
