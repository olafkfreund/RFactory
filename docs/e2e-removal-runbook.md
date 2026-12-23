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
  - a selected set with non-empty `reasons`.
- Held sets are skipped in bulk. Selecting a held set with `--only` returns `unknown-set` (exit `4`).

## CLI reference

### `core/bin/e2e-inventory.js` (read-only)

- **Take inventory:** `node core/bin/e2e-inventory.js --holds <holds.json> [--factories <factories.json>] --out <list.json>`
- **Compare against approved list:** `node core/bin/e2e-inventory.js --holds <holds.json> [--factories <factories.json>] --check <list.json> [--after]`
- **Exit codes:** `0` ok / zero diffs, `1` drift or incomplete removal (`--check`), `2` invalid or conflicting flags, `4` read/validation error (`error: <fixed-code>`).
- **Holds file:** the lists `holds`, `releases` and `archive`, and optionally `gone` (see "Repositories already gone").

### `core/tools/e2e-remove.js`

- **Usage:**
  `node core/tools/e2e-remove.js --list <list.json> --approve-hash <sha256> [--only <set-key>] [--phase cfactory|github|all] [--holds <holds.json>] [--factories <factories.json>] [--write-key-file <file>] [--apply]`
- **Flags:**
  - `--list <list.json>`: required; inventory JSON to execute against.
  - `--approve-hash <sha256>`: required; 64-character lowercase hex SHA-256 matching `approved.hash` and the computed file hash.
  - `--only <set-key>`: optional; restricts execution to one exact `remove` or `archive` set key. Choose a canary whose project belongs to that set alone (`shared-project` otherwise).
  - `--phase <cfactory|github|all>`: optional (default `all`); selects CFactory only, GitHub only, or both.
  - `--holds <holds.json>`: required when `--apply` is set (ignored in dry-run).
  - `--factories <factories.json>`: optional; passed to live pre-check/post-check `takeInventory` under `--apply`.
  - `--write-key-file <file>`: optional; overrides `scope.source.write_key_file` when CFactory steps exist. Must be an absolute path to a regular file with mode `0600` (no group/other bits), distinct realpath and inode from `scope.source.key_file`, matching `/^(acw|cfk)_[A-Za-z0-9]{16,}$/`.
  - `--apply`: enables live execution after pre-check verification.
- **Exit codes:**
  - `0`: dry-run succeeded, or `--apply` completed all steps and post-check passed (`[after-check] ok`).
  - `1`: live pre-check drift before any mutation, a failed CFactory boundary check before the first GitHub mutation in `--phase all`, or a post-check diff after execution.
  - `2`: invalid, duplicate, or missing CLI flags.
  - `4`: validation or execution failure (`error: <fixed-code>`). On mid-batch failure, prints `[stopped] after <n>/<total> actions` first.

## Pre-flight gates

**Host config (before any run on the host):** the host's `~/.config/rfactory/scope.json` names the pod's read-key path (`/run/rfactory/cfactory-read-key`), which does not exist on the host, so both tools stop with `key-read-failed`. Use a private copy for every inventory and removal command in this runbook:

```bash
umask 077
mkdir -m 0700 ~/.config/rfactory/e2e-config
jq --arg key "$HOME/.config/rfactory/cfactory-read-key" '.source.key_file = $key' \
  ~/.config/rfactory/scope.json > ~/.config/rfactory/e2e-config/scope.json
cp ~/.config/rfactory/scope.cluster.json ~/.config/rfactory/e2e-config/scope.cluster.json
chmod 0600 ~/.config/rfactory/e2e-config/*.json
export RFACTORY_CONFIG=~/.config/rfactory/e2e-config
```

Keep both project allowlists as they are; change only the key path. For the write key pass `--write-key-file ~/.config/rfactory/cfactory-write-key` to `core/tools/e2e-remove.js`. Use the same config directory for a list and for every check or apply against it. Never print a key file.

1. **Gate 1 — Campaign finished:** Obtain explicit confirmation on the agent bus from the campaign session that the `e2e-*` campaign is finished, no run needs the repositories under `olafkfreund` or `Freundcloud`, and nothing outside the factories uses the public repositories. Record the answer and event ID on issue #60.
2. **Factories inspection:** Inspect AIFactory, PFactory, and TFactory read-only for every listed project (or obtain written owner acceptance of any gap).
3. **Fresh inventory:** Take a fresh read-only inventory (choose a new output filename because `--out` uses exclusive creation):

   ```bash
   node core/bin/e2e-inventory.js \
     --holds ~/.config/rfactory/e2e-holds.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --out ~/.config/rfactory/e2e-list.json
   ```

   Post the Markdown table and the `hash` (`<sha256>`) on issue #60.
4. **Gate 2 — Owner approval:** Wait for the owner to reply on issue #60 with `OK <sha256>`.
5. **Agent bus announcement:** Announce the upcoming shared-factory cleanup on the agent bus before running any `--apply` step.

## Repositories already gone

A GitHub repository may be gone before this runbook starts. The inventory never guesses; each case needs the step below. Do them before the fresh inventory of the pre-flight gates.

**A kept `e2e-…-P5-…` entry without its repository.** Only `P1` names are removable sets. An `olafkfreund/e2e-YYYYMMDD-P5-<n>` CFactory entry is a kept entry, and the inventory stops with `inventory-ambiguous` when a kept entry's GitHub repository is missing. The owner acknowledges each such entry in a comment on issue #60; add one line per entry to the optional `gone` list of the holds file:

```json
"gone": [ {"repository_id": 40, "by": "<owner>", "link": "<issue-comment-url>"} ]
```

A line has exactly these three keys. It is accepted only for a kept `P5` entry whose repository is really missing. It is refused (`invalid-holds`) for entries `1` and `2`, the default entry, the kept project, a scope project, a `P1` set, a project shared with a set, any other kept repository, an unknown or repeated ID, and an entry whose repository exists again. The entry, its project and its cards stay kept and are never removal targets. The Markdown lists each acknowledgement under "Releases and archive lines"; the hash covers it. Any other missing kept repository (for example `olafkfreund/tfactory-testing`) still stops the inventory: restore it or ask the owner.

**A hold line whose set is gone.** A `holds`, `releases` or `archive` line that matches no set stops the inventory with `invalid-holds`; the tool cannot tell a stale line from a typo. Confirm that the CFactory entry and the GitHub repository are both absent, then remove the line from the holds file for the next inventory. Keep the old holds file unchanged for every check against a list that was approved with it.

**A `P1` set without its repository.** The set is `held` with `unpaired`. To remove its CFactory side, the owner authorizes on issue #60 and the holds file gets a `releases` line `{"repository_id": <id>, "kind": "unpaired", "by": "<owner>", "link": "<issue-comment-url>"}`; every other reason of the set still holds it. Once the set is `remove`, its actions are the card deletions, the entry deletion and the manual AIFactory unregistration only. `--phase github` has nothing to do for it. After the CFactory removal the set disappears from the next inventory entirely, so do not write a carry-forward release line for it.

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
4. Follow the canary handoff below. Write the next inventory to `e2e-list-2.json` and obtain Gate 2 approval before Canary 2.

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
     --holds ~/.config/rfactory/e2e-holds-2.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --only <set-with-card> \
     --phase cfactory \
     --apply
   ```

3. Confirm `[after-check] ok` (exit `0`) and verify only that card, entry, and derived project disappeared.
4. Repeat the handoff for both canaries. Write the next inventory to `e2e-list-bulk.json` and obtain Gate 2 approval before bulk removal.

### Carry each CFactory canary into the next approval

This handoff applies to a canary whose GitHub repository survives its CFactory removal. A canary that had no GitHub repository (see "Repositories already gone") is gone from the next inventory; skip the handoff for it and check only that it is absent.

Keep each approved list with the holds and factories files used to produce it. Before editing, copy the previous holds file to `e2e-holds-2.json` for Canary 2 or `e2e-holds-bulk.json` for bulk removal. Use that copy with `--holds` for the new inventory and every apply or check against its list. If factory observations change, save the refreshed facts in a new file and use its path with that list. From the canary's original approved row, record the exact GitHub full name, `node_id`, and `entry.aifactory_project_id` (including a JSON null) on issue #60. The surviving GitHub repository now lacks a CFactory entry, so a fresh inventory would normally classify it as held for `unpaired` and `not-checked`.

Recheck the three factories against the saved project ID and confirm the GitHub identity. Obtain the owner's issue-comment authorization for the remaining GitHub deletion and manual AIFactory action and for each release. Reconcile holds, releases and archive decisions in the next holds file. Replace obsolete entry-ID selectors for the canary with its exact GitHub name, retaining the authority and reason for each decision. Keep unrelated holds intact. For these delete canaries, stop on a conflicting archive decision or unresolved hold.

Add a GitHub-keyed `unpaired` release carrying the two IDs from the original row, and, only for an owner-accepted inspection gap, a separate GitHub-keyed `not-checked` release. The carried project ID supplies factory observations. Running work holds the set even with both releases. Use the owner's name and actual issue #60 comment link for both. For example, the two objects in `releases` have this form:

```json
[
  {"github":"<full-name>","kind":"unpaired","by":"<owner>","link":"<issue-comment-url>","node_id":"<approved-node-id>","aifactory_project_id":"<original-project-id>"},
  {"github":"<full-name>","kind":"not-checked","by":"<owner>","link":"<issue-comment-url>"}
]
```

Use the fresh inventory command with the reconciled inputs and a new output filename. Check every prior canary is present as `remove` with the original node ID, the GitHub deletion and, for each non-null project ID, the manual unregistration. Stop if any is missing or held. Post the remaining actions and new hash, obtain the owner's `OK <hash>`, and review the offline dry-run. Keep these mappings through the bulk list so the final `--after` reports a surviving canary as drift.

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
     --holds ~/.config/rfactory/e2e-holds-bulk.json \
     --factories ~/.config/rfactory/e2e-factories.json \
     --phase cfactory \
     --apply
   ```

3. Before the first mutation, both credentials must return the same non-empty tenant ID through the read-only `cfactory_list_cards` tool. Empty, mixed or unreadable tenant evidence stops the run. Confirm all `cfactory_delete_card` actions ran before `cfactory_delete_git_repository` actions and post-check prints `[after-check] ok` (exit `0`).

### Phase B: manual AIFactory project unregistration

AIFactory project unregistration has no MCP delete tool. With **explicit owner OK at run time**:

- Unregister each idle project printed as `[manual] unregister aifactory project <id>` on the AIFactory admin page; or
- Explicitly record deferral on issue #60 while preserving the approved inventory JSON mapping.

### Phase C: bulk GitHub repository removal and archiving

`--phase github` verifies the exact post-CFactory intermediate state (including unchanged GitHub `node_id`s and unchanged held/kept sets) and confirms `gh` is signed in as `olafkfreund` before each batch. Immediately before the GitHub phase, the tool reads the factory observations file again and checks each target’s approved project ID for running work, including projects whose CFactory entry has disappeared. Each write first checks the approved name and node ID. Archiving uses GraphQL `archiveRepository` with the approved node ID. Deletion renames that node with `updateRepository` to `<name>-rfx-del-<32 random hex digits>` (shortening the original name to keep the total within 100 characters), verifies the returned identity and looks up the exact tombstone name. Planning requires a recorded `forks_count` of zero for deletion. A repository with forks can be approved for archiving. After rename, the tool checks that the tombstone’s fork list is empty, its count is zero and it is unarchived. Only a matching node ID and full name permit `gh repo delete <owner>/<tombstone> --yes`. The final GETs and deletion are separate calls. A fork could be created or the random tombstone name could change hands in that interval. Keep the repository quiescent through deletion.

Planning rejects a `remove` decision for an already archived GitHub repository with `invalid-plan`. Reconcile the intended outcome with the owner. For deletion, obtain explicit authorization to unarchive first and verify the repository’s node ID. To retain the repository, record an owner-approved archive-only decision in the holds file. In either case take a fresh inventory, confirm the intended action, obtain Gate 2 approval for the new hash and review the dry-run.

1. **Obtain explicit owner OK at run time**, then apply:

   ```bash
   node core/tools/e2e-remove.js \
     --list ~/.config/rfactory/e2e-list-bulk.json \
     --approve-hash <bulk-hash> \
     --holds ~/.config/rfactory/e2e-holds-bulk.json \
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
  --holds ~/.config/rfactory/e2e-holds-bulk.json \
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
4. Reconfirm Gate 1. Before the fresh inventory, record the owner-authorized named release in the holds file's `releases` array with `repository_id: 21`, `kind: "named"`, the owner's `by` and the authorizing issue #60 comment `link`. Preserve the original named hold.
5. Take fresh inventory with the holds and factories files. Verify entry 21 is eligible with empty reasons and exactly the intended actions. Obtain Gate 2 `OK <hash>`, review the dry-run, then obtain explicit runtime OK before applying to its exact set key.

## Partial-failure recovery and rollback

- **On any non-zero exit (exit `1` drift or exit `4` `[stopped] after <n>/<total> actions`):** Stop immediately. Do not retry with the old list or old hash.
- If a rename may have succeeded, use the node ID from the saved approved JSON to resolve the current name. Record both on issue #60. With explicit owner OK, restore the verified node to its original name only if that name is free.
- **Occupied original name.** Query the saved node and inspect the original name separately:
  ```bash
  gh api graphql -f query='query($id:ID!){node(id:$id){... on Repository{id nameWithOwner isArchived forkCount}}}' -f id="$SAVED_NODE_ID"
  gh api --method GET "repos/$ORIGINAL_FULL_NAME" --jq '{node_id,full_name}'
  ```
  Verify the first result is the approved node in the expected owner’s tombstone namespace and the second is a different node. Record the replacement’s ID. Leave the replacement in place. If identity is uncertain, stop recovery.
- Fresh inventory labels the occupied set `tombstone-orphan`, records both names and IDs, and assigns no actions. When truncation permits multiple original names, inspect every flagged candidate against the saved approval. Reconcile obsolete entry-ID selectors in a new holds file, take fresh inventory, and obtain a new Gate 2 hash for unrelated sets.
- To recover the orphan separately, obtain explicit owner authorization naming the saved node ID and a new, unused recovery name. Rename **that node** with GraphQL `updateRepository(input:{repositoryId:$id,name:$name})`. Verify the returned ID and new full name and confirm the replacement still has its recorded ID. Keep the recovered repository and any forks pending a separate owner decision. Record the outcome and refresh inventory. If recovery is deferred, keep the orphan open on issue #60.
- Preserve every outstanding archive decision. If its CFactory entry disappeared, copy the old holds file to a new recovery file, change the archive selector from the vanished entry ID to the exact surviving GitHub name, and retain its author and issue link. Carry the approved node ID and outstanding manual project ID in the GitHub-keyed unpaired release. Recheck factory activity. Verify the fresh list shows the same node ID, `archive repository <full-name>` and `unregister aifactory project <id>` for outstanding manual work. Record any completed manual action on the issue and reconcile it with the owner before approval.
- **Recovery sequence:** Inspect what `[applied]` lines succeeded, reconcile the holds for any deleted entries as in the canary handoff, then run `node core/bin/e2e-inventory.js --holds <holds.json> --factories <factories.json> --out <new-list.json>` (omit `--factories` only when the approved workflow used no factories file) to capture the actual live state, post the new list and hash on issue #60, and obtain a new Gate 2 `OK <new-hash>` before continuing.
- **Rollback capabilities:**
  - **GitHub `gh repo delete`:** **Irreversible** (which is why GitHub runs last after both canaries, pre-checks, and explicit owner runtime OK).
  - **GitHub archive:** Reversible with `gh repo unarchive <owner/repo>`.
  - **CFactory repository entries:** Deleted entries can be re-registered from the archived approved inventory JSON.
  - **CFactory cards:** Soft-deleted cards remain in CFactory's database audit history.
