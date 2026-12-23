---
status: approved
issue: 58
spec: spec/2026-12-23-58-close-pr-evidence.md
coders:
  1: codex   # independent (no deps, own test); one provider implements so agy can review the diff
  2: codex   # independent (no deps, own test); same reason
  3: codex   # independent (no deps, own test); same reason
  4: codex   # heavy approval-gate change; same reviewer-independence reason
  5: codex   # small page change; same reason
tiers:
  1: "standard — new bounded read over a token, with a new test"
  2: "standard — local verdict logic with a regression test"
  3: "standard — one scope flag and its prerequisites, with tests"
  4: "heavy — changes what gates an approved card write, and adds an await to submit and approve"
  5: "light — two files, a few lines, existing page tests"
reviewers:
  - codex (plan) # heavy task: the write gate and the token use get a second reader before code
  - agy (diff)   # did not implement, so it does not share the coder's blind spots
files:
  - intent/2026-12-23-58-close-pr-evidence.md
  - spec/2026-12-23-58-close-pr-evidence.md
  - plan/2026-12-23-58-close-pr-evidence.md
  - core/src/sources/github-read.js
  - core/src/notes.js
  - core/src/scope.js
  - core/test/lookups.test.js
  - core/test/notes.test.js
  - core/test/scope.test.js
  - web/actions.js
  - web/notes.js
  - web/test/notes.test.js
  - web/server.js
  - web/public/app.js
  - web/test/actions.test.js
  - web/test/app.test.js
  - web/test/server.test.js
  - graphify-out/**
dependencies: []
---

# Plan: Linked pull request state as close evidence

A standup note's close proposal shows the pull requests GitHub links to the card's issue. An open one contradicts "done". Off behind `close_pr_evidence_enabled`. Default repository only, the existing read-only token, no new action and no CFactory change.

## Design

The approved decisions, copied from the spec:

- **Switch:** scope flag `close_pr_evidence_enabled`, default off, no environment pair. `true` requires `notes_enabled`, `writes_enabled`, `lookups_enabled`, a `cfactory` source and `source.github_read`.
- **Which cards:** only when the card's `issue_ref` names the `github_read` repository (case-insensitive). Otherwise no request and today's evidence.
- **Evidence string:** `pull_request` is `owner/repo#4: #12 open, #14 merged`, `owner/repo#4: no linked pull request in this repository`, `owner/repo#4: not checked` (the read failed), or `not checked` (not applicable).
- **Note:** an accepted close proposal stores its evidence on the note when it carries a PR line. "Propose close anyway" appears only after a contradiction.
- **Verdict:** `contradicted` if a stage is failed or active, or a PR is open (draft included). Else `no contradiction found` if every recorded stage is done (at least one), or there is no stage and a PR is merged. Else `not checked`. A failed read turns `no contradiction found` into `not checked`. A closed unmerged PR decides nothing.
- **Failed read:** at proposal the proposal is made and says "not checked". At approval the evidence is recomputed and any difference expires it.

Suggestions (2026-12-23, both read-only):

- **Codex** recommended this slice, GraphQL, same-repository PRs sorted by number, the issue bound into the evidence, partial errors and pagination as failures, a lifetime recheck after the read. All taken, except: expiring on every failed read at approval (see the spec's alternatives).
- **agy** recommended this slice; offered REST pulls with closing keywords or GraphQL; no `commit()` call in the read, a short timeout, stable ordering, a repository match before any call, and both hard-coded page strings. Taken: GraphQL and all of the rest.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 The close proposal lists linked PRs on the note and the pending action | Steps 1, 2, 4 and 5 tests | pre-merge |
| O2 An open linked PR needs "Propose close anyway" | Step 4 action test | pre-merge |
| O3 A change before approval expires with no write; a failed read is "not checked" | Step 4 red and action tests | pre-merge |
| O4 Off by default: today's evidence and no GitHub request | Steps 2, 3 and 4 tests | pre-merge |
| O5 The deployed token reads the links and one live proposal shows them | Lead's probe and live check | post-merge |

## Steps

Install first: `npm ci` in `core/` and `web/` (never commit them). Line numbers are `origin/main` at `6194b21`.

1. `core/src/sources/github-read.js:47-114`: add `linkedPulls(ctx, number)` to `createGithubRead`. POST the constant `https://api.github.com/graphql` with `query($owner:String!,$repo:String!,$number:Int!){repository(owner:$owner,name:$repo){issue(number:$number){closedByPullRequestsReferences(first:50,includeClosedPrs:true){pageInfo{hasNextPage} nodes{number state repository{nameWithOwner}}}}}}`; variables from `ctx.project.github` and `number`; same headers as `request()`, `redirect: 'error'`, `signal: ctx.signal`, `boundedJson`. Do not call `commit(ctx)`. Throw on `!validNumber(number)`, HTTP error, `errors`, a missing issue, `hasNextPage !== false`, a non-array `nodes`, a node without a string `repository.nameWithOwner`, an invalid PR number, or a state outside `OPEN|MERGED|CLOSED`. Keep same-repository nodes only (case-insensitive), return `[{ number, state }]` with lower-case state, sorted by number. Tests in `core/test/lookups.test.js` with a fake `fetch`: URL and variables, sorting, foreign PR with the same number dropped, each throw. → verify by `cd core && node --test test/lookups.test.js`
   Deps: none
   Traps: run `graphify query` before reading source; the token is never logged
   Skills: none
2. `core/src/notes.js:65-78`: `closeEvidence(card, linked)`. `linked` is `undefined`/`null` (not applicable: output identical to today) or `{ ref, pulls }`, where `pulls: null` means the read failed (`pull_request` is `<ref>: not checked`). Apply the verdict and string rules in Design. Tests in `core/test/notes.test.js`: the verdict table (done stages with merged, open, closed, none; no stage with merged; failed stage with merged; unknown stage status with merged stays `not checked`; `pulls: null`), and the one-argument output unchanged. → verify by `cd core && node --test test/notes.test.js`
   Deps: none
   Traps: keep the key order and keys of the returned object (the evidence is hashed)
   Skills: none
3. `core/src/scope.js:250-253`: validate `close_pr_evidence_enabled`: a boolean; `true` requires `notes_enabled === true`, `writes_enabled === true`, `lookups_enabled === true`, `source.kind === 'cfactory'` and an own `source.github_read`; error `close-pr-evidence-enabled`. Tests beside the `agreed_card_details_enabled` cases in `core/test/scope.test.js:1310-1330`, one per missing prerequisite. → verify by `cd core && node --test test/scope.test.js`
   Deps: none
   Traps: none
   Skills: none
4. Wire the read into the action manager.
   - `web/actions.js:95`: new option `closePulls = null`, shape `{ owner, repo, linkedPulls(number, signal) }`. A helper returns `null` without it or when `parseIssueRef(card?.issue_ref)?.project` is not `owner/repo` (case-insensitive); else `{ ref: card.issue_ref, pulls }` from `linkedPulls(Number(issue.number), AbortSignal.timeout(5000))` (`parseIssueRef` returns the number as a string), with `pulls: null` on any throw.
   - `web/actions.js:344-348` (`submit`): when `evidence`, await the helper, then `if (generation !== callGeneration) return reply(409, 'The call has ended.')`, then `closeEvidence(before, linked)`. Check that the pending limit is still enforced after this await (in `enqueue`); if not, recheck it. The 409 text is `The stage or pull request results contradict this.` when `proof.pull_request !== 'not checked'`, else unchanged.
   - `web/actions.js:591-609` (`approve`): when `entry.payload.evidence`, await the helper with `found.card`, compare `closeEvidence(found.card, linked)`, and set `expired` if `!live(entry)` after the await.
   - `web/notes.js:261-266`: on a 202 for `what === 'close'` whose `result.action.evidence.pull_request` is not `not checked`, set `close_evidence: { ...result.action.evidence, read_at: iso() }` (no `evidence_hash`) on the current note, looked up again by id as at `:271`. Test in `web/test/notes.test.js`: a merged PR shows on the note and the pending action.
   - `web/server.js:720` and `:744`: `composeWrites` takes `githubToken` and a `fetch` already present; when `scope.close_pr_evidence_enabled === true` build `closePulls` from `createGithubRead({ token: githubToken, fetch })` and `scope.source.github_read` (ctx `{ project: { github: { owner, repo } }, signal }`), and fail startup without a token. `web/server.js:965`: pass `githubToken: extras.githubToken`.
   - Tests in `web/test/actions.test.js` (near `:990`): flag off or other repository gives zero reads and today's evidence; open PR gives 409 `contradicted`, confirm enqueues; merged PR enqueues; failed read at proposal is `not checked`; at approval a reordered same set writes once, while an added, removed or changed PR, a changed `issue_ref` (also with both reads failing), or a new read failure expires with zero writes, while two failed reads for the same issue write once; a composed `owner/repo#4` reaches the read as the number 4; the call ending during the read refuses. One `web/test/server.test.js` case for the `composeWrites` wiring.
   - Red test: the approval-time PR change (PR open at approval, merged at proposal) fails on `origin/main` sources (scratch copy) because the write is sent.
   → verify by `cd web && node --test test/actions.test.js test/server.test.js test/notes.test.js`
   Deps: 1, 2, 3
   Traps: other wave teams edit `web/server.js`: touch only the named lines; no new action or payload field
   Skills: none
5. `web/public/app.js:491`: show `Pull request: ${a.evidence.pull_request}.`. `web/public/app.js:650-654`: when `ev.pull_request` is set and not `not checked`, add the same line; show the contradiction text only when `ev.verdict === 'contradicted'`, worded `the stage or pull request results contradict this` when there is a PR line. `web/public/app.js:718`: "Propose close anyway" only when `ev?.evidence_hash`. Text nodes only (`el`). Test in `web/test/app.test.js`. → verify by `cd web && node --test test/app.test.js`
   Deps: 2
   Traps: none
   Skills: none

After the last step: `graphify update .`.

## Post-merge

1. Lead: release the web image (gitops bump).
2. Lead: probe the GraphQL query with the deployed read token against the test project.
3. Lead: set `close_pr_evidence_enabled: true` in the production scope, run bootstrap-secrets, confirm a clean rollout.
4. Lead: in a test call, propose a close for a card with a linked PR and read the PR line on the page; do not approve.

## Tests

`cd core && node --test test/lookups.test.js test/notes.test.js test/scope.test.js` and `cd web && node --test test/actions.test.js test/server.test.js test/notes.test.js test/app.test.js`: all pass.

## Rollback

Set the switch false and rerun bootstrap-secrets; or revert the merge. No stored data changes.

## Deviations

- Steps 1-5 were written by the Claude manager, not Codex: the implementing agent reported Codex `quota_exhausted`. The agy diff review stays independent.
- Step 4: after the pull request read, `approve` reads the card again and judges the fresh card; a changed `issue_ref` expires. Found in verification: a card change during the read was written.
- Step 2: `closeEvidence` sorts the pull requests by number, so a reordered set is unchanged whatever the reader returns.
- Step 4: the startup error without a token is named `close-pr-evidence-token`.

## Evidence

- 1: `cd core && node --test test/lookups.test.js` → 21 pass, 0 fail
- 2: `cd core && node --test test/notes.test.js` → 10 pass, 0 fail
- 3: `cd core && node --test test/scope.test.js` → 63 pass, 0 fail
- 4: `cd web && node --test test/actions.test.js test/server.test.js test/notes.test.js` → 344 pass, 0 fail
- 4 red: `node --test --test-name-pattern='linked pull request change before' test/actions.test.js` (scratch copy, step sources at HEAD, loop reduced to the open-at-approval, merged-at-proposal row) → fail: 1 write, 0 expected
- 4 red: `node --test test/actions.test.js` (without the card re-read) → 166 pass, 1 fail: "a card change during the approval pull request read expires with no write"
- 5: `cd web && node --test test/app.test.js` → 72 pass, 0 fail
- O1: steps 1, 2, 4 and 5 tests above pass (PR line on the note and the pending action)
- O2: "an open linked pull request needs confirmation; ..." passes
- O3: "a linked pull request change before approval expires with no write", the card-change test and the step 4 red runs
- O4: "close evidence without the reader or for another repository reads nothing and is unchanged", step 2 and 3 tests pass

## Review triage

- codex r1: 4 findings
- codex r1 F1 [blocker] PR evidence reached the note only on a contradiction => fixed (step 4 stores it on 202; step 5 gates the button on the hash)
- codex r1 F2 [blocker] `parseIssueRef` gives a string number, which `validNumber` refuses => fixed (step 4 converts; test added)
- codex r1 F3 two failed reads for different issues compared equal => fixed (step 2 binds the issue into the not-checked string; test added)
- codex r1 F4 missing page or repository metadata was accepted => fixed (step 1 requires both)
- agy-diff r1: 2 findings
- agy-diff r1 F1 the reordered-set test did not reorder => fixed (core/src/notes.js, web/test/actions.test.js)
- agy-diff r1 F2 GraphQL POST has no `Content-Type: application/json` => rejected: the plan sets the same headers as `request()`, and GitHub's GraphQL examples post JSON with curl's default form content type; the post-merge probe covers it
- claude-latefix r1: 1 findings
- claude-latefix r1 F1 GraphQL POST has no Content-Type => fixed (caa0ece)
