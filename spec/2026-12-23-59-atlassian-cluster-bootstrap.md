---
status: approved
issue: 59
intent: intent/2026-12-23-59-atlassian-cluster-bootstrap.md
---

# Spec: Atlassian bindings can be bootstrapped into the cluster

## Design

All in `deploy/k8s/`, following the existing `agent-keys` pattern.

1. **Naming.** A binding's `token_file` must be exactly `/run/rfactory/keys/atlassian-<name>`, `<name>` matching `[a-z0-9-]{1,32}`. Its source is `$cfg/atlassian-keys/<name>`, a regular file with mode 600. It is published once as `atlassian-<name>` in `rfactory-keys`, from a copy of the validated bytes, so a rotation between check and publish cannot slip in. Files no binding names are not published.
2. **Scope check.** `bootstrap-secrets.sh` reads `projects.allow` whether agents are on or off. With agents on, a project may carry `id`, `jira_read`, `jira_write`, `confluence_notes` (today: `id` only).
3. **Formats,** as `core/src/scope.js` reads them: `jira_read` is a token `\S{8,}` after trimming; `jira_write` is one `email:token` line (regex of `scope.js:159`, one trailing newline allowed); `confluence_notes` is a token `[!-~]{8,}` with no colon (one trailing newline allowed).
4. **Reuse.** One name may be shared only inside one group: all readers, or writers of the same `(cloud_id, project)`. The same value (token, or a writer's whole `email:token` pair) under two names is refused unless both are in the same group. Emails compare without case. A writer's email must differ from every reader's email and from writers of another group. No Atlassian secret may equal a CFactory key or an agent key.
5. **The app stays the authority** on the rest of the binding schema (cloud IDs, numeric IDs, single Confluence binding).
6. **Egress.** `check-egress.sh` gains `connects tcp:api.atlassian.com:443`, unconditionally. The NetworkPolicy in `factory-gitops` already allows public TCP 443.

## Alternatives rejected

- Mirroring the whole binding schema in bash (suggested by agy): a second copy of `scope.js` that would drift. A schema typo fails at app start, as other scope typos do today.
- Running `loadScope` from the bootstrap: the scope's pod paths do not exist on the operator's host.
- Publishing every file in `atlassian-keys/`: puts credentials in the cluster that nothing uses.
- Probing Atlassian only when a binding exists: the check does not read the scope.

## Risks

- **Order.** A binding bootstrapped before the `factory-gitops` `stage-keys` loop copies `atlassian-*` stops the web app at start. Mitigation: post-merge order and the operator guide.
- **Drift** from `scope.js` credential rules. A stricter bootstrap refuses safely; a looser one leaves the app's own check.
- The new egress target fails the check during an Atlassian outage, as the other public targets do for theirs.

## Verification

- O1: `bash deploy/k8s/bootstrap-secrets.test.sh`, dry-run key names and `--from-file` arguments, agents on and off.
- O2: the same test, refusal cases with no `create`/`replace` call and no value in output.
- O3: the same test, the unbound cases unchanged.
- O4: `bash deploy/k8s/check-egress.test.sh`.
