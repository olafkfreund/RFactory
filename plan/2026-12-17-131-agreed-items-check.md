---
status: approved
issue: 131
tiers:
  1: "light — one more switch check in the pattern of RFACTORY_NOTES, two files, about 15 lines, covered by the existing fake-kubectl test"
  2: "light — runs existing checks, changes no code"
reviewers:
  - codex # Fresh read-only diff review: the check sits before any Secret write and matches core/src/scope.js.
  - agy (diff) # Independent read-only diff review of the same diff against this plan.
files:
  - plan/2026-12-17-131-agreed-items-check.md
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: bootstrap-secrets.sh checks RFACTORY_AGREED_ITEMS against agreed_items_enabled

## Why

`deploy/k8s/bootstrap-secrets.sh` refuses to write the scope Secret when the scope disagrees with the
Deployment's switches (`RFACTORY_WRITES`, `RFACTORY_SHARES`, `RFACTORY_INVESTIGATIONS`, `RFACTORY_NOTES`,
`RFACTORY_ELEVATED_BUILDS`, `RFACTORY_AGENTS`). It does not check `RFACTORY_AGREED_ITEMS` (#58).
RFactory refuses to start unless that switch and the scope's `agreed_items_enabled` agree
(`core/src/scope.js:226-230`), so an operator who changes one without the other gets a pod that will not
start, after the Secret is already written.

## Proposed outcome

- **O1.** The script refuses, before any kubectl write, when `RFACTORY_AGREED_ITEMS` and the scope's `agreed_items_enabled` disagree (switch on with scope off or absent; scope on with switch off or absent) or when the switch is neither `on` nor `off`.
- **O2.** The script accepts both matching pairs: switch `on` with `agreed_items_enabled: true`, and switch off or absent with `agreed_items_enabled` false or absent.

## Design

Copy the `RFACTORY_NOTES` check exactly:

- read the switch with `env_of RFACTORY_AGREED_ITEMS`; an absent switch is `off`, as `scope.js` reads it;
- add it to the `on|off` value check and its message;
- pass it to the Python block and refuse when
  `scope.get('agreed_items_enabled', False) is not (agreed_items == 'on')`.

Not checked here, on purpose: the other conditions `scope.js` puts on agreed items (a `cfactory` source,
projects). The script checks switch agreement only, for every switch; the issue asks for the same.

Alternatives rejected: a table-driven loop over all switches (a refactor nobody asked for); a separate test
file (the existing test already has the fake `kubectl` and the `refused` helper).

Risk: the test's fake `kubectl` answers any unknown switch with `FAKE_SHARES` (default `on`), so it needs an
`RFACTORY_AGREED_ITEMS` case or every existing test would start failing. No risk to the cluster: the
change adds one read-only `kubectl get` and a refusal.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 mismatched pairs and bad values are refused before any write | `bash deploy/k8s/bootstrap-secrets.test.sh` (new `refused` cases; they fail before the fix) | pre-merge |
| O2 both matching pairs are accepted | `bash deploy/k8s/bootstrap-secrets.test.sh` (new `run --dry-run` case with both on; every existing case has both off) | pre-merge |

## Steps

1. `deploy/k8s/bootstrap-secrets.test.sh:16-21,93-95,123-125` and `deploy/k8s/bootstrap-secrets.sh:41-71`:
   add the test cases first and see them fail, then add the check → verify by
   `bash deploy/k8s/bootstrap-secrets.test.sh`.
   - Test: add `*RFACTORY_AGREED_ITEMS*) printf '%s' "${FAKE_AGREED_ITEMS:-}" ;;` to the fake `kubectl`;
     add `FAKE_AGREED_ITEMS=on refused`, `FAKE_AGREED_ITEMS=maybe refused`, a scope with
     `"agreed_items_enabled":true` and the switch absent `refused`, the same with `FAKE_AGREED_ITEMS=off`
     `refused`, and a scope with `"agreed_items_enabled":true` plus `FAKE_AGREED_ITEMS=on` accepted by
     `run --dry-run`, and an explicit `FAKE_AGREED_ITEMS=off` with the default scope accepted.
   - Script: read the switch after the notes one, add it to the `on|off` check and message, pass it to
     Python and add the comparison after the notes comparison.
   Deps: none
   Traps: the fake `kubectl` default branch returns `FAKE_SHARES`; the test's `run` fails on any secret
   value in the output, so messages must not print file contents; never run the script against the live
   cluster; run `graphify update .` after the code change.
   Skills: none
2. Run the checks in `## Tests` and record the results in `## Evidence`.
   Deps: 1
   Traps: none
   Skills: none

## Post-merge

1. None. Production already runs with both on (factory-gitops #464); the next bootstrap run uses the check.

## Tests

- `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed`, exit 0.
- Red: the same command with the new test cases and the unchanged script → exits non-zero with
  `expected refusal:`.
- `shellcheck deploy/k8s/bootstrap-secrets.sh deploy/k8s/bootstrap-secrets.test.sh` → no new findings.

## Rollback

Revert the commit. The script goes back to not checking the switch; nothing in the cluster changes.

## Deviations

- Step 1: a failed read of `RFACTORY_AGREED_ITEMS` now refuses (`cannot read deploy/rfactory's agreed items
  switch`, exit 2), as the `RFACTORY_ELEVATED_BUILDS` read does, instead of counting as `off` as the
  `RFACTORY_NOTES` read does. An absent switch (a successful empty read) is still `off`. Reason: codex r1 F1.
  Test: `FAKE_FAIL_AGREED_READ=1 refused --dry-run`.
- Step 1: two more test cases with an explicit `"agreed_items_enabled":false` (switch `on` refused, switch
  `off` accepted). Reason: agy r1 F1.

## Evidence

- 1 red: `bash deploy/k8s/bootstrap-secrets.test.sh` (new cases, unchanged script) → `expected refusal: `, exit 1
- 1: `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed`, exit 0
- 1: mutants in a scratch copy (comparison removed; `on|off` check removed), each run with `bash bootstrap-secrets.test.sh` → `expected refusal: `, exit 1 for both
- 1 red: `bash deploy/k8s/bootstrap-secrets.test.sh` (failed-read case added for codex r1 F1, script not yet changed) → `expected refusal: --dry-run`, exit 1
- 1: `graphify update .` → `Code graph updated.`
- 2: `bash deploy/k8s/bootstrap-secrets.test.sh` (final tree) → `bootstrap-secrets tests passed`, exit 0
- 2: `shellcheck deploy/k8s/bootstrap-secrets.sh deploy/k8s/bootstrap-secrets.test.sh` → no output, exit 0
- O1: `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed` (six `refused` cases for #131)
- O2: `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed` (`FAKE_AGREED_ITEMS=off` with `false`, `FAKE_AGREED_ITEMS=on` with `true`, both `run --dry-run`)

## Review triage

- codex r1: 2 findings
- codex r1 F1 [blocker] a failed `kubectl get` of the switch becomes `off`, so a real mismatch could pass (bootstrap-secrets.sh:45-46) => fixed (deploy/k8s/bootstrap-secrets.sh)
- codex r1 F2 [blocker] command substitution strips a trailing newline, so a Deployment value `on\n` passes here but fails in scope.js => rejected: `env_of` reads all seven switches this way, so this is not specific to #131; changing it is outside this plan and needs its own issue
- agy-diff r1: 1 finding
- agy-diff r1 F1 an explicit `"agreed_items_enabled":false` is not exercised, only an absent key => fixed (deploy/k8s/bootstrap-secrets.test.sh)

- Lead rerun 2026-12-17: red (HEAD script, new tests) `expected refusal: ` exit 1; green `bootstrap-secrets tests passed`; shellcheck clean.
