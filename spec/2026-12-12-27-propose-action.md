---
status: draft
issue: 27
intent: intent/2026-12-12-27-propose-action.md
---

# Spec: Let an MCP agent propose a card action

## Design

- Accept explicit `read` and `write` scopes in `core/src/scope.js` and `deploy/k8s/bootstrap-secrets.sh`. A write key keeps the existing read tools and can discover and invoke `propose_action` when calls and writes are enabled. Authenticate and scope discovery and dispatch to the current key in `core/src/agent-endpoint.js` and `web/agent-tools.js`. Keep the existing key-file checks, redactor registration, loopback listener, rate and concurrency limits, and `RFACTORY_AGENTS=on` startup gate. `RFACTORY_CALLS=1` and the existing write gates control whether the proposal tool is available.
- Take a structured `{ action, args }` and reuse the [card action validator](../core/src/actions/allowlist.js). It covers create, update, move, reprioritise, run, plan, code and test. Refuse unknown arguments, including project, generation, identity and grant selectors. For create, accept the existing optional numeric `args.repository_id` only within the frozen project's repositories. Infer it for a single repository and require it for a multi-repository project. For existing cards, use the same snapshot membership and card repository checks as the call path.
- Resolve the project from the live call. Check the authenticated key and deployment allowlists before obtaining a view or reading proposal data. Refuse an idle, starting, stopping, unbound, or unauthorized call with the same fixed unavailable response. Pass the checked project and captured generation to an agent submission entry point in `web/actions.js`. Verify those against the action manager's call target and its existing live-call predicate. Use a repository view of the frozen target on the agents' bounded source. Recheck liveness and generation after asynchronous reads and across the record append, so late work cannot become pending in a successor call.
- Use the existing `submit` and queue path to validate and hash the proposal, capture its target and effects, append the proposed record, and publish it on the page. Set `proposed_by` from the authenticated key name with an `MCP: ` prefix. The browser route and action manager continue to enforce the signed-in approver role, project, origin, hash, card freshness, limits, and dispatch. When #22 elevation is enabled, the existing gate for `code_card` and `run_card` binds the exact grant to the proposal and rechecks it before approval and dispatch. A lost or replacement grant cannot authorize the proposal.
- Use the validator's refusal when `redactor.toModel` would change the proposed arguments. Keep the existing record and event redaction and the MCP response redactor. Return only the proposal ID and pending state on success. Map bad input to `bad-request`, authority refusals from the action manager to `action-refused`, unavailable calls and queue conflicts to `action-unavailable`, and unexpected failures to `source-error`. Use the existing MCP audit line with authenticated key name, known tool, checked project or `-`, and fixed result code. Keep raw arguments, exceptions, keys, approver details, hash and grant IDs out of the MCP result and its audit output.

## Alternatives rejected

- Accept a project from the agent. The current call already supplies the project and its frozen repository binding.
- Send free text to the brain to reconstruct the action. Structured arguments use the existing allowlist directly and preserve the exact action requested.
- Create a separate MCP queue or approval endpoint. The page already handles approval and the queue already binds proposals to the call, record and grant.

## Risks

- A read key could guess the tool name, or a write key could forge a project or browser identity. Scope both discovery and execution and test denial before source access or a record append.
- A call can end or change while a snapshot, card read or record append is pending. Test those races with a held promise and the existing generation checks.
- A grant could expire or be replaced between proposal and dispatch, or a credential could enter a title or criterion. Exercise the real grant checks and redactor with synthetic test values.

## Verification

- O1 `node --test core/test/scope.test.js core/test/agent-endpoint.test.js web/test/agents.test.js` and `bash deploy/k8s/bootstrap-secrets.test.sh` cover provisioning, discovery, direct invocation and switches.
- O2 `node --test web/test/agent-tools.test.js web/test/actions.test.js web/test/agents.test.js` covers both project allowlists, repository membership, selector refusal and call changes.
- O3 `node --test web/test/agents.test.js web/test/actions.test.js web/test/server.test.js web/test/grants.test.js` covers pending, human approval, recorded transitions, and grant loss before dispatch.
- O4 `node --test web/test/agent-tools.test.js web/test/agents.test.js web/test/actions-record.test.js` covers text refusal, field projection and exact audit lines.
