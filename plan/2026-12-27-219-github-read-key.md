---
status: approved
issue: 219
spec: spec/2026-12-27-219-github-read-key.md
tiers:
  1: "heavy — publishes a production secret"
  2: "light — documentation"
reviewers:
  - codex (plan) # a secret with full account access
  - agy (diff)   # did not write it
files:
  - intent/2026-12-27-219-github-read-key.md
  - spec/2026-12-27-219-github-read-key.md
  - plan/2026-12-27-219-github-read-key.md
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - docs/operator-guide.md
dependencies: []
---

# Plan: Publish the GitHub read token

`source.github_read.token_file` must be `/run/rfactory/keys/github-read`. The script reads `github-read` next to
`scope.cluster.json` (a symbolic link is allowed), checks it, stages the bytes and publishes them as `github-read` in
`rfactory-keys`. Owner decision: the file links to the agenix token. All steps are done by the manager.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 the token is published, or refused before any write | `bootstrap-secrets.test.sh` | pre-merge |
| O2 nothing changes without `github_read` | `bootstrap-secrets.test.sh`, existing cases | pre-merge |
| O3 a voice code review gives findings from the real diff | a live call on the test project | post-merge |

## Steps

1. `deploy/k8s/bootstrap-secrets.sh`: after the Atlassian block, check and stage the token; add the key to the dry-run line
   and to `write_secret rfactory-keys`. Tests: published bytes through a link that is changed after the check, token
   absent from output and arguments, mode 644, missing, empty, inner space, wrong `token_file`, a per-project binding, a value
   reused from each other kind of key, bad `owner`, each missing condition of `close_pr_evidence_enabled` → verify by `bash deploy/k8s/bootstrap-secrets.test.sh`
   Deps: none
   Traps: no message may quote the file; never `assert` in the Python blocks
   Skills: none
2. `docs/operator-guide.md`: how to provide the token, and that a fine-grained read-only one is recommended → verify by reading
   Deps: 1
   Traps: none
   Skills: none

## Post-merge

1. factory-gitops PR: `stage-keys` copies `github-read` when present. Merge when no call runs, wait until healthy.
2. Check that CFactory calls repository 2 `olafkfreund/aifactory-demo`. Link `~/.config/rfactory/github-read` to `/run/agenix/api-github-token`. Add `source.github_read` (aifactory-demo) and
   `close_pr_evidence_enabled` to the scope, keeping a copy of the old scope. Run the script, check the pod starts.
3. The live call for O3.

## Tests

`bash deploy/k8s/bootstrap-secrets.test.sh` prints `bootstrap-secrets tests passed`.

## Rollback

Restore the old scope and run the script: the key leaves the Secret and the pod. If the token may have leaked, revoke it.

## Deviations

None yet.

## Evidence

- 1: `bash deploy/k8s/bootstrap-secrets.test.sh` → bootstrap-secrets tests passed
- 1 red: `the GitHub cases with one safeguard removed at a time (writes, source kind, colon, reuse, mode, staged bytes)` → each of the six runs failed
- 2: docs/operator-guide.md
- O1: `bash deploy/k8s/bootstrap-secrets.test.sh` → bootstrap-secrets tests passed
- O2: `bash deploy/k8s/bootstrap-secrets.test.sh` → the existing cases pass unchanged; an unnamed token is not published
- O3: `live call 219-review on production, 2026-12-27 22:38 UTC` → the spoken review named the 3 bugs planted in olafkfreund/aifactory-demo#630 with file and line, and nothing false; it posted nothing

## Review triage

- codex-plan r1: 4 findings
- codex-plan r1 F1 [blocker] a reused token could reach Jira => fixed (spec/2026-12-27-219-github-read-key.md)
- codex-plan r1 F2 [blocker] a scope could pass the script and stop the web app => fixed (spec/2026-12-27-219-github-read-key.md)
- codex-plan r1 F3 the read_file lookup exists => fixed (spec/2026-12-27-219-github-read-key.md)
- codex-plan r1 F4 tests did not prove the checked bytes are published => fixed (plan/2026-12-27-219-github-read-key.md)
- agy-diff r1: 3 findings
- agy-diff r1 F1 two conditions had no test => fixed (889182a)
- agy-diff r1 F2 a token with a colon was accepted by the script and refused by the web app => fixed (889182a)
- agy-diff r1 F3 evidence was empty => fixed (plan/2026-12-27-219-github-read-key.md)
