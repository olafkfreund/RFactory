---
status: approved
issue: 22
spec: spec/2026-12-12-22-dispatch-elevation.md
coders:
  1: codex  # Independent action-layer change with local grant lifecycle and send checks.
tiers:
  1: "heavy — closes an authorization gap and checks revocation and expiry through the MCP SDK handoff"
reviewers:
  - codex  # Review grant binding, post-read race coverage and the SDK handoff check.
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

When the existing elevated-build switch is enabled, require the call's active `branch-write` grant and normal portal approval for every create, every card write that supplies a tier or column, and every card write whose server-derived effects include the code stage. Other edits use ordinary approval. Keep the effects payload shape, update its classification for resumed builds and stopping stages, and reuse the existing scope and environment switches.

## Decisions

- **Post-read race.** Use the conservative create and field rules. CFactory `origin/dev` at `ebf1471` (#585) exposes no caller-supplied expected `updated_at` or version in the MCP update schema or the shared update, move and reprioritise handler. `CardUpdate` rejects extra fields. The operation's internal `expected=current` uses a CFactory-side read, and #585's typed `description_conflict` concerns issue description sync. When elevation is enabled, a create or the presence of a validated `tier` or `status` field triggers the gate regardless of column or equality with the read value. This requires grants for writes such as backlog creates, planning-only moves and tier edits that show no build in the preview. Preserve the approval read and canonical-effect comparison. Effect-only writes can still see a concurrent change after that comparison because CFactory runs intake for them as well. [CFactory MCP schema and handler](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/mcp.py#L347), [CFactory patch operation](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/card_ops.py#L494).
- **Grant check boundary.** Define O2's send boundary as the call to the MCP SDK's `client.callTool`. The installed SDK's `streamableHttp.js:314–324` awaits common headers before the POST. A check at HTTP submission would need per-call grant handling inside the shared transport and a controlled header-wait test. The SDK handoff uses the writer's existing post-connection callback and keeps transport changes outside this slice. Grant loss after `callTool` can precede the POST.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Covered card writes require an active grant at proposal and return “Needs elevation” when the grant is missing, revoked or expired | Action-manager tests assert `403`, no pending item and zero writer calls, including the late ready promotion and the resumed hard-tier build | pre-merge |
| O2 Approval and MCP SDK handoff require the original grant, and the edit never reaches `client.callTool` if that grant is lost before handoff | Action-manager tests revoke or expire the grant before approval and during connection, check replacement grants, and assert zero `callTool` invocations | pre-merge |
| O3 An active grant and normal approval allow a covered edit, and ordinary approval applies to writes outside the gate and to writes with elevation disabled | Effect tests and action-manager tests cover successful handoff, a ready card with code stopping, planning-only metadata edits and switch-off | pre-merge |

## Steps

1. `core/src/actions/effects.js:5–19,38`, `web/actions.js:5,128–181,235–256,259–275,325–366`, `core/test/actions.test.js:77–101`, `web/test/actions.test.js:534–669`. Implement the effect-based gate and verify with `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js`.

   Deps: none.

   Traps: Keep `web/actions.js` changes to the import and `submit()` elevation decision because issue #28 also edits it. Keep the early grant check for `code_card` and `run_card`. Use the existing refusal path, grant context, hashed grant ID, proposal expiry and approval revalidation. Preserve the writer's late check after asynchronous connection. Run `graphify update .` after editing code, as required by `CLAUDE.md`.

   - Add the web regression tests first. Name the tests with the phrase `build-dispatching card edit` and run `node --test --test-name-pattern='build-dispatching card edit' web/test/actions.test.js` against the current code. Expect ungated proposals to return `202` instead of `403` and the lifecycle cases to reach the fake `callTool`. Record red evidence before changing implementation. In denial tests assert the status, existing refusal text and absence of pending work or tool calls as applicable.
   - Exercise the exact post-read race with a deferred fake writer connection. Propose `update_card` with `tier: 'low'` and no grant against an untiered backlog card. If the proposal is accepted, approve it and pause at the connection after revalidation. Return the original backlog snapshot and timestamp from both RFactory reads. Once the connection starts, move the simulated live untiered card to ready and bump its version. Resume the connection and have the fake `callTool` apply the tier argument to live state, recording that a ready, tiered card would start code. The red path reaches the tool and records the build. The fixed path returns `403` at proposal, leaves no pending item and never enters the writer. Verify the normal grant-and-approval lifecycle separately.
   - Add a missing-grant red test for a blocked hard-tier card with `plan: failed` and `code: queued` moved to ready. Include an edit that changes only metadata on a ready card with the same stage state, so its refusal depends on recognizing the queued build. Both return `403` with no pending item or writer call after the fix. In `effects.js` model the hard-tier intake retry as `['plan', 'code']` for this case and describe that code follows successful planning. CFactory re-dispatches the plan on the ready write and its completion handler can advance to the queued code stage. Add `stopping` to the card-write intake exclusions alongside `dispatched` and `done`. Core tests assert the resumed stage list and that a stopping code stage yields no new work.
   - In `effects.js`, export a predicate taking the action, validated args and derived effects. For the existing card write set, require elevation for all creates, field presence of `tier` or `status`, or a derived `code` stage. Test creates with and without a tier, non-ready and same-value tier or column writes, ready updates with inherited build effects and ready reprioritisation. Cover metadata and reprioritisation with planning-only, dispatched, done or stopping effects and exclude explicit stage actions from this predicate.
   - After deriving effects in `submit()`, admit a matching write to the existing elevated path only after `checkElevation(grantCtx)` succeeds. Capture the grant ID before constructing the payload and enqueue with the existing elevated context. Reuse `refuseElevation` on failure. Preserve the direct build checks before and after card lookup. To exercise the canonical-effect comparison, propose a title-only update without a grant to a ready low-tier card whose code stage is done, then return the card with an idle code stage and the same timestamp on the approval read. Assert refusal and zero writer calls. Keep the exact-grant-ID check at approval, after revalidation and through `checkBeforeSend` at the writer.
   - Verify with the existing grant fixture and a deferred fake CFactory connection. Cover a missing, revoked or expired grant at proposal, revoke and expiry before approval and during connection, and a replacement grant during connection. Reuse the tests' grant clock so grant expiry is independent of proposal expiry. Assert zero `callTool` invocations for refusal before SDK handoff and one handoff with an active grant and approval. With elevation enabled, approve a metadata edit or reprioritisation on a ready low- or medium-tier card with code stopping and no grant. Verify this ordinary approval and the switch-off cases each reach the writer once without a bound grant or send check. Adapt the old ungated-edits fixture to cover planning-only metadata and place creates and moves in the switch-off group. Run the full step check and record the passing result.

## Post-merge

The slice uses the existing elevated-build rollout controls. There is no required post-merge check.

## Tests

- Before the fix, `node --test --test-name-pattern='build-dispatching card edit' web/test/actions.test.js` fails on the proposed authorization assertions.
- After the fix, `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js` passes.

## Rollback

Revert the slice to restore the prior behavior in which only explicit build and run actions require elevation. Coordinate with the owner before rolling back the gate on an enabled project.

## Deviations

The backlog tier regression checks refusal at proposal and zero writer calls. It does not replay the post-read promotion and simulated build on the old code.

The diff review broadened the failed-plan case to every plan that intake can dispatch with code queued. The previous plan status is superseded by the new attempt. A stopping, stopped or failed test stage blocks advancement, so the preview lists only planning and approval reserves one work slot. This follows `dispatch_card` and `_advance` in [CFactory at ebf1471](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/card_intake.py#L1229-L1255).

## Evidence

- 1 red: `node --test --test-name-pattern='hard-tier queued code' web/test/actions.test.js` → all 5 new tests failed on the committed implementation.
- 1: `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js` → all 102 tests passed after the diff-review fixes.

- 1 red: `node --test --test-name-pattern='build-dispatching card edit' web/test/actions.test.js` → 11 failed, 1 passed before the fix. Ungated proposals returned 202 and grant loss allowed the fake SDK handoff.
- 1: `node --test core/test/actions.test.js web/test/actions.test.js core/test/cfactory-write.test.js` → 97 passed, 0 failed.
- O1: web/test/actions.test.js
- O2: web/test/actions.test.js
- O3: core/test/actions.test.js
- O3: web/test/actions.test.js

## Review triage

- codex r1: 4 findings
- codex r1 F1 [blocker] P1 Tier update can race with promotion after the approval read => fixed (conservative create, tier and column grant rule with an ordered race regression in step 1)
- codex r1 F2 [blocker] P1 Hard-tier plan retry can advance to queued code => fixed (build effect classification and missing-grant red tests in step 1)
- codex r1 F3 P2 The transport awaits headers after the grant check => fixed (O2 limits the guarantee to MCP SDK handoff)
- codex r1 F4 P2 A stopping code stage is misclassified as new work => fixed (stopping exclusion and ordinary approval regression in step 1)
