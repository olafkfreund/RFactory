---
status: approved
issue: 28
intent: intent/2026-12-23-28-review-attempts.md
---

# Spec: Show what each plan, build and test attempt produced

## Design

**Switch.** Scope file `review_attempts_enabled`: a boolean, default off, rejected if not a boolean, or if true with a source other than `cfactory` (`core/src/scope.js`).

**Opt-in by caller.** Only the page asks: `GET /api/review/<card>?attempts=1` (`web/server.js`). `web/reads.js` `reviewCard` passes the request on only when the caller asked and the switch is on. Agent tools and the CLI do not ask.

**Read** (`core/src/sources/cfactory.js`, `reviewData`). After the card passes today's scope check and comments and freshness are read:

1. The returned `card_key` must equal the requested one.
2. `tools/list` must show `cfactory_get_workitem` with `repository_id` and `card_key` in its input schema; else `unsupported`.
3. Call it with `{ repository_id: repositoryOf(card, repos), card_key }`. Never send `correlation_key`.
4. Accept only a reply with no `error`, the same `repository_id` and `card_key`, and an `attempts` object; else `unavailable`.

`filtered` is not checked: CFactory returns `filtered: false` for a card that owns its key alone (`card_scope.scoped_item`), which is the normal case.

A failure never fails the review. `tools/list` and the call both use the review's existing 10 s deadline. Only `attempts` is kept from the reply; the slices and timeline are dropped.

**Projection** (`core/src/review.js`). Per stage, 10 attempts, newest first (an attempt with no `observed_at`, a dispatch with no event yet, sorts first): `task_id`, `status`, `observed_at`, `branch`, `pr_ref`, `tests_passed`, `tests_failed`, up to 50 `failing_tests`, up to 50 findings as `lens`, `severity`, `title`, `detail`, and `approval_pending`. Strings are cut at 500 characters. The whole value is redacted first and cut second, so a cut cannot split a secret past the redactor. Omitted counts are reported.

**Page** (`web/public/app.js`). Attempts are listed under the stages, as plain text, with no links made from upstream values. A caveat says these runs can include ones from other cards with the same issue key in this repository, or claimed by none. Attempts have their own section for plan, build and test, so a stage with no summary on the card still shows. `not_in_card_data` shrinks to "test cases" only when at least one attempt is shown.

## Alternatives rejected

- Enrich every `reviewCard` call: it would change the agent tool reply and add a call nobody there reads.
- Require `filtered: true` (both advisers): it would drop the normal case.
- Show the timeline or slices: unbounded and untyped.
- Read by `correlation_key`: it can show another repository's tests.
- Standup anomalies or rollups first: they add counts, not the review detail the issue asks for.

## Risks

- CFactory returns the whole shared item when every claimant is in one repository, so another card's runs, or unclaimed ones, can appear. Said on the page.
- The deployed CFactory may predate #583: the page says attempts are unsupported.
- The reply carries the whole timeline, so it can be large; the read shares the review's 10 s deadline.
- A card pinned to no repository in a tenant with several is refused by CFactory: shown as unavailable.
- The stage summary's note about CFactory#583 is left as is until the deployment is confirmed.

## Verification

- O1: source, projection, route and page tests.
- O2: source tests for old schema, wrong echo, error reply, timeout, wrong card key, two repositories.
- O3: tests that switch off, no `attempts=1`, and the agent tool make no `listTools` or work-item call.
- O4: a planted secret in a test name and in a finding is redacted; limits are applied.
- O5: live check after deployment.
