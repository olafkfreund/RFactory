---
status: approved
issue: 59
spec: spec/2026-12-23-59-atlassian-cluster-bootstrap.md
coders:
  1: "codex — another provider; heavy, secrets handling"
  2: "codex — another provider; independent, its own test"
  3: "codex — another provider; keeps agy free to review the whole diff"
tiers:
  1: "heavy — writes credentials into cluster Secrets"
  2: "light — one probe target in two files with an existing check"
  3: "light — documentation"
reviewers:
  - "codex (plan) — plan review of a heavy, secrets-handling change"
  - "agy (diff) — did not implement any step"
files:
  - plan/2026-12-23-59-atlassian-cluster-bootstrap.md
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - deploy/k8s/check-egress.sh
  - deploy/k8s/check-egress.test.sh
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Atlassian bindings can be bootstrapped into the cluster

## Design

- A binding's `token_file` (`jira_read`, `jira_write`, `confluence_notes` in `projects.allow`) must be exactly `/run/rfactory/keys/atlassian-<name>`, `<name>` `[a-z0-9-]{1,32}`. Source: `$cfg/atlassian-keys/<name>`, regular file, mode 600. Published once as `atlassian-<name>` in `rfactory-keys`; unnamed files are not. The published file is a copy of the validated bytes, staged in the private temporary directory, never the source path read a second time.
- Bindings are read with agents on or off. With agents on, a project may carry `id` plus those three keys.
- Formats: read `\S{8,}` after trim; write one `email:token` line matching `core/src/scope.js:159` after removing one trailing newline; confluence `[!-~]{8,}`, no colon, one trailing newline removed.
- Reuse: each credential has its values (read and confluence: the token; write: the whole `email:token` pair and its token part), and all are compared, so a read token equal to a whole pair is caught. Emails compare without case. One name, or one shared value under two names, is allowed only inside one group (all readers; or writers of the same `(cloud_id, project)`). Confluence is its own group. A writer email differs from every reader email and from other groups' writers. No Atlassian secret equals a CFactory key or agent key.
- Every declared binding's file is required, dormant ones too.
- The rest of the binding schema stays checked by the app only.
- `check-egress.sh` probes `api.atlassian.com:443` unconditionally.

Suggestions asked on 2026-12-23:

- **Codex** (run `901f3538`): take this slice; agents on and off; validate everything before the first write; check reuse locally because a Secret loses file identity; allow a shared writer; note that dormant bindings become required. Taken.
- **agy** (run `30a5155c`): the same slice; mirror the `scope.js` schema and reuse rules; watch the hard-coded line numbers in `check-egress.test.sh`; dormant bindings. Taken: reuse rules, appending the target last so no line number moves. Not taken: the full schema mirror (spec, Alternatives rejected).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Bindings bootstrap with agents on or off and their token files are published | `bash deploy/k8s/bootstrap-secrets.test.sh` | pre-merge |
| O2 Bad or reused credentials are refused before any write, with no value printed | `bash deploy/k8s/bootstrap-secrets.test.sh` | pre-merge |
| O3 Without bindings the Secrets and key names are unchanged | `bash deploy/k8s/bootstrap-secrets.test.sh` | pre-merge |
| O4 The egress check probes api.atlassian.com:443 | `bash deploy/k8s/check-egress.test.sh` | pre-merge |

## Steps

1. `deploy/k8s/bootstrap-secrets.sh`, `deploy/k8s/bootstrap-secrets.test.sh`: tests first, then the code.
   - In the first Python block relax `set(project) != {'id'}` (the `if scope_agents:` loop, about lines 87-97) to: has `id`, and no key outside `id`, `jira_read`, `jira_write`, `confluence_notes`.
   - Add one Python block after the agent key check (about line 148), before `names=(`. It reads the scope and the files, applies the Design rules, prints nothing but a fixed error naming the key name, exits 2 on any failure (malformed `projects` included), and writes the sorted unique names to `$tmp/atlassian` and the exact bytes it validated to `$tmp/atlassian.d/<name>`.
   - Add `atlassian-<name>` to the `rfactory-keys` entry of `keys=` and `--from-file=atlassian-<name>=$tmp/atlassian.d/<name>` to its `write_secret`.
   - Tests: a reader alone, a reader plus writer in one entry (a writer needs its `jira_read`), confluence alone, and all three, agents on and off; the fake `kubectl` records the bytes each `atlassian-*` argument carries and changes the source file on the first `create`, and the recorded bytes are the validated ones; exact dry-run line and `--from-file` arguments; a shared writer published once; an unreferenced file not published; unbound scope unchanged. Refusals: path outside the form, traversal name, missing file, mode 644, symlink, FIFO, each bad format, read token reused as write or confluence token, read token equal to a whole write pair, writer email equal to a reader's in another case, writers of two groups sharing a token or email, one name in two groups, a token equal to a CFactory key or an agent key, `projects` of the wrong type. Each refusal makes no `create`/`replace` call. Add the synthetic values to the output-leak pattern in `run()`.
   - Check: `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed`. Red: the new tests against the unchanged script fail.
   Deps: none
   Traps: never print a credential; synthetic values only; validate before the first `write_secret`.
   Skills: none
2. `deploy/k8s/check-egress.sh:46-58`, `deploy/k8s/check-egress.test.sh:28-42`: append `connects tcp:api.atlassian.com:443` as the last target; in the test append `tcp:api.atlassian.com:443` to `targets` and make `fixture()` give it `connects`; add a case where only that line is `refused` and the script exits 1. → verify by `bash deploy/k8s/check-egress.test.sh`
   Deps: none
   Traps: append last; the test edits fixture lines by number.
   Skills: none
3. `docs/operator-guide.md` (Cluster deployment, about line 17) and `README.md` (Deployment, about line 247): the `atlassian-keys/` directory, the path form, mode 600, one file per account and role, dormant bindings still need their file, and that the `factory-gitops` `stage-keys` step must copy `atlassian-*` before the first binding. → verify by `grep -n 'atlassian-keys' README.md docs/operator-guide.md`
   Deps: 1
   Traps: none
   Skills: none

## Post-merge

1. Lead, before any binding: in `factory-gitops` `apps/rfactory/manifests/manifests.yaml`, add to `stage-keys` a loop like the `agent-*` one for `/keys-src/atlassian-*` (copy, `chmod 600`). It does nothing without such keys. The `rfactory-keys` volume must also drop its `items:` list (see Deviations).
2. Lead: after that sync, run `bash deploy/k8s/check-egress.sh`.
3. Owner: any real binding, its credentials and switches, and the live checks still open for #59. #59 stays open until each is recorded, or the owner moves it to a follow-up issue:
   - Jira call lookup (`plan/2026-11-28-59-jira-call-lookups.md` step 4): restricted read account, Jira admin's agreement, an allowed answer and the cross-project refusal through the Claude lookup path, and an out-of-binding refusal before any query.
   - Jira writes, O5 (`plan/2026-12-12-59-jira-followups.md` Post-merge 1-3). The deployment already has `RFACTORY_WRITES=on` and `RFACTORY_NOTES=on`, so the first `jira_write` binding is itself the activation.
   - Jira project the account may not browse (`plan/2026-11-27-59-jira-confluence.md` step 9.6). First show that the hidden project returns items to an account that can browse it, or an empty result proves nothing.
   - Confluence authority recordings and scope issuance check (`plan/2026-12-12-59-confluence-notes.md` step 1), then a code change that passes the recorded permission tuple to the writer.
   - First live Confluence page, O4 (same plan, Post-merge 1-3).

## Tests

`bash deploy/k8s/bootstrap-secrets.test.sh` and `bash deploy/k8s/check-egress.test.sh`, both pass.

## Rollback

Revert the commit. Remove Atlassian bindings from `scope.cluster.json` before re-running the old bootstrap.

## Deviations

- Steps 1-3 were implemented by the manager (Claude), not codex: the codex run (`865ec9bc-716a-4387-ba16-72d78828a505`) failed with `quota_exhausted`, as the implementer reported.
- A U+FEFF (byte-order mark) anywhere in an Atlassian credential file is refused, and one leading a CFactory or agent key file is ignored in the reuse comparison: the app's `trim()` drops it and Python's `strip()` does not, so reuse passed the bootstrap check. Refusal cases added. Made after the agy diff review, which did not see it.
- The test's output-leak pattern matches any `synthetic` value, ignoring case, so it also covers the refusal-case values.

- README.md no longer names the GitOps repository in the Atlassian line: `core/test/readme.test.js` forbids that name in the public README, and the full core suite (not among this plan's named checks) caught it when main was merged in. The operator guide keeps the name.

- Post-merge step 1 (not yet applied): adding the loop alone would deliver nothing. The `rfactory-keys` volume in `factory-gitops` lists `items:` with only the two CFactory keys, so neither `atlassian-*` nor `agent-*` files reach `/keys-src`. The same change removes that `items:` list, so the volume projects every key of the Secret into the init container.

## Evidence

- 1: `bash deploy/k8s/bootstrap-secrets.test.sh` → `bootstrap-secrets tests passed` (also with `PYTHONOPTIMIZE=2`)
- 1 red: `bash deploy/k8s/bootstrap-secrets.test.sh` with HEAD's `bootstrap-secrets.sh` → failed, rc 2; the BOM cases against the script before their fix → `expected refusal`, rc 1
- 2: `bash deploy/k8s/check-egress.test.sh` → `check-egress tests passed`
- 3: `grep -n 'atlassian-keys' README.md docs/operator-guide.md` → hits at `README.md:253`, `docs/operator-guide.md:19` and `:21`
- O1: `bash deploy/k8s/bootstrap-secrets.test.sh` → passed
- O2: `bash deploy/k8s/bootstrap-secrets.test.sh` → passed
- O3: `bash deploy/k8s/bootstrap-secrets.test.sh` → passed
- O4: `bash deploy/k8s/check-egress.test.sh` → passed

## Review triage

- codex r1: 4 findings
- codex r1 F1 High: validated bytes and published bytes could differ => fixed (plan Design and step 1: publish a staged copy, with a test)
- codex r1 F2 High: reuse cases the app rejects were missing => fixed (plan Design and step 1: compare pair and token, emails without case, more refusal cases)
- codex r1 F3 Medium: a writer-only success fixture is not a valid scope => fixed (plan step 1: reader plus writer)
- codex r1 F4 Medium: O4 had no failing case => fixed (plan step 2: refused-only case)
- agy-diff r1: 0 findings
- claude-latefix r1: 1 findings
- claude-latefix r1 F1 BOM strip only at the file start differs from JS trim for contrived mid-whitespace BOMs => rejected: the leading-BOM case is the realistic one; the reuse check is a second defence and refusing more is fail-safe
- claude-plan r1: 5 findings (on the #59 close-out plan and its live-check scripts)
- claude-plan r1 F1 High: the live Jira call lookup was missing and the other open checks had no entry => fixed (Post-merge step 3 lists all of them)
- claude-plan r1 F2 Medium: the Confluence probe was weaker than confluence-notes step 1 => fixed (the lead's script refuses a continuation, checks the parent's base origin and saves sanitized allow/deny recordings; the scope issuance check stays a manual part of step 1)
- claude-plan r1 F3 Medium: an empty hidden project passed the browse check => fixed (control added to Post-merge step 3)
- claude-plan r1 F4 Low: "every Atlassian write switch off" was wrong for Jira => fixed (Post-merge step 3)
- claude-plan r1 F5 Low: a failed cluster check did not fail the script => fixed (each check exits 1; tried with a stubbed kubectl)
