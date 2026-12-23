---
status: approved
issue: 59
author: olafkfreund
---

# Intent: Atlassian bindings can be bootstrapped into the cluster

## Problem

The Jira and Confluence features of #59 work on a local server, but the cluster tooling cannot carry them:

- `deploy/k8s/bootstrap-secrets.sh` never puts a Jira or Confluence token file into the `rfactory-keys` Secret, so a binding in `scope.cluster.json` points at a file the pod does not have and the web app refuses to start.
- With `RFACTORY_AGENTS=on` the script refuses any project that carries `jira_read`, `jira_write` or `confluence_notes`.
- `deploy/k8s/check-egress.sh` does not check that the pod reaches `api.atlassian.com:443`.

The open owner decision on both (`plan/2026-12-23-59-notes-prune-e2e.md`, Deferred) is taken as "yes" under the owner's 2026-12-23 wave pre-approval.

## Proposed outcome

- **O1.** A scope with `jira_read`, `jira_write` or `confluence_notes` bootstraps with agents on or off, and each token file they name is published in `rfactory-keys`.
- **O2.** A missing, badly permissioned, badly formed or reused Atlassian credential is refused before any Secret is written, and no value is printed.
- **O3.** A scope without those bindings produces the same Secrets and key names as today.
- **O4.** The egress check probes `api.atlassian.com:443` and fails when the pod cannot reach it.

## Affected users and systems

The operator who runs the bootstrap; the `rfactory` pod in k3d. `factory-gitops` (the `stage-keys` init container) needs a follow-up before a first binding.

## Constraints

- No real credential, live call or cluster change by a coder. Tests use synthetic values.
- No binding is enabled and no switch is turned on.
- No change to `core/` or `web/`.

## Open questions

1. Must a dormant binding (writes off, Confluence switch off) have its token file at bootstrap? Recommended: yes. One rule, fail closed. To remove a token, remove the binding.
2. Should `github_read` and `providers` entries also be publishable (they have the same gap)? Recommended: no, they belong to #52 and #51.
