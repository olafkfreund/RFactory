---
status: draft
issue: 22
spec: spec/2026-12-12-22-dispatch-elevation.md
coders:
  1: codex  # Independent action-layer change with local grant lifecycle and send checks.
tiers:
  1: "heavy — closes an authorization gap and checks revocation and expiry across the asynchronous send boundary"
reviewers:
  - codex  # Review grant binding, freshly derived effects and the final send check.
  - agy  # Review classification coverage, switch-off behavior and scope of the web change.
files:
  - core/src/actions/effects.js
  - web/actions.js
  - core/test/actions.test.js
  - web/test/actions.test.js
  - graphify-out/**  # Repository-required generated graph refresh after code changes.
  - plan/2026-12-12-22-dispatch-elevation.md
dependencies: []
---

# Plan: Require elevation for card edits that can start a build

When the existing elevated-build switch is enabled, require the call's active `branch-write` grant and normal portal approval for any card write whose validated, server-derived effects include the code stage. Use the existing write set, which includes create, update, move and reprioritise. Keep the current effect calculation and payload shape. Planning-only and other non-build edits use ordinary approval. The existing scope and environment switches keep the feature off by default.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A build-dispatching edit requires an active grant at proposal and returns “Needs elevation” when the grant is missing, revoked or expired | Action-manager refusal tests assert `403`, no pending item and zero writer calls | pre-merge |
| O2 Approval and send require the original grant and refuse loss of that grant before send | Action-manager tests revoke or expire the grant before approval and during connection, check replacement grants, and assert zero tool calls | pre-merge |
| O3 An active grant and approval allow the edit, and other edits and switch-off use ordinary approval | Effect classification and action-manager success and compatibility tests | pre-merge |

## Steps

1. `core/src/actions/effects.js:5–19,38`, `web/actions.js:5,128–181,235–256,259–275,325–366`, `core/test/actions.test.js:77–101`, `web/test/actions.test.js:534–669`. Implement the effect-based gate and verify with `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js`.

   Deps: none.

   Traps: Keep `web/actions.js` changes to the import and `submit()` elevation decision because issue #28 also edits it. Keep the early grant check for `code_card` and `run_card`. Use the existing refusal path, grant context, hashed grant ID, proposal expiry and approval revalidation. Preserve the writer's late check after asynchronous connection. Run `graphify update .` after editing code, as required by `CLAUDE.md`.

   - Add the web regression tests first. Name the tests with the phrase `build-dispatching card edit` and run `node --test --test-name-pattern='build-dispatching card edit' web/test/actions.test.js` against the current code. Expect the missing-grant proposal to return `202` instead of `403`, approval after revoke or expiry to pass the approval gate, and the send test to reach the fake `callTool`. Record red evidence before changing the implementation. In denial tests assert the status, existing refusal text and absence of pending work or tool calls as applicable.
   - In `effects.js`, export a predicate taking an action and derived effects. Return true for a member of the existing card write set with a `code` stage. Test ready create, move to ready with an inherited tier, ready update that supplies or inherits a build tier and ready reprioritisation. Cover backlog, missing tier, hard-tier planning, already dispatched or finished code, and explicit stage actions.
   - After deriving effects in `submit()`, admit a matching write to the existing elevated path only after `checkElevation(grantCtx)` succeeds. Capture the grant ID before constructing the payload and enqueue with the existing elevated context. Reuse `refuseElevation` on failure. Preserve the direct build checks before and after card lookup. To exercise the canonical-effect comparison, propose an update to a ready card whose code stage is done, then return the card with an idle code stage and the same timestamp on the approval read. Assert refusal and zero writer calls. Keep the exact-grant-ID check at approval, after revalidation and through `checkBeforeSend` at the writer.
   - Verify with the existing grant fixture and a deferred fake CFactory connection. Cover a missing, revoked or expired grant at proposal, revoke and expiry before approval and during connection, and a replacement grant during connection. Reuse the tests' grant clock so grant expiry is independent of proposal expiry. Confirm an elevated edit can send once with an active grant and approval, and check that neither an ordinary edit nor a switch-off edit binds a grant or supplies a send check. Adapt the old ungated-edits fixture to use a non-build edit. Run the full step check and record the passing result.

## Post-merge

The slice uses the existing elevated-build rollout controls. There is no required post-merge check.

## Tests

- Before the fix, `node --test --test-name-pattern='build-dispatching card edit' web/test/actions.test.js` fails on the proposed authorization assertions.
- After the fix, `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js` passes.

## Rollback

Revert the slice to restore the prior behavior in which only explicit build and run actions require elevation. Coordinate with the owner before rolling back the gate on an enabled project.

## Deviations

None yet.

## Evidence

<!-- Record red and passing test evidence during implementation. -->

## Review triage

<!-- Record reviewer findings and dispositions after review. -->
