---
status: approved
issue: 22
tiers:
  1: "light — documentation correction, checked by grep against web/actions.js and core/src/actions/effects.js"
files:
  - plan/2026-12-25-22-elevated-live.md
  - README.md
  - docs/operator-guide.md
  - docs/user-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Prove elevated calls and revoke-stops-builds live (#22)

## Why

Pairing, elevated builds, elevation for card writes and revoke-stops-builds are merged. None has run live:
`elevated_builds_enabled` is off in production. Three documents also still say card edits need no grant,
which has been false since `plan/2026-12-12-22-dispatch-elevation.md`.

## Proposed outcome

- **O1.** The documents say exactly which actions need a grant.
- **O2.** In a scheduled call on the test project, pairing works and writes that need a grant are refused without a `branch-write` grant.
- **O3.** Revoke stops the build the grant started and expires pending elevated proposals.

## Design

No product code. Correct the three documents, then run one live call with the existing switches, on the test
project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, and switch off again.

What `elevated_builds_enabled: true` plus `RFACTORY_ELEVATED_BUILDS=on` turns on, for **every** project in the
deployment's scope (there is no per-project switch):

- `code_card`, `run_card`, `delete_card` need an active `branch-write` grant at proposal, approval and dispatch.
- `create_card` always needs it; `update_card`, `move_card` and `reprioritise_card` need it when they set a tier
  or a status, or would start the code stage. `plan_card`, `test_card` and other edits do not.
- Revoke, expiry and call end expire pending elevated proposals.
- With `stage_stop_enabled` (already true in the local production scope), Revoke also stops the started stages.
- A project with `build_agents` can name the coding agent (#51). Without the list nothing changes; this plan does not set it.
- Two exceptions create a card with no grant. A card from an agreed meeting item is proposed after the call
  (backlog, no tier). An approved investigation creates a card and starts a read-only run (#18's read-only path,
  which #22 keeps outside elevation; `web/investigations.js` has no grant check). Both still need an approver.

Decision (safest): the switches go on for the check window only and off afterwards. Leaving them on (needed for
the #51 go-live) means no card can be created outside a paired call except agreed items and investigations; the lead
records that choice on the issue. Rejected: a per-project switch (new code, nobody asked).

Not part of this plan: running commands, terminals, in-call agents and the `tests`/`read` scopes' own execution,
deferred by `spec/2026-11-26-22-elevated-call-pairing.md` with no plan. They move to a follow-up issue before #22 closes.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 documents match the code | grep in step 1 | pre-merge |
| O2 pairing and refusals live | Post-merge 2 to 4 | post-merge |
| O3 revoke stops the build live | Post-merge 5 and 6 | post-merge |

## Steps

1. `README.md:274`, `docs/operator-guide.md:57`, `docs/user-guide.md:111`: replace the "card edits remain unchanged / do not require a grant" wording (and the two-action list in the operator guide) with the list in Design, including both exceptions (agreed items and investigations). → verify by `grep -niE "card edits.*(unchanged|do not require)" README.md docs/*.md` finding nothing.
   Deps: none
   Traps: README's feature list must stay in step with the guides; run `graphify update .`
   Skills: none

## Post-merge

Needs: the owner (or another approver) signed in to the RFactory page and in the test Meet for about 15 minutes
(entering the code and approving are human confirmations), and the owner's OK to deploy. Announce on the agent bus.
No live call may be running at a switch: the restart drops calls and grants.

Production changes, all undone by step 7: the gitops env value; `elevated_builds_enabled` in
`~/.config/rfactory/scope.cluster.json` (backup beside it); `deploy/k8s/bootstrap-secrets.sh`, which rewrites five
Secrets (`rfactory-config`, `rfactory-keys`, `rfactory-stt-path`, `oauth2-proxy-rfactory`, `rfactory-runner-client`)
from the local files in `~/.config/rfactory` and restarts `deploy/rfactory`; and test data (a schedule slot, one card,
one build and any branch or PR it opens). A local file that is stale would replace a newer live Secret; the lead
confirms the files are current before step 2. Run all commands from the up-to-date main checkout, not this worktree.

**Switch commands** (`V=true` for on, `V=false` for off; run after Argo CD has synced the matching gitops state):

```bash
cd /mnt/code/Source-home/GitHub/RFactory
s=$HOME/.config/rfactory/scope.cluster.json
(umask 077; cp "$s" "$s.bak-elevated-$V" && jq --argjson v "$V" '.elevated_builds_enabled=$v' "$s" >"$s.new" && mv "$s.new" "$s")
deploy/k8s/bootstrap-secrets.sh && kubectl --context k3d-factory -n factory rollout status deploy/rfactory --timeout=300s
```

1. `chmod 600 ~/.config/rfactory/scope.cluster.json` (it is 644 today and the bootstrap script refuses it). `deploy/k8s/bootstrap-secrets.sh --dry-run` passes; `kubectl get deploy` shows CFactory `sha-9702924` or later; the scope has `writes_enabled` and `stage_stop_enabled` true.
2. factory-gitops: add `- { name: RFACTORY_ELEVATED_BUILDS, value: "on" }` to `rfactory-web` in `apps/rfactory/manifests/manifests.yaml`, merge, wait for Argo CD. The pod refuses to start until the next command (short outage). Then the switch commands with `V=true`.
3. On the page, test project: schedule the test Meet now, start the call. Say "Hey Factory, create a card called elevated live check" → refused, "Needs elevation". Request a `read` code, enter it, say it again → refused. Revoke.
4. Request a `branch-write` code; enter one wrong code (rejected), then the code on the bot's tile → "Elevated · branch-write", spoken "This call is elevated". Create the card (ask for a small doc change in the test repository), approve.
5. "Hey Factory, build <key>", approve. When the board shows code queued or running, press Revoke → spoken "Elevated access has ended.", a stop row for the card ends `stopped`, `cfactory_get_card` shows the code stage stopped. "Build <key>" again → refused.
6. Pair again with `branch-write`, say "build <key>", do not approve, press Revoke → the proposal is refused with "Needs elevation". Pair once more, "delete <key>", approve. Say "Hey Factory, goodbye." → the call and its last grant end. Then, before step 7, capture the grant record as evidence: it shows `code-issued`, `code-rejected`, `granted`, `revoked` and, last, `ended`.
   `kubectl --context k3d-factory -n factory exec deploy/rfactory -c rfactory-web -- sh -c 'cat "${RFACTORY_ACTIONS_DIR:-/var/lib/rfactory/actions}"/*.jsonl' | jq -c 'select(.kind=="grant")|{at,state,reason,scope,grant_id}'`
7. Undo, also after any failure from step 2 on: factory-gitops revert of step 2, wait for Argo CD, then the switch commands with `V=false`. Confirm the Deployment has no `RFACTORY_ELEVATED_BUILDS` and the scope has `elevated_builds_enabled: false`.
8. Clean up: delete the test card if step 6 did not (with elevation off, an approved delete needs no grant), delete the schedule slot, and close any branch or PR the build opened in the test repository.

## Tests

- Step 1's grep.

## Rollback

Revert the merge (documents only). For the live switches and test data, Post-merge 7 and 8.

## Deviations

None yet.

## Evidence

- `grep -niE "card edits.*(unchanged|do not require)" README.md docs/*.md` → no matches, exit 1 (step 1, O1).
- `cd core && node --test` → tests 787, pass 786, fail 0, skipped 1.
- `cd web && node --test` → tests 990, pass 988, fail 0, skipped 2.
- `graphify update .` → graph.json, graph.html and GRAPH_REPORT.md updated.
- Post-merge 1 to 8: not run (lead, live).

## Review triage

claude-plan (verdict NOT READY; all four confirmed against the code and fixed):

- medium, investigations create a card without a grant: confirmed (`web/investigations.js:440`, no `grants` passed at `web/server.js:758`). Added as the second exception in Design, the Decision and step 1.
- medium, production changes and undo incomplete, scripts not recreatable, scripts run from the worktree: confirmed. Commands, the five-Secret rewrite and the main checkout are now in Post-merge.
- low, undo and cleanup on failure: confirmed. Step 7 covers any failure; step 8 added.
- low, grant end and record not proven: confirmed (`web/grants.js` records them). Step 6 captures the record.
