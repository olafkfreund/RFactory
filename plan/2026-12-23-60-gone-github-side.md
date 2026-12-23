---
status: approved
issue: 60
spec: spec/2026-12-23-60-gone-github-side.md
coders:
  1: codex   # small tricky fail-closed logic in the inventory; another provider (agy) reviews the diff
  2: codex   # same context as step 1, test-only; keeps agy free as the diff reviewer
tiers:
  1: "heavy — changes a fail-closed guard of the deletion inventory and the holds schema"
  2: "standard — tests only for the removal tool, no logic change, regression check exists"
  3: "light — runbook text, one file, grep check (manager)"
  4: "standard — full test run of both suites and graph refresh (manager)"
reviewers:
  - codex (plan)   # heavy step: independent read of the guard design before coding
  - agy (diff)     # did not implement; reads the diff against this plan
files:
  - intent/2026-12-23-60-gone-github-side.md
  - spec/2026-12-23-60-gone-github-side.md
  - plan/2026-12-23-60-gone-github-side.md
  - core/bin/e2e-inventory.js
  - core/test/e2e-inventory.test.js
  - core/test/e2e-remove.test.js
  - core/tools/e2e-remove.js   # expected unchanged; listed only in case step 2 goes back to the spec
  - docs/e2e-removal-runbook.md
  - graphify-out/**
dependencies: []
---

# Plan: inventory a tenant whose `e2e-*` GitHub repositories are already gone

## Summary of the approved decisions

Facts (read-only, 2026-12-23): no `e2e-*` repository exists on GitHub. CFactory has 51 `…-P1-…` entries (removable sets) and 9 `olafkfreund/e2e-<date>-P5-<n>` entries (ids 40, 43, 44, 47, 48, 57, 58, 62, 63, one card each). The inventory matches only `P1`, so the nine are *kept* entries, and the kept check at `core/bin/e2e-inventory.js:118-123` refuses with `inventory-ambiguous` because their repositories are missing. They are not in the holds file. Next, two holds lines by GitHub name are stale and refuse with `invalid-holds`. With both resolved the inventory succeeds: 51 sets, all `held` (`unpaired`).

Decisions:

- **D1.** The holds file gets an optional list `gone`. A line has exactly `repository_id` (positive safe integer), `by` (non-blank string), `link` (`typeof` string first, then the existing `linkPattern`; a one-item array would pass the pattern by coercion). Any other shape → `invalid-holds`. `gone` present but not an array → `invalid-holds`.
- **D2.** A line must name exactly one kept entry (not a set) of the fresh inventory, never of the approved list, also when `approved` is supplied, for which all hold: `project` matches `/^olafkfreund\/e2e-\d{8}-P5-\d+$/i`; id is not 1, 2 or `default_repository_id`; the effective project id (`aifactory_project_id ?? "repo:<id>"`) is not `5d78d4b9-35f9-4445-92c1-78f3ff60a494` and not in `scopes.cluster` or `scopes.p620`; the effective project is in `kept.projects` (so not shared with a `P1` set, whose project lines 112-113 leave out of `kept.projects`); the repository is missing on GitHub; no other line names the id. Otherwise `invalid-holds`.
- **D3.** In the kept check, `kept.github.some((g) => !g.exists)` becomes "a kept entry is missing on GitHub and has no `gone` line" → `inventory-ambiguous`. Nothing else in that check changes. `gone` is validated before the kept check.
- **D4.** `kept.github[].exists` stays `false` for acknowledged entries; entry, project and cards stay in `kept`. `record.holds.gone` (sorted by `repository_id`) is written only when the holds file has the key, so older lists keep their hash.
- **D5.** `render()` prints one line per acknowledgement under `## Releases and archive lines`: `` - `gone` `<id> <project>` by `<by>` `<link>` ``.
- **D6.** `compareAfter` also reports `changed holds.gone` when the lines differ from the approved list. `compare` and `comparePartial` already diff `holds` and `kept`.
- **D7.** `core/tools/e2e-remove.js` gets no logic change; tests pin the CFactory-only plan for a `github: null` set and the checks with acknowledged kept entries.
- **D8.** A stale hold line stays `invalid-holds`; the runbook says how to retire it.
- **D9.** Host config: runbook only (`RFACTORY_CONFIG` copy), no flag.
- **D10.** Runbook: a set without a GitHub side is released with a `releases` line of kind `unpaired` by `repository_id`; its steps are CFactory-only.
- The removable pattern stays `P1`. `P5` entries and cards are never targets.

## Design

Suggestions before drafting, and what was taken:

- **Codex:** take the acknowledgement list, limited to the observed `olafkfreund/e2e-<date>-P5-<n>` names (taken, D2); check the effective project id against both scopes and the kept project (taken, D2); exact three fields (taken, D1); render the acknowledgement (taken, D5); add `holds` to the `compareAfter` loop (taken for `gone` only, D6: diffing the older lists would change existing after-checks); keep `invalid-holds` for stale holds and keep the old holds file for checks against its list (taken, D8); docs only for the key path (taken, D9).
- **agy:** the list is the right shape; widening to `P\d+` widens deletion, dropping the check fails open (both rejected in the spec); check `repo:<id>` scope ids (taken, D2); validate `gone` before the kept check so a malformed line says `invalid-holds` (taken, D3); render `gone` (taken, D5); no new error code (taken, D8); docs only for the key path (taken, D9); `--apply` tests with fakes for `--phase all` and `cfactory` (taken, step 2).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The inventory still refuses when a kept entry's GitHub repository is missing and nobody acknowledged it | `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` | pre-merge |
| O2 With an owner acknowledgement per entry, the inventory accepts a kept `P5` entry whose GitHub repository is gone, keeps the entry and card, and shows the acknowledgement | `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` | pre-merge |
| O3 An acknowledgement is refused for anything but a kept `P5` entry whose repository is really missing | `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` | pre-merge |
| O4 The removal tool plans only CFactory steps for a released `P1` set without a GitHub side, and its checks pass with acknowledged kept entries | `cd core && node --test --test-name-pattern "gone" test/e2e-remove.test.js` | pre-merge |
| O5 The runbook says how to run both tools on the host with a private config copy, and how to reconcile the holds file | `grep -c "RFACTORY_CONFIG" docs/e2e-removal-runbook.md` and `grep -n "## Repositories already gone" docs/e2e-removal-runbook.md`, plus the read-through of step 3 | pre-merge |
| O6 A read-only inventory on the host succeeds, and its table and hash are on issue #60 | Post-merge step 3, by the lead | post-merge |

## Steps

1. `core/bin/e2e-inventory.js` and `core/test/e2e-inventory.test.js`: implement D1 to D6.
   - `build()` lines 114-123: compute `scopeIds` (now at line 158) before the kept check; validate `holds.gone` (D1, D2) right before it; change the `exists` clause (D3). The shape check of the holds object at lines 125-126 must allow the optional `gone` key and run before `gone` is read.
   - Lines 154-157 (`recordedHolds`): add `gone` sorted by `repository_id`, only when the key is present (D4).
   - `compareAfter` lines 272-274: add the `holds.gone` comparison (D6).
   - `render()` lines 433-436: add the `gone` lines (D5), each value through `code()`.
   - Tests, written first, every test name containing the word `gone`: (a) unacknowledged missing kept `P5` → `inventory-ambiguous`; (b) acknowledged → success, entry, project and card in `kept`, `exists: false`, sorted `holds.gone`, Markdown line; (c) table of refusals per D1 and D2 (ids 1, 2, default, a `P1` set entry, a non-`P5` kept entry, unknown id, duplicate, kept project, scope by UUID and by `repo:<id>`, a project shared with a `P1` set, repository exists, each malformed shape including a one-item array as `link`) → `invalid-holds`; (c2) through `build()` with `approved` supplied (the `--after` path): an acknowledged entry that is gone from the fresh inventory, and one whose repository exists again → `invalid-holds`, while the existing holds, releases and archive lines keep resolving against `approved.sets` as today (line 140); (d) a record built from a holds file without `gone` has no `holds.gone` key, and the base fixture's hash equals a literal computed on the pre-step sources and pinned in the test; (e) `compare` and `compareAfter` report a changed `gone` line, and `compareAfter` is clean when nothing changed; (f) a hold line by GitHub name whose set does not exist still → `invalid-holds`.
   - Red: on a scratch copy of the pre-step sources with the new tests, `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` fails (acknowledged case throws `inventory-ambiguous`).
   → verify by `cd core && node --test test/e2e-inventory.test.js` (all pass)
   Deps: none
   Traps: the existing `tfactory-testing` missing case (test line 141) must still refuse; do not touch `pattern`, `E2E_NAME` or the tombstone regex; no new error code (`FIXED` unchanged); errors stay fixed strings; run `npm ci` in `core/` first, never use `NODE_PATH`; `graphify query` before grep or source reads; no staging or commits.
   Skills: none

2. `core/test/e2e-remove.test.js`: tests only (D7), every test name containing `gone`.
   - `buildRemovalPlan` on a list with a released `P1` set whose `github` is `null`: steps are the card deletes then the entry delete, no `github_*` step, the manual unregister listed when the entry has an AIFactory project.
   - `main` with `--apply` and the suite's fakes, `--phase all` and `--phase cfactory`: no `gh` write call, output ends `[after-check] ok`, with one acknowledged kept `P5` entry (`exists: false`, `holds.gone`) in the approved and the fresh inventory.
   - Same setup with only a `gone` line's `by` changed between the approved list and the fresh inventory: pre-check reports drift, exit 1, no delete call.
   - If any of these fails for a reason in `core/tools/e2e-remove.js`, stop and report: no logic change there without the spec.
   → verify by `cd core && node --test test/e2e-remove.test.js` (all pass)
   Deps: 1
   Traps: synthetic keys only (`acw_` plus 16 or more alphanumerics); never a live call; `core/tools/e2e-remove.js` stays unchanged; no staging or commits.
   Skills: none

3. `docs/e2e-removal-runbook.md`: four additions.
   - Pre-flight, before "Fresh inventory": **Host config.** The host's `scope.json` names the pod's key path. Make a private directory (`0700`), copy `scope.json` and `scope.cluster.json` into it (`0600`), set the copy's `source.key_file` to the host's read key, and export `RFACTORY_CONFIG=<dir>` for both tools; pass `--write-key-file` for the write key. Never print a key.
   - New section `## Repositories already gone` before "Offline dry-run verification": the `gone` list (shape, what it may name, that the owner's comment on #60 is the link); retiring a stale hold line (confirm entry and repository are both absent, remove it for the next inventory, keep the old file for checks against a list approved with it); sets without a GitHub side (released by an `unpaired` release line by `repository_id`, CFactory-only steps, nothing for the GitHub phase).
   - In that section and at "Carry each CFactory canary into the next approval" (runbook line 134): a CFactory-only canary disappears from the next inventory entirely, so no carry-forward release line is written for it.
   - CLI reference: `--holds` file may carry `gone`.
   → verify by `grep -n "## Repositories already gone" docs/e2e-removal-runbook.md && grep -c "RFACTORY_CONFIG" docs/e2e-removal-runbook.md && grep -c "0600" docs/e2e-removal-runbook.md` (heading found, counts at least 1), and the manager reads the changed sections against the four bullets above and records the read-through in `## Evidence`
   Deps: 1
   Traps: commands in the runbook are read-only or dry-run unless they sit under an existing `--apply` step; no key contents, no real key paths beyond `~/.config/rfactory/…`.
   Skills: none

4. Full check: `cd core && node --test test/e2e-inventory.test.js test/e2e-remove.test.js`, `cd web && node --test test/containerfile.test.js`, `git diff --stat origin/main -- core/tools/e2e-remove.js` (empty), then `graphify update .`.
   → verify by the three commands above (all pass, diff empty)
   Deps: 1, 2, 3
   Traps: the timeout tests in `core/test/github-web.test.js` are flaky on main and not part of this check.
   Skills: none

## Post-merge

All by the lead or the owner. Nothing here deletes anything.

1. Owner: one comment on #60 acknowledging that the GitHub repositories of entries 40, 43, 44, 47, 48, 57, 58, 62 and 63 are gone on purpose.
2. Lead: edit `~/.config/rfactory/e2e-holds.json` (keep a copy of the old file): remove the two `olafkfreund/e2e-20261124-P1-…` name lines after confirming neither has an entry or a repository; add nine `gone` lines linking the owner's comment.
3. Lead: make the host config copy (runbook pre-flight), run the read-only inventory, and post the table and hash on #60 (O6). Expected: 51 sets, all `held` with `unpaired`.
4. Owner: decide which `P1` sets to release (`unpaired`, and the other reasons each set carries). Removal stays behind the runbook's gates and `OK <hash>`.

## Tests

- `cd core && node --test test/e2e-inventory.test.js test/e2e-remove.test.js` → all pass.
- `cd web && node --test test/containerfile.test.js` → passes (the tools stay out of the image).
- Red, step 1: the new `gone` tests against the pre-step `core/bin/e2e-inventory.js` → fail.

## Rollback

Revert the merge commit. A holds file with a `gone` key is then refused (`invalid-holds`), which fails closed; remove the key to use the old tool. No data is changed by this task.

## Open questions

- Remove the nine `P5` entries and cards from CFactory later? Answer used: no, they stay kept; a later task if the owner asks.
- Who acknowledges? Answer used: the owner, one comment on #60; all nine lines link it.

## Deviations

None yet.

## Evidence

- 1: `cd core && node --test test/e2e-inventory.test.js` → tests 32, pass 32, fail 0
- 1 red: `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` on a scratch copy of the pre-step sources with the new tests → tests 9, pass 2, fail 7 (the acknowledged case throws `inventory-ambiguous`)
- 1: `node --test --test-name-pattern "legacy record without gone" test/e2e-inventory.test.js` on the pre-step sources → the pinned hash assertion passes; the test then stops at `invalid-holds` for the `gone` key, as expected before the change
- 2: `cd core && node --test test/e2e-remove.test.js` → tests 61, pass 61, fail 0 (4 new `gone` tests)
- 3: `grep -n "## Repositories already gone" docs/e2e-removal-runbook.md && grep -c "RFACTORY_CONFIG" docs/e2e-removal-runbook.md && grep -c "0600" docs/e2e-removal-runbook.md` → line 77, 1, 2; read-through by the manager: host config copy, `gone` list, stale hold line, set without a repository, canary carry-forward note and CLI reference line are all present and match the code
- 4: `cd core && node --test test/e2e-inventory.test.js test/e2e-remove.test.js` → tests 93, pass 93, fail 0
- 4: `cd web && node --test test/containerfile.test.js` → tests 3, pass 3, fail 0
- 4: `git diff --stat origin/main -- core/tools/e2e-remove.js` → empty; `graphify update .` → Code graph updated
- O1: `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` → all pass (unacknowledged missing kept P5 → `inventory-ambiguous`)
- O2: `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` → all pass (acknowledged entry, project and card stay kept; Markdown line)
- O3: `cd core && node --test --test-name-pattern "gone" test/e2e-inventory.test.js` → all pass (refusal table, also with an approved list supplied)
- O4: `cd core && node --test --test-name-pattern "gone" test/e2e-remove.test.js` → tests 4, pass 4, fail 0
- O5: docs/e2e-removal-runbook.md

## Review triage

- codex-plan r1: 3 findings
- codex-plan r1 F1 [blocker] D2 accepted a missing P5 entry that shares a project with a P1 set, whose project is then not in `kept.projects` (D4 broken) => fixed (spec/2026-12-23-60-gone-github-side.md)
- codex-plan r1 F2 `gone` must validate against fresh kept entries also when an approved list is supplied, with tests through `build()` for a vanished entry and a reappeared repository => fixed (plan/2026-12-23-60-gone-github-side.md)
- codex-plan r1 F3 O5's grep could pass with incomplete instructions; add a read-through and the CFactory-only canary carry-forward case => fixed (plan/2026-12-23-60-gone-github-side.md)
- agy-diff r1: 0 findings
