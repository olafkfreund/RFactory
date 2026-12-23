---
status: approved
issue: 165
author: olafkfreund
---

# Intent: POST /api/call returns the new call's generation

## Problem

A client that starts a call with `POST /api/call` gets `{ ok: true }` and nothing that names the call. To stop the call or follow its events it needs the call's generation, so it reads `GET /api/call/status` afterwards. Between the two requests the call can end and another call of the same project can start. The client then takes the other call's generation, follows that call's events and, on cleanup, stops it.

Both verification harnesses do this today: `desktop/verify/standup.sh:201-214` and `desktop/verify/readiness.sh:226-250`. Found while planning the synthetic standup (#57).

## Proposed outcome

- **O1.** A successful `POST /api/call` answers `202 { ok: true, generation: <n> }`, where `<n>` is the generation of the call that this request started, also when another call has started before the reply is written.
- **O2.** `standup.sh` and `readiness.sh` follow and stop only the call whose generation their own `POST /api/call` returned; when the status read shows another generation they start no reader and send no `DELETE`.
- **O3.** Against a web server that does not return a generation, both harnesses fail with `check the call page; a call may be running`, start no reader and send no `DELETE`.
- **O4.** The deployed web returns the generation and a standup run on the cluster passes its `standup-generation` check.

## Affected users and systems

- `web/` (the call API), deployed on the factory cluster.
- `desktop/verify/standup.sh` and `desktop/verify/readiness.sh`, run by the lead against the cluster.
- Not affected: the browser page (`web/public/app.js`), the `rfactory` CLI and `desktop/verify/e2e.sh`. They read only `ok` from the reply.

## Constraints

- The reply only gains a field. No existing field, status code or error changes.
- The harnesses must never send a `DELETE` for a generation their own POST did not return.
- No new switch: the change adds a field and changes no production behaviour.
- The web image must be deployed before the changed harnesses run against the cluster. The deploy is the lead's step.

## Open questions

- Return the generation without a project allow-list (unbound mode) too? Recommended: yes. Both modes allocate a generation, `/api/call/grant` already shows it there, and one reply shape needs no branch.
- Should the `rfactory join` CLI print the generation? Recommended: no, not in this issue. Nothing reads it, and `rfactory join --json` is tested to print exactly `{ ok: true }`.
