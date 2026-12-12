# `e2e-*` cleanup operator runbook

This runbook governs live removal and archiving of `e2e-*` test sets across CFactory, AIFactory, and GitHub using `core/bin/e2e-inventory.js` (strictly read-only) and `core/tools/e2e-remove.js` (dry-run by default).

## Safety rules and boundaries

- **Exact approved list only:** `core/tools/e2e-remove.js` only acts on exact set keys (`<owner>/e2e-YYYYMMDD-p1-<n>`) and IDs present in a SHA-256-verified inventory JSON produced by `core/bin/e2e-inventory.js`. Wildcards, globs, and pattern matching are rejected (`unknown-set`).
- **Dry-run by default:** Without `--apply`, `core/tools/e2e-remove.js` is 100% offline. It verifies `--list` and `--approve-hash`, prints `[dry-run]` and `[manual]` lines, and makes zero network, API, scope, or key-file calls.
- **Explicit owner OK at run time:** Every irreversible live step (`--apply` for CFactory or GitHub, manual AIFactory project unregistration, and standalone `FCT-*` test card cleanup) is a lead/owner step and **must not be run without explicit owner OK at run time**.
- **Protected targets (hardcoded refusal):** `core/tools/e2e-remove.js` refuses (`protected-target`, exit `4`) any action touching:
  - repository entries `1` and `2`, `default_repository_id`, or `is_default`;
  - project `5d78d4b9-35f9-4445-92c1-78f3ff60a494` or any project listed in configured scope files;
  - `olafkfreund/tfactory-testing`, `olafkfreund/aifactory-demo`, or any non-`e2e-*` GitHub repository;
  - any `FCT-*` card key (including `FCT-164` and `FCT-165`);
  - any set with non-empty `reasons` or `state: "held"`.

## CLI reference

### `core/bin/e2e-inventory.js` (read-only)

- **Take inventory:** `node core/bin/e2e-inventory.js --holds <holds.json> [--factories <factories.json>] --out <list.json>`
- **Compare against approved list:** `node core/bin/e2e-inventory.js --holds <holds.json> [--factories <factories.json>] --check <list.json> [--after]`
- **Exit codes:** `0` ok / zero diffs, `1` drift or incomplete removal (`--check`), `2` invalid or conflicting flags, `4` read/validation error (`error: <fixed-code>`).

### `core/tools/e2e-remove.js`

- **Usage:**
  `node core/tools/e2e-remove.js --list <list.json> --approve-hash <sha256> [--only <set-key>] [--phase cfactory|github|all] [--holds <holds.json>] [--factories <factories.json>] [--write-key-file <file>] [--apply]`
- **Flags:**
  - `--list <list.json>`: required; inventory JSON to execute against.
  - `--approve-hash <sha256>`: required; 64-character lowercase hex SHA-256 matching `approved.hash` and the computed file hash.
  - `--only <set-key>`: optional; restricts execution to one exact `remove` or `archive` set key.
  - `--phase <cfactory|github|all>`: optional (default `all`); selects CFactory only, GitHub only, or both.
  - `--holds <holds.json>`: required when `--apply` is set (ignored in dry-run).
  - `--factories <factories.json>`: optional; passed to live pre-check/post-check `takeInventory` under `--apply`.
  - `--write-key-file <file>`: optional; overrides `scope.source.write_key_file` when CFactory steps exist. Must be an absolute path to a regular file with mode `0600` (no group/other bits), distinct realpath and inode from `scope.source.key_file`, matching `/^(acw|cfk)_[A-Za-z0-9]{16,}$/`.
  - `--apply`: enables live execution after pre-check verification.
- **Exit codes:**
  - `0`: dry-run succeeded, or `--apply` completed all steps and post-check passed (`[after-check] ok`).
  - `1`: live pre-check drift before any mutation, or post-check diff after execution.
  - `2`: invalid, duplicate, or missing CLI flags.
  - `4`: validation or execution failure (`error: <fixed-code>`). On mid-batch failure, prints `[stopped] after <n>/<total> actions` first.

## Pre-flight gates

1. **Gate 1 — Campaign finished:** Obtain explicit confirmation on the agent bus from the campaign session that the `e2e-*` campaign is finished, no run needs the repositories under `olafkfreund` or `Freundcloud`, and nothing outside the factories uses the public repositories. Record the answer and event ID on issue #60.
2. **Factories inspection:** Inspect AIFactory, PFactory, and TFactory read-only for every listed project (or obtain written owner acceptance of any gap).
3. **Fresh inventory:** Take a fresh read-only inventory (remove any old output file first because `--out` uses exclusive creation):

   ```bash
   node core/bin/e2e-inventory.js \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --out ~/.config/rfactory/e2e-list.json
   ```

   Post the Markdown table and the `hash` (`<sha256>`) on issue #60.
4. **Gate 2 — Owner approval:** Wait for the owner to reply on issue #60 with `OK <sha256>`.
5. **Agent bus announcement:** Announce the upcoming shared-factory cleanup on the agent bus before running any `--apply` step.

## Offline dry-run verification

Run the default offline dry-run first and share the `[dry-run]` and `[manual]` output with the owner:

```bash
node core/tools/e2e-remove.js \
  --list ~/.config/rfactory/e2e-list.json \
  --approve-hash <sha256>
```

Confirm exit code `0`, ordered `[dry-run]` lines (`delete card ...` → `delete entry ...` → `delete repository ...` / `archive repository ...`), and `[manual] unregister aifactory project <id>` lines.

## Canary 1: single `remove` set without a card

Verify deployed CFactory behavior on one `remove` set that has no cards (`<set-no-card>`).

1. **Offline dry-run for the canary:**

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list.json \
     --approve-hash <sha256> \
     --only <set-no-card> \
     --phase cfactory
   ```

2. **Obtain explicit owner OK at run time**, then apply (add `--write-key-file <file>` if the org-admin write key is separate from `scope.source.write_key_file`):

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list.json \
     --approve-hash <sha256> \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --only <set-no-card> \
     --phase cfactory \
     --apply
   ```

3. Confirm `[after-check] ok` (exit `0`) and verify only that entry and its derived project disappeared (`default_repository_id` and all other projects remain unchanged).
4. Take a fresh inventory to a new file and obtain a new Gate 2 `OK <new-hash>` on issue #60 before Canary 2.

## Canary 2: single `remove` set with a `backlog` card

Verify card-then-entry deletion on one `remove` set that has a `backlog` card (`<set-with-card>`).

1. **Offline dry-run for Canary 2:**

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-2.json \
     --approve-hash <new-hash> \
     --only <set-with-card> \
     --phase cfactory
   ```

2. **Obtain explicit owner OK at run time**, then apply:

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-2.json \
     --approve-hash <new-hash> \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --only <set-with-card> \
     --phase cfactory \
     --apply
   ```

3. Confirm `[after-check] ok` (exit `0`) and verify only that card, entry, and derived project disappeared.
4. Take a fresh inventory to a new file and obtain a new Gate 2 `OK <bulk-hash>` on issue #60 before bulk removal.

## Phased bulk removal

Execute in strict order: CFactory first, manual AIFactory second, GitHub last.

### Phase A: bulk CFactory removal

1. Review the dry-run for `--phase cfactory`:

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-bulk.json \
     --approve-hash <bulk-hash> \
     --phase cfactory
   ```

2. **Obtain explicit owner OK at run time**, then run bulk CFactory removal (add `--write-key-file <file>` if needed):

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-bulk.json \
     --approve-hash <bulk-hash> \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --phase cfactory \
     --apply
   ```

3. Confirm all `cfactory_delete_card` actions ran before `cfactory_delete_git_repository` actions and post-check prints `[after-check] ok` (exit `0`).

### Phase B: manual AIFactory project unregistration

AIFactory project unregistration has no MCP delete tool. With **explicit owner OK at run time**:

- Unregister each idle project printed as `[manual] unregister aifactory project <id>` on the AIFactory admin page; or
- Explicitly record deferral on issue #60 while preserving the approved inventory JSON mapping.

### Phase C: bulk GitHub repository removal and archiving

`--phase github` verifies the exact post-CFactory intermediate state (including unchanged GitHub `node_id`s and unchanged held/kept sets) and confirms `gh` is signed in as `olafkfreund` before running `gh repo delete <repo> --yes` or `gh repo archive <repo> --yes`.

1. **Obtain explicit owner OK at run time**, then apply:

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-bulk.json \
     --approve-hash <bulk-hash> \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --phase github \
     --apply
   ```

2. Confirm `[after-check] ok` (exit `0`).

## Final verification

Run the standalone post-removal check against the bulk approved list:

```bash
node core/bin/e2e-inventory.js \
  --check ~/.config/rfactory/e2e-list-bulk.json \
  --holds ~/.config/rfactory/e2e-holds.json \
  --factories ~/.config/rfactory/e2e-factories.json \
  --after
```

Confirm exit code `0`, verify RFactory still lists its allowed projects and starts a call normally, and post the confirmation on issue #60.

## Manual cleanup of standalone `FCT-*` test cards

`core/tools/e2e-remove.js` unconditionally refuses all `FCT-*` card keys (`protected-target`), including standalone test cards such as `FCT-164` and `FCT-165` on Repository 21. This protects real project cards from automated bulk deletion.

To remove a specific standalone `FCT-*` test card outside `e2e-remove.js`:

1. **Explicit owner OK per exact card key:** Confirm the exact card key (e.g., `FCT-164`) with the owner at run time.
2. **Active reference check:** Verify no active test, plan, or call references that card key.
3. **Single-card deletion:** Delete the card in the CFactory UI or via a single owner-approved call.
4. **Board verification:** Confirm the card is gone from the active board and other `FCT-*` cards are untouched.

## Later Repository 21 scope-removal procedure

Repository 21 (`363c82fe-ac47-4e9b-8322-0108275b8f54`) stays held until its own later pass:

1. Confirm issue `#52` no longer needs Repository 21.
2. Resolve `FCT-165` using the manual `FCT-*` test card procedure above (with explicit owner runtime OK).
3. With **explicit owner OK**, an **agent bus announcement**, and **no active call or investigation**, remove `363c82fe-ac47-4e9b-8322-0108275b8f54` from `scope.cluster.json` and apply via `deploy/k8s/bootstrap-secrets.sh`.
4. Re-run Gate 1, fresh `e2e-inventory.js`, Gate 2 `OK <hash>`, dry-run, and `--apply` for Repository 21.

## Partial-failure recovery and rollback

- **On any non-zero exit (exit `1` drift or exit `4` `[stopped] after <n>/<total> actions`):** Stop immediately. Do not retry with the old list or old hash.
- **Recovery sequence:** Inspect what `[applied]` lines succeeded, run `core/bin/e2e-inventory.js --out <new-list.json>` to capture the actual live state, post the new list and hash on issue #60, and obtain a new Gate 2 `OK <new-hash>` before continuing.
- **Rollback capabilities:**
  - **GitHub `gh repo delete`:** **Irreversible** (which is why GitHub runs last after both canaries, pre-checks, and explicit owner runtime OK).
  - **GitHub `gh repo archive`:** Reversible with `gh repo unarchive <owner/repo>`.
  - **CFactory repository entries:** Deleted entries can be re-registered from the archived approved inventory JSON.
  - **CFactory cards:** Soft-deleted cards remain in CFactory's database audit history.
