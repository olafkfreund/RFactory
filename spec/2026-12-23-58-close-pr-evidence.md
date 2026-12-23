---
status: approved
issue: 58
intent: intent/2026-12-23-58-close-pr-evidence.md
---

# Spec: Linked pull request state as close evidence

## Design

- **Switch:** scope flag `close_pr_evidence_enabled`, default off. `true` requires `notes_enabled`, `writes_enabled`, `lookups_enabled`, a `cfactory` source and `source.github_read` (which `core/src/scope.js` already loads as the lookup token). No environment pair: the flag only adds a read and tightens a verdict.
- **Read:** `linkedPulls(ctx, number)` in `core/src/sources/github-read.js`: one fixed GraphQL query to the constant URL `https://api.github.com/graphql`, `closedByPullRequestsReferences(first: 50, includeClosedPrs: true)`, owner, repo and number as variables, `redirect: 'error'`, the bounded body reader. It throws on an HTTP error, a GraphQL `errors` field, a missing issue, a `hasNextPage` that is not exactly `false`, a node without `repository.nameWithOwner`, or an unknown state. PRs of other repositories are dropped. The result is sorted by number.
- **Which cards:** only a card whose `issue_ref` names the configured `github_read` repository (case-insensitive). Otherwise no request, and the evidence is as today.
- **Evidence:** `closeEvidence(card, linked)`. `pull_request` stays one string: `owner/repo#4: #12 open, #14 merged`, `owner/repo#4: no linked pull request in this repository`, `owner/repo#4: not checked` (the read failed), or `not checked` (not applicable). The string binds the issue into the evidence hash, also when the read failed.
- **Note:** an accepted close proposal stores the same evidence on the note, so the PR line shows there too. "Propose close anyway" still appears only after a contradiction.
- **Verdict:** `contradicted` if a stage is failed or active, or a PR is open. Else `no contradiction found` if every recorded stage is done (at least one), or there is no stage and a PR is merged. Else `not checked`. A failed read turns `no contradiction found` into `not checked`. A closed, unmerged PR is shown and decides nothing.
- **Approval:** the existing recompute-and-compare in `web/actions.js` reads the PRs again. Any difference expires the proposal, including a read that worked before and fails now.

## Alternatives rejected

- **REST issue timeline:** cross-reference events fire on any mention.
- **Listing pulls and matching closing keywords** (`core/src/items.js`, agy's minimal option): bounded pages miss old PRs and manual links.
- **A card-to-PR field in CFactory:** cross-repository work; `card.pr_ref` is not sent by CFactory today.
- **Expire on any failed read at approval** (Codex): when the proposal already said "not checked", the approver accepted that, and a GitHub outage would block every close.
- **Whole-conversation notes, card comments, due dates on cards:** gated on the #57 human test, "if wanted", and an open owner decision.

## Risks

- A fine-grained token may refuse the GraphQL field: the evidence then says "not checked" (no loss against today). Checked after the merge.
- GitHub can change between the final read and the write. The evidence is a snapshot.
- One more external read in the approval path: capped at 5 seconds, and the call's lifetime is checked again after it.
- Cross-repository PRs are not counted; the text says "in this repository".

## Verification

- O1: core GraphQL and evidence tests; action-manager and page tests.
- O2: action test: open PR answers 409 `contradicted`; confirm with the hash enqueues.
- O3: action tests: changed or newly failing read at approval expires with no write; failed read at proposal is never "no contradiction found".
- O4: scope tests; flag-off evidence equals today's; no read.
- O5: the lead's probe and live check.
