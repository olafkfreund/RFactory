---
status: approved
issue: 219
author: olafkfreund
---

# Intent: Give production RFactory a GitHub token

## Problem

Code review by voice (#219) and closing a card with its pull request as evidence (#58) are deployed but cannot run in
production: both read GitHub with `source.github_read.token_file`, and nothing puts that file in the pod.

## Proposed outcome

- **O1.** `bootstrap-secrets.sh` publishes the GitHub token when the scope names it, and refuses a missing, badly protected or malformed one before it writes anything.
- **O2.** Without `github_read` in the scope, what the script publishes is unchanged.
- **O3.** In production, a voice code review of a card with a linked pull request gives findings from the real diff.

## Affected users and systems

`deploy/k8s/bootstrap-secrets.sh`, `apps/rfactory` in factory-gitops, the production RFactory pod.

## Constraints

- The token is never printed, committed, passed to an agent or copied into the repository.
- Owner decision, 2026-12-27: use the existing agenix token (`/run/agenix/api-github-token`) in production. The owner was
  told first that it is a classic token with full account access, not a read-only one.

## Open questions

None.
