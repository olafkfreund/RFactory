---
status: approved
issue: 22
intent: intent/2026-12-12-22-dispatch-elevation.md
---

# Spec: Require elevation for card edits that can start a build

## Design

Use the existing card write set in [`core/src/actions/effects.js`](../core/src/actions/effects.js). An edit requires elevation if it is a create, supplies a validated `tier` or `status` field, or has `code` in its server-derived `stages`. Field presence is sufficient, including a write of the same value seen in the snapshot. The create and field rules apply in every column. Metadata edits and reprioritisations use the effect rule, so they require elevation when the read shows they can start a build and otherwise use ordinary approval.

The create and field rules are a conservative decision for a write that can race with a column or tier change after RFactory's approval read. CFactory's MCP update, move and reprioritise tools share `_tool_update_card`, which passes a `CardUpdate` without a caller-supplied version. CFactory's internal `expected=current` uses its own read. The typed `description_conflict` response added in #585 handles issue description sync and supplies no precondition for the snapshot RFactory reviewed. The cost is an extra grant for backlog and untiered creates, tier edits, and column moves even when the preview shows no build or only planning. [CFactory MCP update handler](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/mcp.py#L1485), [CFactory update operation](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/card_ops.py#L494).

Keep the effects payload shape and align card-write effects with intake. When a ready hard-tier write retries a failed plan with code still queued, show planning and the queued build in order. CFactory restarts planning on intake and can advance to the queued code stage after the retried plan succeeds. Treat `stopping` alongside `dispatched` and `done` when deciding whether intake starts the target stage. A metadata edit or reprioritisation with code stopping therefore follows ordinary approval. [CFactory intake dispatch](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/card_intake.py#L786), [CFactory sequence advancement](https://github.com/olafkfreund/CFactory/blob/ebf1471/apps/backend/cfactory/card_intake.py#L1229).

In [`web/actions.js`](../web/actions.js), use that predicate in `submit()` after validation, any required card lookup and effect derivation. With `scope.elevated_builds_enabled === true`, mark matching edits as elevated and use the existing `checkElevation` and `NEEDS_ELEVATION` refusal path before building or enqueuing a pending proposal. The direct `code_card` and `run_card` checks still start before the card lookup and recheck the original grant after the read.

Bind an elevated edit to the grant ID in the hashed payload and retain its call context on the entry. This routes it through the existing post-record proposal recheck, pending expiry on grant events, approval check, dispatch check after revalidation and `checkBeforeSend` passed to the writer. Preserve the fresh-card and canonical-effect comparison to catch changes visible at the approval read. A failed check uses the existing refusal response, history and audit behavior. With the switch off, approval requires no grant for the edit. The existing dual switch still controls rollout.

Define O2's send boundary as RFactory's handoff to the MCP SDK at `client.callTool`. The writer checks the grant after connecting and immediately before that call. The transport awaits `_commonHeaders()` before the HTTP POST. A POST-time guarantee would require per-invocation checks inside the shared transport and a controlled test of the header wait. The SDK handoff reuses the existing check and limits this slice to the action path.

## Alternatives rejected

- Gate every card write. That would also require a grant for metadata edits and reprioritisations whose reviewed effects show no build.
- Send a version precondition with the update. The current CFactory MCP contract has no caller-supplied card version.
- Identify builds from the action name or requested status alone. An update or reprioritisation can start a build using the card's existing status and tier, and a move to ready can start planning.
- Check only when an approver clicks. Revocation or expiry can occur while approval awaits a card read, audit write or connection.

## Risks

- Metadata edits and reprioritisations still rely on the reviewed effects. CFactory runs intake for those writes too, so a concurrent change to dispatchable state after the final read can still change their outcome. The create and field rules cover the reviewed tier and column race. An atomic version precondition would also cover changes after the final read for effect-only writes.
- A grant can expire after the SDK handoff while the transport prepares its POST. O2 covers grant loss through `callTool` invocation.
- Issue #28 also modifies `web/actions.js`. Limit changes there to the effects import and elevation classification in `submit()`, preserving argument handling and revalidation.

## Verification

- **O1.** With the switch enabled, cover every create and every tier or column write, including the race where both RFactory reads see an untiered backlog card and another writer moves it to ready after the approval read but before the tier update reaches CFactory. Without a grant, RFactory must refuse the tier update at proposal and make zero tool calls. Also cover a hard-tier move to ready with failed plan and queued code, plus an effect-only write in that state to exercise the build classification independently of the column rule. Refused proposals return `403` with `NEEDS_ELEVATION` and leave no pending item. Test missing, revoked and expired grants.
- **O2.** Revoke or expire the bound grant before approval or while approval awaits the writer connection. Verify refusal and zero `callTool` invocations, including when a replacement grant exists. Exercise the canonical-effect comparison with an edit whose fresh card now has build-dispatching effects.
- **O3.** An active grant and portal approval hand off the edit once. Core tests cover effects including the resumed sequence and the stopping stage. With elevation enabled, a ready low- or medium-tier card with code stopping accepts a metadata edit or reprioritisation under ordinary approval. Exercise planning-only metadata edits with elevation enabled and the broader set of writes with elevation disabled.
