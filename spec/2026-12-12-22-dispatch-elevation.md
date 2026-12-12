---
status: draft
issue: 22
intent: intent/2026-12-12-22-dispatch-elevation.md
---

# Spec: Require elevation for card edits that can start a build

## Design

Use the server-derived effects in [`core/src/actions/effects.js`](../core/src/actions/effects.js) to identify a build-dispatching edit. Export a predicate that uses the existing card write set and checks for `code` in the derived `stages`. The existing intake rules account for the resulting status and tier and the current stage runs. The rule covers a create in ready, a move to ready, an update such as setting a build tier on a ready card, and a reprioritisation that can trigger the same intake hook. Backlog edits, planning-only effects and edits whose code stage is already done or dispatched follow ordinary approval. Keep the effects payload shape and effect calculation.

In [`web/actions.js`](../web/actions.js), use that predicate in `submit()` after validation, any required card lookup and effect derivation. With `scope.elevated_builds_enabled === true`, mark matching edits as elevated and use the existing `checkElevation` and `NEEDS_ELEVATION` refusal path before building or enqueuing a pending proposal. The direct `code_card` and `run_card` checks still start before the card lookup and recheck the original grant after the read.

Bind an elevated edit to the grant ID in the hashed payload and retain its call context on the entry. This routes it through the existing post-record proposal recheck, pending expiry on grant events, approval check, dispatch check after revalidation and `checkBeforeSend` passed to the writer. The writer already runs that callback after connecting and immediately before `callTool`. Preserve the fresh-card and canonical-effect comparison so an intervening card change that makes an ungated edit dispatchable cannot pass under the earlier approval. A failed check uses the existing refusal response, history and audit behavior. With the switch off, approval requires no grant for the edit. The existing dual switch still controls rollout.

## Alternatives rejected

- Gate every card write or every move to ready. A blanket rule would add a grant requirement to board triage and planning-only edits.
- Identify builds from the action name or requested status alone. An update or reprioritisation can start a build using the card's existing status and tier, and a move to ready can start planning.
- Check only when an approver clicks. Revocation or expiry can occur while approval awaits a card read, audit write or connection.

## Risks

- The policy depends on the effect model matching CFactory intake behavior. Reuse the existing rules and cover inherited status and tier, planning-only effects and completed or dispatched code in tests.
- A pending proposal can lose its grant while approval is running. Keep the exact grant ID checks through the writer send boundary. Once CFactory accepts a write, this gate cannot recall it.
- Issue #28 also modifies `web/actions.js`. Limit changes there to the effects import and elevation classification in `submit()`, preserving argument handling and revalidation.

## Verification

- **O1.** With the switch enabled, action-manager tests exercise build-dispatching creates, moves, updates and reprioritisations. Refused proposals return `403` with `NEEDS_ELEVATION`, leave no pending item and make zero writer calls. Test missing, revoked and expired grants.
- **O2.** Start with a valid proposal, then revoke or expire the grant before approval or while approval is waiting on the writer connection. Verify the refusal and zero CFactory tool calls. Cover a newly issued grant with a different ID and an edit whose fresh card now has build-dispatching effects.
- **O3.** An active grant and portal approval dispatch the edit once. Core action tests cover effect classification. Web action tests cover ordinary edits and planning-only effects with the switch on and build-dispatching edits with the switch off.
