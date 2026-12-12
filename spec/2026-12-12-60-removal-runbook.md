---
status: approved
issue: 60
intent: intent/2026-12-12-60-removal-runbook.md
amends: spec/2026-11-27-60-e2e-repo-cleanup.md
---

# Spec: removal script (`e2e-remove.js`) and operator runbook for `e2e-*` cleanup

**This slice builds and tests the removal tooling and runbook offline; it deletes nothing during implementation.** Every live execution (inventory refresh, canaries, bulk CFactory/GitHub removal, manual AIFactory unregistration, and any standalone `FCT-*` test card cleanup such as `FCT-164`) stays a lead/owner post-merge step requiring the owner's explicit OK at run time.

## Design

### Amendments to `spec/2026-11-27-60-e2e-repo-cleanup.md`

This spec builds on `spec/2026-11-27-60-e2e-repo-cleanup.md` and `spec/2026-11-28-60-protected-inventory.md`, keeping both approval gates, exact-hash approval, protected-item guards, removal order, and `core/bin/e2e-inventory.js`'s read-only boundary intact. It amends two operational decisions from `spec/2026-11-27-60-e2e-repo-cleanup.md`:

1. **Separate dry-run-by-default removal script (`core/tools/e2e-remove.js`):** instead of hand-extracting IDs with `jq` and running ad-hoc UI/CLI deletes, a dedicated script reads the approved inventory JSON, verifies its SHA-256 hash against `--approve-hash`, defaults to an offline dry-run, and only mutates under explicit `--apply` after a live pre-check passes. `core/bin/e2e-inventory.js` never receives an `--apply` flag and never opens a write key.
2. **Lead-assisted execution under explicit runtime owner OK:** every `--apply` step (canaries, CFactory bulk, GitHub bulk) and every manual deletion (AIFactory project unregistration, standalone test cards such as `FCT-164`) is a lead step requiring explicit owner OK at run time, or may be run directly by the owner in their own terminal using the exact same command.

### Verified CFactory MCP delete contract

Verified read-only from the local `CFactory` checkout (`162d3b4`, `apps/backend/cfactory/mcp.py`):

- `cfactory_delete_card` (`mcp.py:533-540, 1508-1509`): scope `WRITE`; input `{ "card_key": "<string>" }`. Soft-deletes the card without touching GitHub.
- `cfactory_delete_git_repository` (`mcp.py:994-1005, 1247, 1411, 1644-1645`): scope `WRITE` and member of `_ORG_ADMIN_TOOLS`; input `{ "repository_id": <integer> }`. Hard-deletes the repository entry; when a derived project's last entry is gone, the derived project disappears automatically.
- No `cfactory_delete_project` tool exists.
- Neither tool calls GitHub or AIFactory. In grants mode, `cfactory_delete_git_repository` requires an org-admin key.
- Deployed CFactory behavior is not assumed identical to local source; Canary 1 (set without a card) and Canary 2 (set with a `backlog` card) verify deployed behavior before bulk removal.

### Status of `origin/docs/2026-11-27-60-e2e-repo-cleanup`

Verified via `git log origin/main..origin/docs/2026-11-27-60-e2e-repo-cleanup` and `git diff 5665a06..origin/docs/2026-11-27-60-e2e-repo-cleanup`: all 12 commits (11 slice-1 commits plus 1 merge of `origin/main`) were squash-merged onto `main` as PR #78 (`5665a06`) with zero unmerged delta on source, test, or artifact files, and PR #89 (`f96a925`) landed on top of them. Nothing on that branch is still needed.

### 1. Placement and production-image isolation

- **Removal script:** `core/tools/e2e-remove.js` (new). Living inside `core/` lets it resolve `@modelcontextprotocol/sdk` from `core/node_modules` and import `../bin/e2e-inventory.js` and `../src/redact.js` with zero new dependencies.
- **Not in `core/bin/`:** `web/Containerfile:55-56` copies `core/src` and `core/bin` into the `rfactory-web` image, and does **not** copy `core/tools`. Placing the removal script in `core/tools/` keeps all delete logic completely absent from the production web container image. `web/test/containerfile.test.js` adds an explicit assertion that `core/tools/e2e-remove.js` is not copied.
- **No delete tools in `core/src/sinks/cfactory-write.js`:** `TOOLS` (`core/src/sinks/cfactory-write.js:12-21`) and `createCfactoryWriter()` stay untouched so RFactory's runtime web app can never call CFactory delete tools.

### 2. Minimal read-only helper export in `core/bin/e2e-inventory.js`

`core/bin/e2e-inventory.js:422-436` already implements the complete read-only inventory pipeline (`readScopes`, `readKey`, `createCfactorySource().inventory()`, `readGithub`, `build`, `redactor.logSafe`, `hashOf`). Extracting those lines into a helper `takeInventory({ holds, factories, approved, env, spawn, sourceFactory })` inside `core/bin/e2e-inventory.js` and exporting it alongside `{ main, build, hashOf, compare, compareAfter, takeInventory }`:

- preserves `core/bin/e2e-inventory.js` as 100% read-only (no write key, no new endpoints, no CLI changes);
- lets `core/tools/e2e-remove.js` obtain a fresh redacted record for phase-aware pre-checks and post-checks while passing `approved` when removed targets are expected to be absent from fresh `sets` (avoiding the `invalid-holds` failure at `core/bin/e2e-inventory.js:129-132`).

### 3. Pure removal planner and phase comparators (`core/tools/e2e-remove.js`)

Pure functions exported for direct unit testing:

- **`buildRemovalPlan(approved, { only = null, phase = 'all' } = {})`**:
  1. Validates `approved` is a plain object with `version === 1`, string `hash`, `hashOf(approved) === approved.hash`, and arrays `sets` and `kept`. Otherwise throws `Error('list-hash-mismatch')` or `Error('invalid-plan')`.
  2. Validates `phase` is `'all'`, `'cfactory'`, or `'github'`.
  3. Validates `only` (when provided) is an exact lower-case key matching `/^(olafkfreund|freundcloud)\/e2e-\d{8}-P1-\d+$/` (no globs, wildcards, or regex metacharacters) and matches exactly one `remove` or `archive` set in `approved.sets`. If it matches a `held` set or no set, throws `Error('unknown-set')`.
  4. Selects target sets: either `[onlySet]` or all sets in `approved.sets` whose `state` is `'remove'` or `'archive'` (never `'held'`). If none exist, throws `Error('nothing-to-remove')`.
  5. Re-derives the exact expected action sequence from each selected set's structured fields (`cards`, `entry`, `github`, `state`) and **requires exact string equality with `set.actions`** (`core/bin/e2e-inventory.js:170-174`). Any mismatch (tampered or hand-edited action list) throws `Error('invalid-plan')`.
  6. **Hardcoded protected-target guard (defense in depth):** throws `Error('protected-target')` if any selected set or action touches:
     - `entry.id` in `{1, 2}` or `entry.id === approved.default_repository_id`,
     - `project.id === '5d78d4b9-35f9-4445-92c1-78f3ff60a494'` or in `approved.scopes.cluster` or `approved.scopes.p620`,
     - any `card_key` matching `/^FCT-/i`,
     - any GitHub repository whose lower-case `full_name` does not match `/^(olafkfreund|freundcloud)\/e2e-\d{8}-p1-\d+$/` or matches `olafkfreund/tfactory-testing` or `olafkfreund/aifactory-demo`,
     - any `set.reasons.length > 0`.
  7. Builds the strictly ordered execution plan across selected sets (sorted by `set.key`, then card key / entry id):
     - **Step group 1 (CFactory cards, when `phase !== 'github'`):** `{ kind: 'cfactory_delete_card', setKey, cardKey }` — always before entries so no card ever points at a deleted repository entry.
     - **Step group 2 (CFactory repository entries, when `phase !== 'github'`):** `{ kind: 'cfactory_delete_git_repository', setKey, repositoryId }` — derived CFactory projects disappear with their last entry.
     - **Manual checklist (never executed by the script):** `{ kind: 'manual_aifactory_unregister', setKey, projectId }` for every selected set with non-null `entry.aifactory_project_id`.
     - **Step group 3 (GitHub repositories, when `phase !== 'cfactory'`):** `{ kind: 'github_delete_repo' | 'github_archive_repo', setKey, fullName, nodeId }` — last, because GitHub deletion cannot be undone.
  8. Returns `{ targetKeys, steps, manual }`.

- **`compareBeforePhase(approved, fresh, { only = null, phase = 'all' } = {})`**:
  - For `phase === 'all'` or `phase === 'cfactory'`: delegates to `compare(approved, fresh)` (`core/bin/e2e-inventory.js:182-212`). Must return `[]` (zero drift).
  - For `phase === 'github'`: expects the exact post-CFactory intermediate state before GitHub removal:
    - `kept`, `default_repository_id`, and `scopes` are unchanged;
    - no new set key exists in `fresh.sets`;
    - every `held` set and every non-targeted `remove`/`archive` set (when `--only` is set) is unchanged (`github`, `entry`, `project`, `cards`, `factories`);
    - every targeted set has its CFactory `entry`, `project`, and `cards` completely gone from `fresh.sets` and `fresh.kept`, while its `github` object (including `full_name`, `node_id`, `archived`, `branches`, `issues`, `hooks`) still matches `approved` identically.

- **`compareAfterPhase(approved, fresh, { only = null, phase = 'all' } = {})`**:
  - For full completion (`only === null` and `phase !== 'cfactory'`): delegates to `compareAfter(approved, fresh)` (`core/bin/e2e-inventory.js:214-243`). Must return `[]`.
  - For `phase === 'cfactory'` (full or `--only`): verifies the exact post-CFactory state above (targeted CFactory cards, entries, and derived projects are gone everywhere in `fresh`; all GitHub objects, non-targeted sets, held sets, `kept`, `default_repository_id`, and `scopes` are unchanged).
  - For `--only <key>` with `phase === 'all'` or `phase === 'github'`: verifies only `<key>` reached its final removed/archived state (CFactory items gone everywhere; GitHub repo gone for `remove`, or archived with identical `full_name` and `node_id` for `archive`), while all other sets, `kept`, `default_repository_id`, and `scopes` are unchanged.

### 4. Executors, credential handling, and CLI (`core/tools/e2e-remove.js`)

- **CLI usage:**
  - Dry-run (default, 100% offline):
    `e2e-remove --list <list.json> --approve-hash <sha256> [--only <set-key>] [--phase cfactory|github|all]`
  - Live execution (lead/owner only, with explicit owner OK at run time):
    `e2e-remove --list <list.json> --approve-hash <sha256> --holds <holds.json> [--factories <factories.json>] [--only <set-key>] [--phase cfactory|github|all] [--write-key-file <file>] --apply`
  - Passing `--holds`, `--factories`, or `--write-key-file` without `--apply` is rejected (usage error, exit 2) or ignored? Rejecting unexpected live-only flags in dry-run? Actually, allowing `--holds`/`--factories` to be ignored or rejected: rejecting `--write-key-file` without `--apply` (exit 2) makes accidental key loading impossible; allowing `--holds`/`--factories` on the command line so an operator can run the exact dry-run command and then append `--apply` without retyping flags is ergonomic AND still 100% offline in dry-run (never opens `--holds`, `--factories`, scope, or keys unless `--apply` is present). Let's make `--write-key-file` rejected without `--apply`? Even better: allow the exact same command with or without `--apply` (never reading keys, scope, or network unless `--apply` is present), and require `--holds <file>` when `--apply` is set!
- **Hash binding:** `--approve-hash` must be a 64-character lowercase hex SHA-256 string matching both `approved.hash` and `hashOf(approved)`. Mismatch exits `4` (`approve-hash-mismatch` or `list-hash-mismatch`).
- **Write key validation (`--apply` with CFactory steps only):**
  - Path comes from `--write-key-file` if given, otherwise `scope.source.write_key_file`.
  - Must be an absolute path, regular file, mode without group/other bits (`(mode & 0o077) === 0`), realpath distinct from `scope.source.key_file`, trimmed value matching `/^(acw|cfk)_[A-Za-z0-9]{16,}$/`.
  - Immediately added to `makeRedactor([readKey, writeKey])` so neither key can appear in any stdout line or error.
- **CFactory delete executor (strictly inside `core/tools/e2e-remove.js`):**
  - Connects via `@modelcontextprotocol/sdk` (`Client` + `StreamableHTTPClientTransport`) with `Authorization: Bearer <writeKey>` and 30s timeout per call.
  - Hardcoded allowlist of ONLY TWO tool names: `cfactory_delete_card` (`{ card_key }`) and `cfactory_delete_git_repository` (`{ repository_id }`). Any other tool name throws `Error('internal')`.
  - Treats `reply.isError`, non-JSON reply, or `{ error: ... }` as immediate failure (`Error('cfactory-delete-failed')`).
- **GitHub delete/archive executor (`--apply` with GitHub steps only):**
  - First verifies signed-in identity via `spawn('gh', ['api', '--method', 'GET', '/user'], { stdio: ['ignore', 'pipe', 'ignore'] })` -> `login === 'olafkfreund'`.
  - Executes fixed argument lists with NO shell (`stdio: ['ignore', 'pipe', 'ignore']`, 60s timeout):
    - `remove`: `spawn('gh', ['repo', 'delete', fullName, '--yes'], ...)`
    - `archive`: `spawn('gh', ['repo', 'archive', fullName, '--yes'], ...)`
  - Any spawn error, timeout, or non-zero exit throws `Error('github-delete-failed')`.
- **Fail-fast & audit trail:**
  - Before mutating: runs `takeInventory` + `compareBeforePhase`. If any diff exists, prints each diff line through `redactor.logSafe`, mutates **nothing**, and exits `1`.
  - During `--apply`: logs each action as `[applied] <action>` as it succeeds. On the first failure, stops immediately, logs `[stopped] after <n>/<total> actions`, prints `error: <fixed-code>`, and exits `4`. Never skips past a failure.
  - After all steps succeed: runs `takeInventory` (with `approved`) + `compareAfterPhase`. Prints `[after-check] ok` and exits `0` when empty; otherwise prints each diff line and exits `1`.
  - Always prints `[manual] unregister aifactory project <id>` lines for any manual AIFactory steps (never executes them).

### 5. Operator runbook (`docs/e2e-removal-runbook.md`)

A standalone runbook following RFactory's operator documentation style (`docs/multi-participant-test.md`, `docs/operator-guide.md`), covering:

1. **Scope and safety rules:** exact approved list only, dry-run by default, two gates plus explicit owner runtime OK for every irreversible action, protected items never touched by the script.
2. **Pre-flight gates:**
   - Gate 1: campaign finished on agent bus, recorded with event ID on issue #60.
   - Factories check: AIFactory, PFactory, TFactory read-only inspection (or written owner gap acceptance).
   - Fresh read-only inventory (`core/bin/e2e-inventory.js`) + Markdown list and SHA-256 hash posted on issue #60.
   - Gate 2: owner replies `OK <sha256>` on issue #60.
   - Agent bus announcement before mutating shared factory data.
3. **Offline dry-run verification:** exact command and expected `[dry-run]` / `[manual]` output review.
4. **Canary 1 (single `remove` set without a card):** dry-run → explicit owner runtime OK → `--only <set-key> --phase cfactory --apply` → inspect diff (only that entry and derived project gone; `default_repository_id` and other projects' names/slugs unchanged) → fresh inventory + new owner OK.
5. **Canary 2 (single `remove` set with a `backlog` card):** dry-run → explicit owner runtime OK → `--only <set-key> --phase cfactory --apply` → inspect diff (card, entry, and derived project gone; nothing else changed) → fresh inventory + new owner OK.
6. **Bulk removal in safe order (each phase gated on explicit owner runtime OK):**
   - Phase A (`--phase cfactory --apply`): cards first, then repository entries (derived projects disappear automatically), followed by automatic post-CFactory verification.
   - Phase B (manual owner step): unregister idle AIFactory projects listed as `[manual] unregister aifactory project <id>` on the AIFactory admin page (or explicitly defer and keep the JSON mapping on issue #60).
   - Phase C (`--phase github --apply`): pre-check verifies exact post-CFactory state and unchanged GitHub `node_id`s, then executes `gh repo delete`/`archive --yes`, followed by automatic `compareAfter` (`--after`) verification.
7. **Final verification:** standalone `core/bin/e2e-inventory.js --check <list.json> --holds <holds.json> [--factories <factories.json>] --after` exits `0`; verify RFactory still lists its allowed projects and starts a call normally; post results on issue #60.
8. **Manual cleanup of standalone `FCT-*` test cards (such as `FCT-164` or `FCT-165`) and Repository 21:**
   - Explicit rule: `core/tools/e2e-remove.js` refuses all `FCT-*` cards.
   - Separate owner-authorized checklist for deleting a specific test card (exact card key confirmed by owner at run time, confirm no active test/plan/call references it, delete in CFactory UI or single owner-approved call, verify board).
   - Later Repository 21 sequence: confirm `#52` no longer needs it, resolve `FCT-165`, remove project `363c82fe-ac47-4e9b-8322-0108275b8f54` from `scope.cluster.json` via `deploy/k8s/bootstrap-secrets.sh` (with owner OK, bus announcement, and no active call/investigation), then run both gates again.
9. **Partial failure recovery and rollback:** stop immediately on any non-zero exit; take a fresh inventory; get a new Gate 2 `OK <new-hash>` before continuing; note what is reversible (CFactory entry re-registration, GitHub unarchive) vs irreversible (GitHub repository delete, soft-deleted card audit records).

## Alternatives rejected

- **Adding `--apply` to `core/bin/e2e-inventory.js`:** rejected in `spec/2026-11-27-60-e2e-repo-cleanup.md`; keeping the inventory script strictly read-only preserves its security boundary and ensures `web/Containerfile` (`COPY core/bin`) never carries deletion code.
- **Putting `e2e-remove.js` in `core/bin/` or adding delete tools to `core/src/sinks/cfactory-write.js`:** would ship deletion code into the production `rfactory-web` image. Putting it in `core/tools/` keeps it completely outside the container image.
- **Allowing `FCT-*` deletion inside `e2e-remove.js`:** breaks the protected-card invariant established in PR #89 (`spec/2026-11-28-60-protected-inventory.md`). Standalone test cards like `FCT-164` belong to a manual, single-key owner step.
- **Skipping `--approve-hash` in dry-run:** verifying the hash in dry-run catches file/hash mismatches before the operator ever appends `--apply`.
- **Pattern-based deletion (`e2e-*`):** forbidden by the approved intent; exact set keys and IDs from the hash-verified JSON only.

## Risks

- **Accidental execution without owner OK:** mitigated by dry-run default, required `--approve-hash <64-hex>`, required `--apply` flag, and explicit runbook/policy requirement that every live `--apply` step needs explicit owner OK at run time.
- **CFactory org-admin permission refusal on `cfactory_delete_git_repository`:** mitigated by `--write-key-file` support, Canary 1 testing on one entry first, and fail-fast exit `4` before any GitHub step runs.
- **Drift between CFactory phase and GitHub phase (e.g., new `e2e-*` repo or recreated repo with different `node_id`):** mitigated by `compareBeforePhase('github')` checking every `github` object (including `node_id`), every `held` set, and every `kept` item before spawning any `gh` write command.
- **Partial failure mid-batch:** mitigated by strict ordering (cards → entries → GitHub), fail-fast on first error with clear `[applied]`/`[stopped]` output, and mandatory fresh inventory + new Gate 2 hash approval before resuming.
- **Credential leakage in output or errors:** mitigated by `makeRedactor([readKey, writeKey])`, fixed error codes only, and `stdio: ['ignore', 'pipe', 'ignore']` on all `gh` calls.
- **Shipping deletion tooling into production:** mitigated by placing the script at `core/tools/e2e-remove.js` and enforcing exclusion in `web/test/containerfile.test.js`.

## Verification

- **O1:** `node --test core/test/e2e-remove.test.js` verifies default dry-run mode verifies `--approve-hash`, prints exact ordered `[dry-run]` and `[manual]` lines for `remove`/`archive` sets only, and invokes zero `spawn`, `sourceFactory`, `mcpFactory`, or key-file reads.
- **O2:** `node --test core/test/e2e-remove.test.js` verifies rejection of wildcards/patterns in `--only`, mismatched/tampered hashes, tampered `set.actions`, live pre-check drift, and every protected target (entries `1`/`2`, kept project, scope project, default repo, `tfactory-testing`, `aifactory-demo`, `FCT-164`, `FCT-165`); `node --test web/test/containerfile.test.js` verifies `core/tools/e2e-remove.js` is not copied into `web/Containerfile`; `node --test core/test/e2e-inventory.test.js` verifies `e2e-inventory.js` stays read-only.
- **O3:** `node --test core/test/e2e-remove.test.js` (fakes only) verifies `--apply` enforces strict ordering (`cfactory_delete_card` → `cfactory_delete_git_repository` → `gh repo delete`/`archive --yes`), supports `--only` canaries and `--phase cfactory|github|all`, stops immediately on first error without leaking keys, and runs `compareAfter` / `compareAfterPhase`.
- **O4:** Review of `docs/e2e-removal-runbook.md` confirms every command flag, exit code, gate, canary checkpoint, manual AIFactory step, manual `FCT-*` test card procedure (`FCT-164`, `FCT-165`), Repository 21 scope procedure, and rollback rule matches `core/tools/e2e-remove.js` and `core/bin/e2e-inventory.js`.
- **O5:** `cd core && node --test` and `node --test web/test/containerfile.test.js` pass with zero live calls and zero changes to `core/package.json` or `core/package-lock.json`.
- **O6:** Post-merge lead execution record on issue #60 showing Gate 1 event ID, Gate 2 owner `OK <hash>`, and explicit owner runtime OK before each live canary, bulk phase, and any manual test card removal.
- **O7:** Post-merge live `node core/bin/e2e-inventory.js --check <list.json> --holds <holds.json> [--factories <factories.json>] --after` exits `0`, recorded on issue #60 alongside confirmation that RFactory lists its allowed projects normally.

## Open questions

1. **Confirm amending `spec/2026-11-27-60-e2e-repo-cleanup.md` to ship `core/tools/e2e-remove.js` (dry-run by default; `--apply` executed by lead only with explicit owner runtime OK, or by owner directly)?**
   - **Recommendation:** Approve. Keeping `core/bin/e2e-inventory.js` strictly read-only and excluding `core/tools/e2e-remove.js` from `web/Containerfile` preserves every original safety boundary while eliminating error-prone manual deletion of 25+ entries and 27+ repositories.
2. **Confirm keeping `FCT-*` cards permanently refused by `core/tools/e2e-remove.js`, with standalone test cards such as `FCT-164` handled only via the manual runbook section?**
   - **Recommendation:** Approve. Preserves PR #89's `protected-card` invariant unconditionally.
3. **Confirm optional `--write-key-file <path>` for org-admin `cfactory_delete_git_repository` access in grants mode?**
   - **Recommendation:** Approve, with strict `0600` mode, non-read-key realpath, format validation, and immediate redaction.
