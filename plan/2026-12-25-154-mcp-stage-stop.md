---
status: approved
issue: 154
spec: spec/2026-12-25-154-mcp-stage-stop.md
tiers:
  1: "heavy — approval security: widens what an agent key can queue"
reviewers:
  - codex  # one diff review by another provider: approval security
files:
  - web/actions.js
  - web/test/actions.test.js
  - web/test/agents.test.js
  - README.md
  - graphify-out/**
  - intent/2026-12-25-154-mcp-stage-stop.md
  - spec/2026-12-25-154-mcp-stage-stop.md
  - plan/2026-12-25-154-mcp-stage-stop.md
dependencies: []
---

# Plan: MCP agents may propose stopping a stage

A write-scoped agent key may propose `stop_stage` while `stage_stop_enabled` is on; a signed-in approver still approves it (page, or the existing CLI approval). No new switch, no elevation requirement, no new tool. The existing stop path does all the checking; only `submitAgent` stops refusing. The model path (`request`) keeps refusing `stop_stage`, and `delete_card` stays refused for agents.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 A write key in a live call queues a stop proposal showing key and run; nothing is sent | `web/test/agents.test.js` | pre-merge |
| O2 Only a signed-in approver (page or CLI approval) sends it, with run, project, expiry and confirmation checks; a key cannot approve | `web/test/agents.test.js`, `web/test/actions.test.js` | pre-merge |
| O3 Switch off or read key: unchanged | `web/test/agents.test.js`, `web/test/actions.test.js` | pre-merge |
| O4 On the deployment, an agent proposal stops nothing by itself and stops the stage after a person approves | live checks, Post-merge | post-merge |

## Steps

1. Allow the proposal.
   - `web/actions.js:362` (`submitAgent`): `hasAllowedFields(proposal, target.binding.repositories, scope.stage_stop_enabled === true)`.
   - `web/actions.js:374-375` (the `submit` call): add `stageStop: true` (`submit` ANDs it with the switch, line 390).
   - `web/test/agents.test.js:246-254`: replace the "remain bad requests" test. Through the MCP endpoint, with a view whose card has `stage_runs.test = { status: 'dispatched', service: 'tfactory', run_id: <uuid>, revision: 2, repository_id: 2 }`:
     switch off/absent → `bad-request`, nothing pending; on → `pending`, `proposed_by` `MCP: writer`, queued row has `stop.run_id` and `origin.key_name`, no write; approve with the agent bearer → 401, non-approver → 403; approver → one `stop_stage` write with `card_key, stage, run_id, revision, repository_id`; second proposal with `run_id` changed before approval → nothing written, detail `That run has changed or finished. Nothing was stopped.`; proposal then call not running → approval writes nothing; no queued/dispatched run → `action-unavailable`.
   - `web/test/actions.test.js:441-453`: the `submitAgent` assertion now expects a 202 pending stop with the switch on; keep the model-path refusal and the unflagged-`submit` refusal; assert `submitAgent` still refuses with the switch off, and for a card of another repository.
   - `README.md` (Agents (MCP), the `propose_action` bullet): add: "With `stage_stop_enabled` also on, it can propose `{ "action": "stop_stage", "args": { "card_key": "FCT-1", "stage": "test" } }` (`plan`, `code` or `test`) for a queued or running stage; an approver approves it on the page as for a spoken stop."
   - `graphify update .`
   - Red: `node --test web/test/agents.test.js` with the new test and unchanged `web/actions.js` fails (`bad-request` where `pending` is expected).
   - Verify: `node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js`.
   Deps: none
   Traps: never `npm install`/`npm ci` (node_modules are links into the main checkout). `hasAllowedFields` is exported by `@rfactory/core`; do not change core.
   Skills: none

## Post-merge

1. Deploy (factory-gitops image bump; the merge only pushes images), announce on the agent bus, check the pod is ready.
2. Temporarily enable one write agent. No call may be running; expect RFactory to be down from the gitops sync until the bootstrap restart is Ready (strategy `Recreate`; `RFACTORY_AGENTS` and the scope's `agents` must change together, or it does not start).
   - Back up `~/.config/rfactory/scope.cluster.json`, then add `{"name":"stop-check","scope":"write","key_file":"/run/rfactory/keys/agent-stop-check","projects":["5d78d4b9-35f9-4445-92c1-78f3ff60a494"]}` to `agents`.
   - `umask 077; mkdir -p ~/.config/rfactory/agent-keys`, then create the key `stop-check` (README command).
   - factory-gitops `apps/rfactory/manifests/manifests.yaml`, one commit: set `RFACTORY_AGENTS=on` and add `{key: agent-stop-check, path: agent-stop-check}` to the `items` of volume `rfactory-keys` (without it the key never reaches the pod). Sync, and do not wait for Ready.
   - Run `deploy/k8s/bootstrap-secrets.sh` (writes the Secrets and restarts), then wait for the rollout.
   - Undo, back to back: revert the gitops commit (env and item), sync, restore the scope backup, delete the key file (and the directory if empty), run the bootstrap script at once, then wait for the rollout.
3. In a live call on project 5d78d4b9 with a disposable card whose test stage is running: propose over MCP, confirm it is pending and the stage still runs; a person approves it on the page; the history shows `stopped`, or `stop accepted` then `stopped`.
4. The same run can close #154's earlier O5 (spoken stop confirmation) if that is still open.

## Tests

`node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js`, then once: `npm --prefix core test` and `RF_TEST_CHROME="$(readlink -f "$(command -v chromium)")" CHROMIUM_BIN="$(command -v chromium)" npm --prefix web test`. All pass, no live credentials.

## Rollback

Revert the merge. Or, without a code change, set `stage_stop_enabled: false` (also turns off the spoken stop) or set the agent keys to `"scope": "read"`, then redeploy. A stop CFactory already accepted is not undone.

## Deviations

- The README sentence leaves out "on the page": the CLI can approve too.
- The plan's O4 (the stop is confirmed) has no line in the intent; it repeats O5 of plan 2026-12-23-154.
- The other-provider diff review was done by agy, since Codex is out of quota until 2026-12-27.

## Evidence

Run from the worktree root on 2026-12-25 (full suites again after the diff review).

- 1 red: `node --test web/test/agents.test.js web/test/actions.test.js` → new tests, old web/actions.js: 227 tests, 3 fail
- 1: `node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js` → 253 pass, 0 fail
- 1: `(cd core && node --test)` → 787 tests, 786 pass, 0 fail, 1 skipped
- 1: `(cd web && RF_TEST_CHROME="$(readlink -f "$(command -v chromium)")" CHROMIUM_BIN="$(command -v chromium)" node --test)` → 992 pass, 0 fail
- 1: `graphify update .` → graph updated
- O1: `node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js` → 253 pass, 0 fail
- O2: `node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js` → 253 pass, 0 fail
- O3: `node --test web/test/agents.test.js web/test/actions.test.js web/test/agent-tools.test.js` → 253 pass, 0 fail

Live checks (Post-merge): not run.

## Review triage

- claude-plan 1 (high, agent key not projected into the pod): accepted. Confirmed on the live deployment (`items` lists only the two CFactory keys); Post-merge 2 now adds the item and removes it on undo.
- claude-plan 2 (high, `RFACTORY_AGENTS` and `agents` must change together): accepted. `core/src/scope.js` throws `agents-enabled` / `agents-enabled-env`; the sequence and downtime are now written out.
- claude-plan 3 (medium, `agent-keys` directory missing): accepted. `mkdir -p` added.
- claude-plan 4 (low, approval is not page-only): accepted. `approve()` accepts `cli`; wording of O2 fixed in intent, spec and plan.
- claude-plan 5 (low, `mcp.sh` prints each answer twice): accepted. `sed` fixed in the scratchpad script.
- claude-diff r1: 1 findings
- claude-diff r1 F1 (low) intent, spec and plan still say `status: draft` with the implementation in the tree => deferred: #154 (correct; process only, no code or test. The lead records the approvals under the owner's pre-approval, one commit each, before committing the implementation, then this line can read fixed with the commit)
- agy-diff r1: 3 findings
- agy-diff r1 F1 [blocker] the spec was overwritten with the plan and the approvals were missing => fixed (the manager's commit script; history rebuilt before the push, no code involved)
- agy-diff r1 F2 the plan lists O4, the intent does not => fixed (recorded under Deviations)
- agy-diff r1 F3 the README wording differs from the plan => fixed (recorded under Deviations)
