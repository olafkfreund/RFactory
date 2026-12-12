---
status: approved
issue: 60
author: olafkfreund
---

# Intent: removal script and operator runbook for `e2e-*` cleanup

## Problem

Issue #60 already has two merged slices on `main`:

- **PR #78 (`5665a06`):** the read-only inventory script (`core/bin/e2e-inventory.js`), its unit tests, and the approved intent, spec, and plan (`intent/2026-11-27-60-e2e-repo-cleanup.md`, `spec/2026-11-27-60-e2e-repo-cleanup.md`, `plan/2026-11-27-60-e2e-repo-cleanup.md`).
- **PR #89 (`f96a925`):** the protected-inventory fix (`spec/2026-11-28-60-protected-inventory.md`, `plan/2026-11-28-60-protected-inventory.md`), which keeps explicitly held protected cards (`FCT-*`, e.g., `FCT-165` on e2e repository 21) visible as non-releasable `protected-card` holds with zero cleanup actions.

The unmerged remote branch `origin/docs/2026-11-27-60-e2e-repo-cleanup` (12 commits not on `main`) is already fully merged in squashed form as PR #78 (`5665a06`, zero remaining diff against `5665a06` across all source, test, and artifact files), and superseded by PR #89 (`f96a925`). No work from that branch is missing.

What is still missing is the **second slice** reserved by `spec/2026-11-27-60-e2e-repo-cleanup.md`: the removal tooling and operator runbook needed once Gate 1 (campaign confirmation) and Gate 2 (owner `OK <hash>` on an exact inventory list) open. Today, executing an approved inventory JSON requires manually extracting IDs with `jq`, manually deleting dozens of CFactory cards and repository entries, manually running `gh repo delete`/`gh repo archive` commands, and manually sequencing canaries, pre-checks, and `--after` checks—each step creating risk of mistyped IDs, wrong ordering (deleting a repository entry before its card), or silent drift between inventory and deletion.

At the same time, deleting GitHub repositories, CFactory cards/entries (and their derived projects), and any standalone test cards (such as `FCT-164`) is irreversible. Therefore:

- Coders must write only the removal script (dry-run by default), its offline unit tests, and the operator runbook—never executing any live deletion or live dry-run against GitHub or CFactory.
- Every actual deletion remains a lead/owner step gated on the owner's explicit OK at run time.

## Proposed outcome

- **O1.** A dedicated removal script (`core/tools/e2e-remove.js`) defaults to an offline dry-run that verifies an approved inventory JSON's SHA-256 hash against `--approve-hash`, prints only the exact ordered actions from approved `remove` and `archive` sets (plus `[manual]` AIFactory lines), and makes zero network, GitHub, or CFactory calls unless `--apply` is passed.
- **O2.** The removal script refuses any wildcard or pattern input, any hash mismatch, any drift detected by the live pre-check, or any target touching protected items (entries `1` and `2`, project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, git connection `1`, `olafkfreund/tfactory-testing`, `olafkfreund/aifactory-demo`, or any `FCT-*` card such as `FCT-164` or `FCT-165`), and is excluded from the `rfactory-web` container image while `core/bin/e2e-inventory.js` remains strictly read-only.
- **O3.** Under `--apply` (tested strictly with offline fakes before merge), the script executes only exact approved CFactory card deletes (`cfactory_delete_card`), CFactory repository deletes (`cfactory_delete_git_repository`), and GitHub repository deletes or archives (`gh repo delete`/`archive --yes`) in strict order, supports single-set canaries (`--only <set-key>`) and phased execution (`--phase cfactory|github|all`), stops immediately on the first failure without leaking credentials, and runs the corresponding post-check (`compareAfter` or exact phase comparator).
- **O4.** A complete operator runbook (`docs/e2e-removal-runbook.md`) documents Gates 1 and 2, dry-run verification, Canary 1 and Canary 2 checkpoints, bulk CFactory removal, manual AIFactory project unregistration, GitHub removal and archiving, manual cleanup of standalone test cards such as `FCT-164` (and `FCT-165` / repository 21 later), live `--after` verification, partial-failure recovery, and rollback.
- **O5.** Offline unit tests (`core/test/e2e-remove.test.js`, `core/test/e2e-inventory.test.js`, `web/test/containerfile.test.js`) and the full `core` suite pass with zero live API calls and no new package dependencies.
- **O6.** After Gate 1 (campaign confirmation) and Gate 2 (owner `OK <hash>` on issue #60) open, the lead executes only owner-authorized live removal steps (canaries, CFactory bulk, manual AIFactory step, GitHub bulk, and any separately authorized test card such as `FCT-164`) with explicit owner OK at run time for each irreversible step.
- **O7.** Live `e2e-inventory.js --check <list.json> --holds <holds.json> [--factories <factories.json>] --after` exits `0` after the approved removal, confirming only approved items are gone, archived repositories are archived with unchanged `node_id`, all held and kept items remain intact, and RFactory continues serving its allowed projects.

## Affected users and systems

- **The owner:** reviews and approves the spec/plan, gives Gate 2 `OK <hash>` on issue #60, and gives explicit runtime OK before every irreversible live deletion step (or runs the commands directly in their own terminal).
- **The lead (manager):** runs the live inventory, posts the list and hash on issue #60, announces on the agent bus, and executes only owner-authorized live steps at run time.
- **GitHub (`olafkfreund` and `Freundcloud`):** approved `e2e-*` repositories only (deleted or archived); `tfactory-testing` and `aifactory-demo` untouched.
- **CFactory (tenant `default`):** approved `e2e-*` cards and repository entries (and their derived projects) only; entries `1` and `2`, project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, git connection `1`, and `FCT-*` cards protected by both inventory and removal script. Standalone test cards such as `FCT-164` are handled only via explicit manual owner/lead procedure outside the script.
- **AIFactory:** project unregistration remains a manual owner step (no MCP delete tool exists; host files stay deferred).
- **RFactory (`core/` and `web/Containerfile`):** `core/bin/e2e-inventory.js` stays read-only; `core/src/sinks/cfactory-write.js` stays free of delete tools; `core/tools/e2e-remove.js` is excluded from the `rfactory-web` production image.

## Constraints

- **Dry-run by default:** invoking `core/tools/e2e-remove.js` without `--apply` must make zero network calls, open zero credential files, and spawn zero external processes.
- **Exact approved list only:** never accept a pattern such as `e2e-*` for deletion; require both a valid inventory JSON (`version === 1`, self-consistent `hashOf(record) === record.hash`) and an explicit `--approve-hash <64-hex>` matching `record.hash`.
- **Keep read-only and production boundaries intact:** `core/bin/e2e-inventory.js` never gains write capability or opens a write key; `core/src/sinks/cfactory-write.js` never gains delete tools; `core/tools/e2e-remove.js` must not be copied into `web/Containerfile`.
- **Protected items are non-deletable by the script:** hardcoded refusal for entries `1` and `2`, project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, git connection `1`, `tfactory-testing`, `aifactory-demo`, and any `FCT-*` card key (including `FCT-164` and `FCT-165`).
- **Two gates plus explicit runtime OK:** Gate 1 (campaign finished) and Gate 2 (owner `OK <hash>`) remain mandatory; every irreversible live deletion step (GitHub repositories, CFactory entries/cards, standalone test cards such as `FCT-164`) is a lead step requiring explicit owner OK at run time.
- **No coder live runs:** coders never run any deletion or live API dry-run; all automated tests use offline fakes only.
- **No secrets in output:** both read and write keys are passed to `makeRedactor` and never printed in stdout, stderr, or error messages.
- **No new dependencies:** `core/package.json` and `core/package-lock.json` remain unchanged.

## Open questions

1. **Should the removal script be allowed to execute CFactory and GitHub deletions under `--apply` when invoked by the lead with explicit owner OK at run time (amending `spec/2026-11-27-60-e2e-repo-cleanup.md` decision 3 and open question 2)?**
   - **Recommendation:** Yes, as a separate script (`core/tools/e2e-remove.js`) excluded from the production image, defaulting to an offline dry-run, with every `--apply` invocation a lead/owner step gated on explicit owner OK at run time. The owner may also run the exact same command directly in their own terminal.
2. **How should standalone test cards in the `FCT-*` namespace (such as `FCT-164` on a kept repository, or `FCT-165` on repository 21) be deleted if the owner wants them cleaned up?**
   - **Recommendation:** Keep `FCT-*` permanently non-deletable inside `core/tools/e2e-remove.js` (defense in depth). Document a dedicated manual owner/lead step in `docs/e2e-removal-runbook.md` requiring explicit owner OK naming the exact card key at run time, performed via the CFactory UI or a single owner-approved action before re-taking the inventory.
3. **Should the script accept `--write-key-file <path>` in addition to `scope.json`'s `source.write_key_file` for `cfactory_delete_git_repository`?**
   - **Recommendation:** Yes. In CFactory (`apps/backend/cfactory/mcp.py:1411`), `cfactory_delete_git_repository` is in `_ORG_ADMIN_TOOLS`, which in grants mode requires an org-admin key rather than an ordinary write key. Allowing an optional mode-`0600` `--write-key-file` override (validated with the same non-read-key and permission checks) avoids modifying `scope.json` on operator machines.
4. **May the stale remote branch `origin/docs/2026-11-27-60-e2e-repo-cleanup` be deleted as housekeeping?**
   - **Recommendation:** Yes, by the lead/owner after confirming PR #78 (`5665a06`) and PR #89 (`f96a925`) contain all of its work; leave it untouched by coders and outside this code slice.
