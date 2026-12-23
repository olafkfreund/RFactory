---
status: approved
issue: 28
spec: spec/2026-12-23-28-review-attempts.md
coders:
  1: codex # Heavy and long: the repository boundary on a new upstream read; the owner asked for Codex and agy teams.
  2: codex # Heavy: redaction and member-only route; same session as step 1, so its context is warm.
  3: codex # Needs step 2 and the same session; agy stays out of the code so it can review the diff.
tiers:
  1: "heavy — security: a new read that must stay inside one repository"
  2: "heavy — security: secrets in upstream test names and findings must be redacted before the page"
  3: "standard — local page rendering with regression tests"
reviewers:
  - codex (plan) # Checks the CFactory contract, the repository binding and the redaction order before code exists.
  - agy (diff) # Advised on the slice, implements nothing, reviews the diff against this plan.
files:
  - core/src/scope.js
  - core/src/sources/cfactory.js
  - core/src/review.js
  - core/test/scope.test.js
  - core/test/cfactory.test.js
  - core/test/review.test.js
  - web/reads.js
  - web/server.js
  - web/public/app.js
  - web/test/server.test.js
  - web/test/agent-tools.test.js
  - web/test/app.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - plan/2026-12-23-28-review-attempts.md
dependencies: []
---

# Plan: Show what each plan, build and test attempt produced

A member who opens a card on the page sees each stage attempt (branch, PR, test counts and failing names, plan findings, approval pending), read from CFactory's repository-scoped `cfactory_get_workitem` (CFactory #583). Read-only, off until the scope file sets `review_attempts_enabled: true`, page only.

## Design

**Upstream contract** (CFactory `main`, `apps/backend/cfactory/mcp.py` `_scoped_read`, `card_scope.py` `AttemptDetail`). Arguments `{repository_id: int, card_key: str}`. Success is the work item plus `repository_id` and `card_key` (echoed), `filtered: bool`, and `attempts: {plan: [], code: [], test: []}`. Each attempt: `task_id`, `status`, `observed_at`, `branch`, `pr_ref`, `tests_passed`, `tests_failed`, `failing_tests: [str]`, `plan_findings: [{lens, title, detail, severity, source, blocking, ...}]`, `approval_pending`. Every miss is `{error}`. `filtered: false` is the normal answer for a card that owns its key alone: do not require `true`.

**Decisions.**

- Switch `review_attempts_enabled`, boolean, default off, `cfactory` source only.
- The page opts in with `?attempts=1`. Agent tools, CLI, notes and the bot never do.
- Result shape from the source: `work: {state: 'ok'|'unsupported'|'unavailable', attempts?}`, present only when asked. A failure never fails the review.
- Redact the whole attempts value with `redactor.toModel` first, then cut: 10 attempts per stage, newest first by `observed_at` with undated ones first (CFactory sends first-seen order, so sort before cutting), 50 failing tests, 50 findings, 500 characters per string, with omitted counts. Findings keep only `lens`, `severity`, `title`, `detail`.
- Access is unchanged: `/api/review/<card>` already requires membership.

**Advice taken** (2026-12-23). Codex and agy both recommended this slice. Taken: page-only opt-in (Codex `?attempts=1`), exact card-key match (Codex), exact repository and card echo, redaction and size limits (agy), no cached schema check (agy), caveat beside the attempts (both). Refused: requiring `filtered === true` (both), which would drop every exclusive card.

**Rejected.** Reading by `correlation_key` (crosses repositories); showing slices or timeline (untyped, unbounded); standup anomalies first (a later slice).

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A member sees each attempt's detail on the page | core, server and page tests of steps 1-3 | pre-merge |
| O2 Only the verified repository; otherwise today's review and a note | core/test/cfactory.test.js | pre-merge |
| O3 Off, or not asked, means no new call and no change | cfactory, server and agent-tools tests | pre-merge |
| O4 Attempt text is redacted and bounded | core/test/review.test.js and web/test/server.test.js | pre-merge |
| O5 Real attempts show after deployment | owner opens a card on the deployed page | post-merge |

## Steps

1. `core/src/scope.js` (beside the `stage_stop_enabled` check, ~line 201) and `core/src/sources/cfactory.js` (`reviewData`, ~line 223): add the switch check, and `reviewData(card_key, { attempts } = {})`. Only when `attempts` is true, after the existing comments and freshness reads: require `card.card_key === card_key`; check the `cfactory_get_workitem` input schema through `withClient(c => c.listTools())` as `investigateAvailable` does (~line 293), no caching; call it with `repositoryOf(card, repos)` and `card_key`; pass the `deadline` that `reviewData` already created to both `withClient` and `call`, never a fresh one; accept only a reply without `error` whose `repository_id` and `card_key` echo and whose `attempts` is an object. Catch everything into `work.state`. Keep only `attempts`. → verify by `cd core && node --test test/cfactory.test.js test/scope.test.js`
   Red test: "review attempts drop a reply that echoes another repository or card", plus the request arguments for a card in the non-default repository of a two-repository view.
   Other cases: not asked (no `listTools`, no call), out-of-scope card (no call), old schema, `{error}`, timeout, a partly spent deadline that expires (base review returned, `unavailable`), `filtered: false` accepted, switch not boolean or on a non-cfactory source.
   Deps: none
   Traps: never send `correlation_key`; `forRepositories` views share this code; a timeout here must not turn the review into an error.
   Skills: none
2. `core/src/review.js`, `web/reads.js` (`cardReview`, ~line 61), `web/server.js` (the `/api/review/` route, ~line 306): project `work` into `attempts`, `attempts_note` and the caveat; redact then cut; drop `not_in_card_data` entries to `['test cases']` only when an attempt is shown. `reviewCard` takes an opt-in carrying the redactor; reads asks the source only when the caller opted in and `scope.review_attempts_enabled === true`; the server opts in only for `attempts=1`. With no `work`, `reviewCard` output is byte-for-byte as today. → verify by `cd core && node --test test/review.test.js && cd ../web && node --test test/server.test.js test/agent-tools.test.js`
   Red test: "card review redacts a secret in a failing test name and a finding", with the secret straddling character 500.
   Other cases: eleven attempts whose first-seen and observed order differ, a test attempt on a card with no test stage summary, limits and omitted counts, malformed attempts, switch off, no query parameter, agent `review` tool unchanged with the switch on, non-member refused before any read.
   Deps: 1
   Traps: `createReads` is shared with `composeAgents`; `core/src/notes.js` calls `reviewCard(card)` with one argument; the restricted app passes `scope: null`; standalone sources ignore the second argument.
   Skills: none
3. `web/public/app.js` (`renderReviewCard` ~line 299, `loadReviewCard` ~line 355): request `attempts=1` through `scoped(doc, ...)` without breaking the `project` query; render attempts in their own section after the stages, for all of plan, code and test whether or not `data.stages` has that stage, with `el()` text only, no `href` from `branch` or `pr_ref`; show the note and the caveat "These runs can include ones from other cards with the same issue key in this repository, or claimed by none." Then `graphify update .`. → verify by `cd web && node --test test/app.test.js`, then the whole of `core` and `web` with `node --test`.
   Cases: several attempts including zero counts, HTML-like and `javascript:` strings stay text, note only, a test attempt with no test stage summary, the exact caveat text, no attempts field renders as today.
   Deps: 2
   Traps: the latest-click sequence guard in `loadReviewCard`.
   Skills: none

## Post-merge

1. The lead confirms the deployed CFactory is at or after PR #659 (its `cfactory_get_workitem` schema lists `repository_id` and `card_key`), gets the owner's deployment approval, announces on the agent bus, deploys with `review_attempts_enabled: true` in the scope file (factory-gitops bump), and checks the service starts.
2. The owner or lead opens a card with a finished test run and checks the attempts against CFactory (O5). Then consider removing the stale `PROVENANCE_NOTE` about CFactory#583.

## Tests

`cd core && node --test` and `cd web && node --test`: all pass.

## Rollback

Set `review_attempts_enabled` false (or remove it) and restart; or revert the merge. No data is stored.

## Deviations

- Steps 1-3 were implemented by the manager (Claude), not codex as `coders:` names: codex run 8e068c36-531d-41de-a8be-ef1aebb20496 failed with "You've hit your usage limit" (retry from Dec 27th, 2026).

## Evidence

- 1: `cd core && node --test test/cfactory.test.js test/scope.test.js` → tests 105, pass 105, fail 0
- 1 red: `cd core && node --test test/cfactory.test.js test/scope.test.js` with step 1 sources at HEAD (scratch copy) → tests 105, pass 101, fail 4
- 2: `cd core && node --test test/review.test.js` → tests 7, pass 7, fail 0; `cd web && node --test test/server.test.js test/agent-tools.test.js` → tests 142, pass 142, fail 0
- 2 red: same two commands with step 2 sources at HEAD (scratch copy) → review.test pass 4, fail 3; server + agent-tools pass 141, fail 1
- 3: `cd web && node --test test/app.test.js` → tests 74, pass 74, fail 0; `node --test` in core → tests 747, pass 746, fail 0, skipped 1; in web → tests 941, pass 941, fail 0 (RF_TEST_CHROME set); `graphify update .` rebuilt the graph
- O1: core, server and page tests above pass
- O2: `core/test/cfactory.test.js` passes ("review attempts drop a reply that echoes another repository or card")
- O3: cfactory, server and agent-tools tests pass
- O4: `core/test/review.test.js` and `web/test/server.test.js` pass

## Review triage

- codex r1: 4 findings
- codex r1 F1 the caveat omitted runs claimed by a sibling card in the same repository => fixed (spec/2026-12-23-28-review-attempts.md)
- codex r1 F2 step 1 did not pass the shared review deadline => fixed (plan/2026-12-23-28-review-attempts.md)
- codex r1 F3 attempts for a stage with no card summary would not render => fixed (plan/2026-12-23-28-review-attempts.md)
- codex r1 F4 taking the last ten could drop the newest run => fixed (plan/2026-12-23-28-review-attempts.md)
- agy-diff r1: 2 findings
- agy-diff r1 F1 graphify-out was not regenerated => fixed (graphify-out/graph.json)
- agy-diff r1 F2 arrays accepted as records; epoch-zero or numeric observed_at sorts as undated => fixed (core/src/review.js) for arrays; rejected: timestamps: CFactory sends ISO strings, so only a malformed payload is affected, and only its sort order
- claude-latefix r1: 0 findings
