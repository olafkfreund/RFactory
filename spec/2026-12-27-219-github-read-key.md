---
status: approved
issue: 219
intent: intent/2026-12-27-219-github-read-key.md
---

# Spec: Publish the GitHub read token

## Design

- **Source file:** `github-read` next to `scope.cluster.json`. It may be a symbolic link, so the owner's file can point at
  the agenix secret: no second copy on disk, and a later fine-grained token only means changing the link.
- **Binding:** when `source.github_read` is in the scope, its `token_file` must be exactly `/run/rfactory/keys/github-read`.
  Per-project `projects.allow[].github_read` is refused: nothing publishes those files, so the web app would not start.
- **Checks before any write:** a regular file (after the link) with mode 600 whose trimmed text matches the web app's own
  rule, `\S{8,}`. The checked bytes are staged in the script's private temporary directory and are the ones published.
  Errors are fixed messages that never quote the file.
- **Not reused:** the token must differ from every CFactory, agent and Atlassian credential the script publishes. The web
  app does not compare a Jira read token with it, so a reused token could otherwise be sent to Jira.
- **Startup rules:** `owner` and `repo` are plain names, and `lookups_enabled` is on. `close_pr_evidence_enabled` is a boolean; `true` needs notes, writes,
  lookups, a `cfactory` source and `github_read`. The web app refuses to start otherwise. It also compares the
  repository's name with CFactory's, which only a running check can prove.
- **Publishing:** one more key, `github-read`, in the `rfactory-keys` Secret. In factory-gitops the `stage-keys` init
  container copies it to `/run/rfactory/keys/github-read` with mode 600 when it is there.

## What limits the broad token

- RFactory sends it only to `api.github.com`, for GET requests inside the one bound repository and one fixed GraphQL query.
- `core/src/scope.js` adds it to the redactor. Claude's built-in tools are off, so it cannot open
  local files; its `read_file` lookup reads only the bound GitHub repository. Its environment does not hold the token.
- What remains: anyone who can read the Secret or run code in the pod gets the whole GitHub account. The owner accepted
  this; a fine-grained read-only token is the follow-up.

## Alternatives rejected

- **A path to agenix in the script:** ties a general script to one machine.
- **Its own Secret:** the notes publication key has one because CFactory shares it. Nothing shares this one.

## Risks

A web app that refuses to start: the scope names the file before the pod copies it. The gitops change goes first.

## Verification

- O1, O2: `deploy/k8s/bootstrap-secrets.test.sh`.
- O3: a live call on the test project.
