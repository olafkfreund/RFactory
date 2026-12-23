---
status: approved
issue: 26
intent: intent/2026-12-12-26-cli-approvals.md
---

# Spec: signed-in CLI decisions

## Design

Implement section 4 of [slice A](2026-11-26-26-cli-control.md). For #28 the rule becomes “on the signed-in page or the signed-in CLI”. Start with the live smoke in slice A plan step 9. Record deployment revision, date, command outcomes and logout refusal without credentials or project contents. A failed check holds implementation.

Use the singular kind and exact id from the existing project-scoped list. For approve and reject require the SHA-256 hash printed with the reviewed proposal. Never fetch a newer hash on the caller's behalf.

| Command (each takes `--project <id-or-slug>` or `RFACTORY_PROJECT`) | POST with `?project=<resolved-id>` | JSON | Required role |
|---|---|---|---|
| `rfactory approve <kind> <id> --hash <hash>` | `/api/<collection>/<id>/approve` | `{hash}` | approver |
| `rfactory reject <kind> <id> --hash <hash>` | `/api/<collection>/<id>/reject` | `{hash}` | approver |
| `rfactory stop <kind> <id>` | `/api/<collection>/stop` | `{id}` | member |

Map action, share and investigation to actions, shares and investigations respectively. Only shares and investigations have stoppable work. Refuse `stop action`, absent/extra arguments, invalid id or inappropriate hash locally (exit 2). Reuse slice A's session, project resolution, terminal escaping, JSON output, manual redirects and exits (0 success, 3 auth, 4 refusal, 1 unexpected). Return the actual manager result, including “Stop not confirmed yet”. Submit once.

**Decision request boundary.** Enable the CLI path only on project deployments with `RFACTORY_CLI_APPROVALS=1`. In `web/server.js` replace the duplicated action Origin check and the shares/investigations decision guard with one decision-only guard. Browser decisions retain the matching Origin host and exact `X-RFactory-Action: 1`. A present invalid, null or foreign Origin always fails. Other routes keep their existing guards. CLI decisions require absent Origin, exact `X-RFactory-Action: cli`, JSON, no Cookie and a verified device-flow access token. Reject cross-site browser fetch metadata. The CLI sends its bearer via Authorization on its saved origin and sends no Origin or actor. A public marker distinguishes request shapes but conveys no authority.

Keep the outer proxy's authenticated member check. Independently verify the originless request's bearer with a direct web dependency on jose, using the deployment's fixed Keycloak realm factory HTTPS JWKS, issuer, RS256, audience rfactory, required expiration, access-token type and authorized party rfactory-cli. Require a populated token email matching the normalized proxy-injected member email. Never choose a key URL or algorithm from the request. Malformed, expired, wrong-client, unverifiable or mismatched credentials fail closed. Step 1 must confirm the installed proxy preserves the CLI Authorization header and replaces forwarded identity; record booleans only. If it strips the bearer, hold the feature off and revise the transport before implementation.

**Authority and record.** Reuse the managers' server-side role checks (admin alone confers no approval), project binding in `decide`, current hash/state checks, and stop-by-id. Enforce an explicit allowed project and valid stop id before CLI dispatch. Only the guard supplies the interface to the managers. Record page or cli, normalized approved_by/rejected_by/stopped_by, existing proposal id/hash/project and decision verb on the corresponding transition. A stop of a pending entry may produce an expired transition; label it as a manual stop. Keep automatic transitions distinct, retain readability of older rows, and expose no bearer or request headers. A successful response requires a recorded decision. Approval still records before external work. A record failure during manual stop must not delay safety cleanup; report failure to confirm the audit and keep cleanup running.

## Alternatives rejected

- Synthesizing the page Origin or trusting bearer-shaped text would lose the distinction between a device credential and a proxy cookie.
- A new approval API or an action stop would add operations outside the released manager contracts.
- Resolving the latest hash silently could approve different content from the proposal reviewed.

## Risks

A proxy upgrade can change forwarded headers. Keep the switch off until the live gate passes and fail closed on missing proof. A stale id can name finished work; the managers must retain their target and concurrency checks. Audit changes touch stop and recovery paths; a slow append must never postpone stopping work.

## Verification

- O1: Lead records the released slice A smoke and proxy prerequisites before any dependent step.
- O2: Installed command entry point exercises all eight combinations with a mock proxy and local fixtures, including stale hash/id and project refusal.
- O3: Test both request shapes, invalid bearer claims, cookie-only, marker spoofing, roles, scope, disabled switch and isolation from unrelated routes.
- O4: Assert persisted rows and writer/stop ordering on success, denial, record failure, retries and automatic cleanup for all three managers.
- O5: Test default-off and enabled behavior, CLI usage and documented examples. Lead alone performs any live enablement.
