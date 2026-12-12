---
status: approved
issue: 60
spec: spec/2026-12-12-60-removal-runbook.md
coders:
  1: codex   # pure removal planner, protected-target guards, phase comparators, and read-only takeInventory export
  2: agy     # write-key validation, MCP and gh executors, dry-run/apply CLI, offline tests, and Containerfile exclusion check
  3: agy     # operator runbook covering gates, dry-run, canaries, phased removal, manual test cards, and rollback
tiers:
  1: "heavy — irreversible deletion planner, hash binding, protected-item guards, and phase state comparators"
  2: "heavy — write-key isolation, CFactory MCP and gh execution boundary, fail-fast, and post-check wiring"
  3: "standard — operator removal runbook matching the implemented CLI, safety gates, manual FCT-* procedure, and rollback"
  4: "standard — full test suite, containerfile exclusion check, graph refresh, and diff review (manager)"
reviewers:
  - codex    # independent review of deletion guards, phase comparators, and write-key boundaries
  - agy      # independent review of CLI contract, offline tests, and runbook completeness
files:
  - plan/2026-12-12-60-removal-runbook.md
  - core/bin/e2e-inventory.js
  - core/test/e2e-inventory.test.js
  - core/tools/e2e-remove.js
  - core/test/e2e-remove.test.js
  - web/test/containerfile.test.js
  - docs/e2e-removal-runbook.md
  - graphify-out/**
dependencies: []
---

# Plan: `e2e-*` removal script (dry-run by default), offline tests, and operator runbook

This plan implements the second slice of issue #60: a dedicated, dry-run-by-default removal script (`core/tools/e2e-remove.js`) that deletes or archives only exact items on an approved inventory JSON, its offline unit tests, a container-image exclusion guard, and the operator runbook (`docs/e2e-removal-runbook.md`).

**Approved decisions carried from `spec/2026-12-12-60-removal-runbook.md` (amending `spec/2026-11-27-60-e2e-repo-cleanup.md`):**

- `core/bin/e2e-inventory.js` stays strictly read-only (read key only, `gh api --method GET` only, no `--apply` flag). We only extract and export its existing read-only `takeInventory` helper so `e2e-remove.js` reuses it for pre-checks and post-checks without duplicating readers.
- `core/tools/e2e-remove.js` lives under `core/tools/` (not `core/bin/`) so `web/Containerfile:55-56` never copies deletion code into the `rfactory-web` image. `core/src/sinks/cfactory-write.js` stays untouched (no delete tools).
- Dry-run is the default: without `--apply`, `e2e-remove.js` is 100% offline (reads only `--list`, verifies its SHA-256 hash against `--approve-hash`, prints `[dry-run]` and `[manual]` lines, makes zero network/API/key calls).
- Hardcoded protected-target refusal: entries `1` and `2`, project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, any `scopes` project, `default_repository_id`, `olafkfreund/tfactory-testing`, `olafkfreund/aifactory-demo`, and any `FCT-*` card (including `FCT-164` and `FCT-165`) can never be deleted by `e2e-remove.js`.
- Verified CFactory MCP delete tools (`CFactory` `162d3b4`, `apps/backend/cfactory/mcp.py`): `cfactory_delete_card` (`{ card_key }`, `WRITE`) and `cfactory_delete_git_repository` (`{ repository_id }`, `WRITE` + `_ORG_ADMIN_TOOLS`). Derived projects disappear when their last entry is deleted. AIFactory project unregistration has no MCP tool and stays a manual owner checklist item (`[manual]`).
- GitHub mutations use fixed `spawn('gh', ...)` argument lists with no shell: `['repo', 'delete', fullName, '--yes']` and `['repo', 'archive', fullName, '--yes']`, only after confirming `/user` login is `olafkfreund`.
- **Branch housekeeping check:** `origin/docs/2026-11-27-60-e2e-repo-cleanup` (12 commits) is already fully squash-merged in PR #78 (`5665a06`) and superseded by PR #89 (`f96a925`); zero work from it is missing.
- **No coder ever runs a live deletion or live API dry-run.** Every actual live step (Gates 1 and 2, live inventory, canaries, bulk CFactory/GitHub deletion, manual AIFactory unregistration, standalone test card cleanup such as `FCT-164`, and live `--after` check) is in `## Post-merge` as a lead step requiring explicit owner OK at run time.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Dedicated removal script defaults to an offline dry-run verifying `--approve-hash` and making zero API or key calls without `--apply` | `node --test core/test/e2e-remove.test.js` | pre-merge |
| O2 Script refuses patterns, hash mismatches, drift, and all protected targets including `FCT-*` cards; excluded from `rfactory-web`; `e2e-inventory.js` remains read-only | `node --test core/test/e2e-remove.test.js core/test/e2e-inventory.test.js web/test/containerfile.test.js` | pre-merge |
| O3 Under `--apply` (offline fakes), script executes exact ordered CFactory and GitHub deletions, supports `--only` canaries and `--phase`, fails fast without leaking keys, and runs post-checks | `node --test core/test/e2e-remove.test.js` | pre-merge |
| O4 Complete operator runbook `docs/e2e-removal-runbook.md` covers gates, dry-run, canaries, phased removal, manual AIFactory and `FCT-*` steps, Repository 21, and rollback | Runbook review against CLI flags, error codes, and spec | pre-merge |
| O5 Full `core` suite and containerfile exclusion test pass with zero live API calls and no new dependencies | `cd core && node --test` and `node --test web/test/containerfile.test.js` | pre-merge |
| O6 After Gates 1 and 2 open, lead executes only owner-authorized live removal steps with explicit owner OK at run time for every irreversible deletion | Issue #60 record of Gate 1, Gate 2 `OK <hash>`, and per-step owner runtime OK | post-merge |
| O7 Live `e2e-inventory.js --check <list.json> --holds <holds.json> [--factories <factories.json>] --after` exits `0` and RFactory serves its allowed projects | Live `--check --after` exit `0` and project-list confirmation posted on issue #60 | post-merge |

## Rules for implementers

- Run `graphify query "<question>"` before your first grep or source read.
- Never run `core/tools/e2e-remove.js` or `core/bin/e2e-inventory.js` against real GitHub, CFactory, or AIFactory endpoints—not even a dry-run that calls live APIs. Every test uses offline fakes only.
- No new dependency. `core/package.json` and `core/package-lock.json` must not change.
- Style of `core`: CommonJS, `'use strict';`, `node:` prefixes, 2 spaces, semicolons, single quotes, `//` comments explaining why.
- Never stage, commit, push, deploy, switch branches, or restart services; the manager commits.

## Steps

1. `core/bin/e2e-inventory.js:411-460`, `core/test/e2e-inventory.test.js`, `core/tools/e2e-remove.js` (new), and `core/test/e2e-remove.test.js` (new): extract the existing read-only inventory pipeline (`core/bin/e2e-inventory.js:422-436`) into an exported `takeInventory({ holds, factories, approved, env, spawn, sourceFactory })` helper without changing any read-only behavior or CLI contract, and implement the pure removal planner and phase comparators in `core/tools/e2e-remove.js`:
   - `buildRemovalPlan(approved, { only = null, phase = 'all' } = {})`: validate `approved.version === 1`, `hashOf(approved) === approved.hash`, valid `phase` (`all`, `cfactory`, `github`), exact `--only` set key matching `/^(olafkfreund|freundcloud)\/e2e-\d{8}-p1-\d+$/` (reject wildcards/globs/held sets with `unknown-set`), select only `remove` and `archive` sets (reject empty selection with `nothing-to-remove`), re-derive each set's exact `actions` and require byte-for-byte match against `set.actions` (`invalid-plan`), enforce hardcoded `protected-target` refusal for entries `1` and `2`, project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, any `scopes` project, `default_repository_id`, `olafkfreund/tfactory-testing`, `olafkfreund/aifactory-demo`, any `FCT-*` card key (including `FCT-164` and `FCT-165`), any set with non-empty `reasons`, and any non-`e2e-*` GitHub name; emit strictly ordered steps (`cfactory_delete_card` → `cfactory_delete_git_repository` → `github_delete_repo`/`github_archive_repo`, filtered by `phase`) plus `[manual]` `manual_aifactory_unregister` records.
   - `compareBeforePhase(approved, fresh, { only, phase })`: delegate to `compare(approved, fresh)` for `all`/`cfactory`; for `github`, verify exact post-CFactory intermediate state (targeted CFactory cards, entries, and projects gone everywhere in `fresh`; targeted `github` objects including `node_id` unchanged; all held sets, non-targeted sets, `kept`, `default_repository_id`, and `scopes` unchanged; no new `e2e-*` sets).
   - `compareAfterPhase(approved, fresh, { only, phase })`: delegate to `compareAfter(approved, fresh)` for full `all`/`github`; verify exact single-set or post-CFactory state for `--only` and `--phase cfactory`.
   - Export `{ buildRemovalPlan, compareBeforePhase, compareAfterPhase }` (step 2 adds `main`).
   - Red test first: run `node --test core/test/e2e-remove.test.js` before implementing `core/tools/e2e-remove.js` (fails on missing module / unimplemented guards). Then add full unit tests for ordering, archive vs delete, `--only` exact match vs wildcard rejection, tampered hash, tampered `set.actions`, every protected-target case (including `FCT-164`, `FCT-165`, entries `1`/`2`, kept project, scope project, default repo), and `compareBeforePhase`/`compareAfterPhase` drift cases (including `node_id` change, leftover card in `kept.cards`, new `e2e-*` set, and unexpected non-target diff). Add one test in `core/test/e2e-inventory.test.js` confirming `takeInventory` returns a redacted hashed record using only read calls.
   → verify by `node --test core/test/e2e-inventory.test.js core/test/e2e-remove.test.js`
   Deps: none
   Traps: `core/bin/e2e-inventory.js` ships in `web/Containerfile:56`—keep it strictly read-only and never open `write_key_file` there. `core/tools/e2e-remove.js` must do nothing when `require()`d. Sort keys in code-unit order (never `localeCompare`), matching `e2e-inventory.js:15-16`.

2. `core/tools/e2e-remove.js`, `core/test/e2e-remove.test.js`, and `web/test/containerfile.test.js:8-25`: add CLI argument parsing, write-key validation, MCP CFactory delete executor, `gh` delete/archive executor, redaction, fail-fast reporting, pre-check/post-check orchestration, and container-image exclusion test:
   - CLI `main(argv, env, write, { spawn, sourceFactory, writeClientFactory } = {})`:
     - Flags: `--list <file>`, `--approve-hash <64-hex>`, optional `--only <set-key>`, optional `--phase <all|cfactory|github>`, optional `--holds <file>`, optional `--factories <file>`, optional `--write-key-file <file>`, optional `--apply`. Invalid/duplicate/missing flags return `2` with usage line.
     - Default (no `--apply`): read and hash-verify `--list`, require `--approve-hash === approved.hash`, run `buildRemovalPlan`, print `[dry-run]` action lines and `[manual]` AIFactory lines, return `0`. Never open scope files, key files, holds/factories files, CFactory, or `gh`.
     - With `--apply`: require `--holds <file>`; verify `--list` and `--approve-hash`; run `buildRemovalPlan`; read holds/factories/scopes; run live pre-check via `takeInventory` + `compareBeforePhase` (if non-empty, write redacted diff lines and return `1` with zero mutations); when CFactory steps exist, validate write key (`--write-key-file` or `scope.source.write_key_file`: absolute path, regular file, `(mode & 0o077) === 0`, realpath distinct from `scope.source.key_file`, regex `/^(acw|cfk)_[A-Za-z0-9]{16,}$/`), add both keys to `makeRedactor([readKey, writeKey])`, and call ONLY `cfactory_delete_card` (`{ card_key }`) or `cfactory_delete_git_repository` (`{ repository_id }`) via `@modelcontextprotocol/sdk` (30s timeout per call, fail-fast on `isError`/error/non-JSON/timeout → `cfactory-delete-failed`); when GitHub steps exist, verify `/user` login is `olafkfreund` and run `spawn('gh', ['repo', 'delete'|'archive', fullName, '--yes'], { stdio: ['ignore', 'pipe', 'ignore'] })` (60s timeout, fail-fast → `github-delete-failed`); print `[applied]` per succeeded step and `[manual]` for AIFactory items; on failure print `[stopped] after <n>/<total> actions` and `error: <fixed-code>` (exit `4`); after all steps succeed, run `takeInventory` (with `approved`) + `compareAfterPhase` and exit `0` (`[after-check] ok`) or `1` (diff lines).
     - `require.main === module` guard at bottom; export `{ main, buildRemovalPlan, compareBeforePhase, compareAfterPhase }`.
   - Red test first: add CLI `--apply`, dry-run offline isolation, key-redaction, fail-fast, and `web/test/containerfile.test.js` `!isCopied('core/tools/e2e-remove.js')` assertions and confirm the new tests fail before implementation. Then implement and verify all cases: dry-run makes zero `spawn`/`sourceFactory`/`writeClientFactory` calls; `--apply` pre-check drift aborts before any delete; bad write-key mode (`0644`), symlink to read key, invalid key format, wrong GitHub login, CFactory tool error mid-batch (stops before entries/GitHub), and `gh` failure mid-batch all return `4` with fixed error code and zero key leakage; full `--apply` and phased `--phase cfactory` → `--phase github` and `--only` canary runs pass post-check with exit `0`; leftover item in post-check returns `1`.
   → verify by `node --test core/test/e2e-remove.test.js web/test/containerfile.test.js`
   Deps: 1
   Traps: Never touch `core/src/sinks/cfactory-write.js`. Never print raw Node, MCP, or `gh` errors (`FIXED` error set only, else `internal`). Always close both read and write MCP clients in `finally`. Never copy `core/tools` in `web/Containerfile`.

3. `docs/e2e-removal-runbook.md` (new): write the operator runbook matching the exact CLI flags, exit codes, and safety boundaries of `core/bin/e2e-inventory.js` and `core/tools/e2e-remove.js`:
   - State the two-gate rule (Gate 1 campaign finished on agent bus + issue #60; Gate 2 owner `OK <sha256>` on exact list) and the runtime rule (every irreversible live step—GitHub repos, CFactory cards/entries, standalone test cards such as `FCT-164`—is a lead/owner step needing explicit owner OK at run time).
   - Provide exact copy-pasteable commands for: fresh inventory, offline dry-run, Canary 1 (no card), Canary 2 (with `backlog` card), bulk `--phase cfactory --apply`, manual AIFactory project unregistration, bulk `--phase github --apply`, and final standalone `e2e-inventory.js --check ... --after` verification.
   - Include a dedicated section for manual cleanup of standalone `FCT-*` test cards (explicitly naming `FCT-164` as an example and `FCT-165` on repository 21) explaining why `e2e-remove.js` refuses them and the owner-approved manual procedure.
   - Include the later Repository 21 scope-removal procedure (`scope.cluster.json` + `deploy/k8s/bootstrap-secrets.sh`, owner OK, bus announcement, no active call/investigation), partial-failure recovery (stop → fresh inventory → new Gate 2 hash), and rollback notes.
   → verify by `node --test core/test/readme.test.js core/test/e2e-remove.test.js` and manual command-flag consistency check against `core/tools/e2e-remove.js`
   Deps: 2
   Traps: Keep private/cluster-internal strings consistent with repo docs; never include secrets or real API keys; never suggest running `--apply` without explicit owner OK at run time.

4. Manager verification, graph refresh, and independent reviews (manager):
   - Run `cd core && node --test` and `node --test web/test/containerfile.test.js` and `git diff --check`.
   - Confirm `core/package.json`, `core/package-lock.json`, `core/src/sinks/cfactory-write.js`, and `web/Containerfile` are unchanged.
   - Run `graphify update .` after all code/doc edits.
   - Run independent diff reviews (`codex`, `agy`) against this plan and `git diff`; triage every finding in `## Review triage` and fix confirmed issues.
   - Open PR with `Refs #60` (not `Closes #60`, because post-merge outcomes `O6` and `O7` remain open until live gates open and execution is verified).
   → verify by `cd core && node --test && node --test ../web/test/containerfile.test.js && git diff --check`
   Deps: 1, 2, 3
   Traps: Merging to `main` triggers `.github/workflows/deploy.yml` (rebuilding `rfactory-web` and `rfactory-stt`), so merging requires the normal release window, owner OK, and bus announcement—even though `core/tools/e2e-remove.js` is excluded from the image.

## Post-merge

Every step below is a **lead step** (never a coder step). Every irreversible deletion requires the **owner's explicit OK at run time** before the command is executed.

1. **Gate 1 confirmation (lead):** obtain explicit confirmation on the agent bus from the campaign session that the `e2e-*` campaign is finished, no run needs the repositories under `olafkfreund` or `Freundcloud`, and nothing outside the factories uses the public ones. Record the answer and event ID on issue #60.
2. **Read-only factories inspection and fresh inventory (lead):** inspect AIFactory, PFactory, and TFactory for every listed project (or obtain written owner acceptance of any gap), run `node core/bin/e2e-inventory.js --holds ~/.config/rfactory/e2e-holds.json --factories ~/.config/rfactory/e2e-factories.json --out ~/.config/rfactory/e2e-list.json`, and post the Markdown list and SHA-256 hash on issue #60.
3. **Gate 2 owner approval (owner):** owner replies on issue #60 with `OK <sha256>`. Lead announces the upcoming shared-factory cleanup on the agent bus.
4. **Offline dry-run review (lead):** run `node core/tools/e2e-remove.js --list ~/.config/rfactory/e2e-list.json --approve-hash <sha256>` (zero API calls) and share the exact `[dry-run]` and `[manual]` output with the owner.
5. **Canary 1 — single `remove` set without a card (lead, requires explicit owner runtime OK):** run `node core/tools/e2e-remove.js --list ... --approve-hash <sha256> --holds ... --factories ... --only <set-no-card> --phase cfactory --apply`. Confirm only that entry and its derived project disappeared (`default_repository_id` and all other projects unchanged). Take a fresh inventory and obtain a new Gate 2 `OK <new-hash>` before proceeding.
6. **Canary 2 — single `remove` set with a `backlog` card (lead, requires explicit owner runtime OK):** run `node core/tools/e2e-remove.js --list ... --approve-hash <new-hash> --holds ... --factories ... --only <set-with-card> --phase cfactory --apply`. Confirm only that card, entry, and derived project disappeared. Take a fresh inventory and obtain a new Gate 2 `OK <bulk-hash>`.
7. **Bulk CFactory removal (lead, requires explicit owner runtime OK):** run `node core/tools/e2e-remove.js --list ... --approve-hash <bulk-hash> --holds ... --factories ... --phase cfactory --apply` (adding `--write-key-file` if org-admin key is separate). Confirm post-CFactory check exits `0`.
8. **AIFactory project unregistration (owner/lead manual step, requires explicit owner runtime OK):** unregister each idle `[manual] unregister aifactory project <id>` entry on the AIFactory admin page, or explicitly record deferral on issue #60 while preserving the approved JSON mapping.
9. **Bulk GitHub repository removal/archiving (owner or lead with explicit owner runtime OK):** run `node core/tools/e2e-remove.js --list ... --approve-hash <bulk-hash> --holds ... --factories ... --phase github --apply` (runs post-CFactory pre-check + `node_id` check first, executes `gh repo delete`/`archive --yes`, then runs `compareAfter`).
10. **Standalone `FCT-*` test card cleanup, e.g. `FCT-164` (lead/owner manual step, requires explicit owner runtime OK per exact card key):** only if the owner explicitly authorizes removing a specific `FCT-*` test card at run time, follow the manual section of `docs/e2e-removal-runbook.md` outside `e2e-remove.js`.
11. **Final live after-check and RFactory verification (lead):** run `node core/bin/e2e-inventory.js --check ~/.config/rfactory/e2e-list.json --holds ~/.config/rfactory/e2e-holds.json --factories ~/.config/rfactory/e2e-factories.json --after` (must exit `0`), verify RFactory still lists its allowed projects and starts a call normally, post results on issue #60, and tick `O6`/`O7` once complete. (Repository 21 stays held for its own later pass after `#52` and `scope.cluster.json` update.)

## Tests

- `node --test core/test/e2e-inventory.test.js` — passes, including the read-only `takeInventory` export test.
- `node --test core/test/e2e-remove.test.js` — passes all offline dry-run, hash-binding, protected-target (`FCT-164`, `FCT-165`, entries `1`/`2`, kept project, scope project, default repo), wildcard-refusal, write-key validation, redaction, fail-fast, canary `--only`, phased `--phase cfactory`/`github`/`all`, and post-check tests.
- `node --test web/test/containerfile.test.js` — passes, including assertion that `core/tools/e2e-remove.js` is not copied into `web/Containerfile`.
- `cd core && node --test` — full core test suite passes (including `test/licence.test.js` and `test/readme.test.js`).
- `git diff --check` — clean, zero whitespace/conflict errors.

## Rollback

- **Pre-merge / code rollback:** revert the PR commit. `core/tools/e2e-remove.js` is never called by any running service and is excluded from `web/Containerfile`, so reverting changes zero runtime behavior (though merging a revert to `main` triggers the standard image rebuild).
- **Post-merge live removal rollback:** GitHub repository deletion (`gh repo delete`) is **irreversible**—that is why it runs last after both canaries, pre-checks, and explicit owner runtime OK. GitHub archiving (`gh repo archive`) can be reversed with `gh repo unarchive`. Deleted CFactory repository entries can be re-registered from the archived approved JSON if needed; soft-deleted CFactory cards remain in CFactory's database audit history.

## Deviations

- Inventory accepts an unpaired release carrying `node_id` and `aifactory_project_id` so subsequent approvals retain the GitHub and manual actions after CFactory removal. Factory observations for that ID determine eligibility, including running-work holds. The same handoff supports recovery of an archive decision.
- The read-only inventory module exports `readInventoryConfig` so the pre-check and write client share one source snapshot. Inventory and removal use shared embedded-key redaction.
- Planning rejects a single-set canary on a shared project with `shared-project`. In `--phase all` an intermediate inventory checks CFactory removal before the first GitHub mutation.
- Each GitHub mutation checks the approved repository identity. Archive uses GraphQL by node ID. Delete first renames the approved node to a random tombstone, verifies the tombstone name and node ID, then deletes that name. After-checks track surviving renamed nodes.

## Evidence

- Steps 1–3: both full suites 898 passed, 0 failed (lead rerun before review); the container exclusion test passed.
- Review round 1 (9 Codex findings): 905 passed. Round 2 (5 Codex, 4 agy): 911 passed. Round 3 (3 Codex): 917 passed. Round 4 (2 Codex: newly missing factory checks, archived tombstone): 922 passed. Round 5 (2 Codex: redacted project IDs refused in planning, holds reread at every pre-check): 926 passed. Round 6 (1 Codex: redacted card keys, fixed for every identifier kind with one validator): 937 passed. Round 7 (3 from a fresh Codex reviewer: private forks, tenant identity under both keys, tombstone-orphan recovery): 944 passed, 0 failed. Each finding had a red test first, with offline fakes only. The lead reran both full suites after every round.
- The removal tool was never run against real services. The canary and bulk runs are lead steps that need the owner's OK after merge (see the runbook).
- Pending implementation after plan approval.

## Review triage

- Codex (gpt-6.2-astra) review: 9 confirmed (5 P1, 4 P2), all fixed. Re-check 1: 5 confirmed (factory holds for carried canaries, name-bound GitHub mutation, shared redaction, archive recovery, COPY normalization), all fixed. The GitHub delete now renames by node ID to a random tombstone and then deletes it; archive goes by node ID. Re-check 2: 3 confirmed (running work for ordinary targets, tombstone length, archived delete targets), all fixed. Re-check 3: 2 confirmed (newly missing factory checks at the GitHub boundary, an archived tombstone at the final lookup), both fixed. Re-check 4: 2 confirmed (unmatched redacted project IDs, a stale holds file at the GitHub boundary), both fixed. Re-check 5: 1 confirmed (redacted card keys used as live identifiers), fixed for the whole class. Fresh reviewer: 3 confirmed (private-fork deletion, write key bound to the wrong tenant, recovery when the original name is taken), all fixed.
- agy (gemini-4-neon-medium, plan mode): unrecorded deviations (now recorded), held-set wording, holds-file rotation, and input validation. All fixed. It found no blocking safety defect.
- Accepted residual risk: someone could take the random tombstone name between its verified lookup and the delete. The runbook covers it.
- Review output is advice; no reviewer approved anything.
- Pending plan and diff reviews.
