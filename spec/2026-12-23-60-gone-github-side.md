---
status: approved
issue: 60
intent: intent/2026-12-23-60-gone-github-side.md
---

# Spec: inventory a tenant whose `e2e-*` GitHub repositories are already gone

## Design

One code change, in `build()` of `core/bin/e2e-inventory.js`: an optional fourth list in the holds file, `gone`, by which the owner acknowledges a kept entry whose GitHub repository no longer exists.

```json
{ "holds": [], "releases": [], "archive": [],
  "gone": [ { "repository_id": 40, "by": "olafkfreund", "link": "https://github.com/olafkfreund/RFactory/issues/60#issuecomment-123" } ] }
```

**D1. Line shape.** `gone` is optional; when present it is an array. Each line has exactly the keys `repository_id` (positive safe integer), `by` (non-blank string) and `link` (a string that matches the existing `linkPattern`, an issue #60 comment URL; the type is checked first, because a one-item array would pass the pattern by coercion). Anything else is `invalid-holds`.

**D2. What a line may name.** Exactly one kept entry (an entry that is not a set) of the fresh inventory, never of the approved list, also in `--check` and `--after` runs, and all of:

- its `project` matches `/^olafkfreund\/e2e-\d{8}-P5-\d+$/i`;
- its id is not 1, 2 or `default_repository_id`;
- its effective project id (`aifactory_project_id ?? "repo:<id>"`) is not the kept project `5d78d4b9-35f9-4445-92c1-78f3ff60a494` and not in the cluster or p620 scope;
- its effective project is in `kept.projects`, so it is not shared with a `P1` set (a set's project is left out of `kept.projects`, line 112);
- its GitHub repository is missing (`exists === false`);
- no other `gone` line names the same id.

Any failure is `invalid-holds`. A line for a repository that exists again is refused, so a stale acknowledgement cannot linger.

**D3. Kept check.** The clause `kept.github.some((g) => !g.exists)` (line 120) becomes: some kept entry is missing on GitHub and has no `gone` line → `inventory-ambiguous`. The other clauses of that check do not change. `gone` is validated before this check, so a malformed line reports `invalid-holds`.

**D4. Record.** `kept.github[]` keeps `exists: false` for the acknowledged entries; the entry, its project and its cards stay in `kept`. `record.holds.gone` holds the lines sorted by `repository_id`, and is written only when the holds file has the key, so a list made before this change keeps its hash. `hashOf` covers both.

**D5. Markdown.** `render()` adds one line per acknowledgement under `## Releases and archive lines`: `` `gone` `<id> <project>` by `<by>` `<link>` ``, so the owner sees what the hash approves.

**D6. Drift.** `compare` and `comparePartial` already diff `holds` and `kept`. `compareAfter` diffs `kept` only; it also reports `changed holds.gone` when the acknowledgement lines differ from the approved list. Its treatment of the other holds lists does not change.

**D7. Removal tool.** No logic change in `core/tools/e2e-remove.js`. `buildRemovalPlan` already accepts `github: null` and then plans cards and the entry only. New tests pin that, and that the pre-check and after-check pass with acknowledged kept entries. If a test shows a logic gap, the coder stops and reports; the plan goes back to this spec.

**D8. Stale holds.** A hold line whose set no longer exists stays `invalid-holds`. The runbook says: confirm the entry and the repository are both absent, then remove the line for the next inventory; keep the old holds file for checks against a list approved with it.

**D9. Host config.** No code. The runbook adds a pre-flight step: a private directory (`0700`) with `0600` copies of `scope.json` and `scope.cluster.json`, the copy's `source.key_file` pointing at the host's read key, used through `RFACTORY_CONFIG` for both tools. `--write-key-file` already covers the write key.

**D10. Removing sets without a GitHub side.** The runbook says: such a set is `held` with `unpaired`; the owner releases it with a `releases` line (`kind: "unpaired"`, by `repository_id`); its actions are then CFactory-only, and the GitHub phase has nothing to do for it. A CFactory-only canary disappears from the next inventory entirely, so the runbook's carry-forward release line (which needs a surviving GitHub node) is not written for it.

## Alternatives rejected

- **Widen the pattern to `P\d+`.** The nine would become `held` sets, but a release could then delete `P5` entries and cards, and every later campaign's too. That widens what the tool may delete; the owner has not asked for it.
- **Drop the existence check for unprotected kept entries.** A real kept repository (for example `rfactory-standup-notes`) could vanish, or a `gh` read could come back short, and the inventory would pass in silence.
- **Accept any kept entry in `gone`.** One wrong id would wave through the loss of a repository that matters. The name pattern keeps the exception to the observed campaign.
- **A new error code for stale holds.** A stale line and a typo look the same to the tool; a new code adds surface to both CLIs for no safety gain.
- **A `--key-file` flag.** `RFACTORY_CONFIG` already selects the config for both tools; a flag adds a credential override and has to pass the `expectedSource` check.
- **Diff all of `holds` in `compareAfter`.** It would change the after-check of existing flows; only `gone` is new here.

## Risks

- A wrong acknowledgement hides the loss of a `P5` repository. Bounded: the entry and card stay kept, the line needs the owner's comment link, and the Markdown shows it before approval.
- `gone` changes the holds schema. Bounded: the key is optional and omitted from the record when absent; a test pins an old list's hash.
- A later campaign (`P6`) hits the same refusal. Accepted: it fails closed and needs its own decision.
- No host or cluster is changed. The tools run only on the lead's host.

## Verification

- O1: `core/test/e2e-inventory.test.js` — a kept `P5` entry missing on GitHub without a `gone` line → `inventory-ambiguous`; the existing `tfactory-testing` case still refuses.
- O2: same file — with a `gone` line the inventory succeeds; the entry, project and card are in `kept`; `kept.github` has `exists: false`; `holds.gone` is sorted; the Markdown has the line; a record built without the key has the same hash as before the change.
- O3: same file — table test: ids 1, 2, default, a `P1` set entry, a non-`P5` kept entry, unknown id, duplicate, kept project, scope project by UUID and by `repo:<id>`, a project shared with a `P1` set, a repository that exists, and each malformed shape → `invalid-holds`. With an approved list supplied (the `--after` path): an acknowledged entry that disappeared, and one whose repository reappeared → `invalid-holds`.
- O4: `core/test/e2e-remove.test.js` — a released `P1` set with `github: null` plans card then entry steps and no GitHub step; `--apply` with fakes in `--phase all` and `--phase cfactory` makes no `gh` write and ends `[after-check] ok` with an acknowledged kept entry; changing only a `gone` line is reported as drift.
- O5: `grep` for the new runbook sections, and a read-through of the runbook against the plan's list for step 3.
- O6: post-merge, the lead runs the inventory on the host and posts the table and hash on #60.
