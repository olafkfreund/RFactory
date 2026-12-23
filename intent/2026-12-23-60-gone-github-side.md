---
status: approved
issue: 60
author: olafkfreund
---

# Intent: inventory a tenant whose `e2e-*` GitHub repositories are already gone

## Problem

The read-only inventory (`core/bin/e2e-inventory.js`) refuses with `inventory-ambiguous`, so no list can be made and nothing can be approved or removed.

Measured read-only on 2026-12-23:

- No `e2e-*` repository exists on GitHub any more, under `olafkfreund` or `Freundcloud`. The owner says the removals were probably deliberate.
- CFactory still has 51 entries named `olafkfreund/e2e-<date>-P1-<n>` and 9 named `olafkfreund/e2e-<date>-P5-<n>` (ids 40, 43, 44, 47, 48, 57, 58, 62, 63), each P5 entry with one card.
- The inventory treats only `P1` names as removable sets. The nine `P5` entries are therefore *kept* entries, like `tfactory-testing`. The kept check requires every kept entry's GitHub repository to exist, and refuses (line 118).
- The nine are not lines in `~/.config/rfactory/e2e-holds.json`. That file holds entries 10 to 13 and 21 (all `P1`) and two GitHub names.
- With the kept check out of the way, the next refusal is `invalid-holds`: those two name lines point at repositories that have no CFactory entry and no longer exist anywhere.
- With both resolved, the inventory succeeds: 51 sets, all `held` with reason `unpaired`. The removal tool already plans CFactory-only steps for a set without a GitHub side once its reasons are released.
- `olafkfreund/tfactory-testing` was also gone; the lead recreated it under the same name, so it passes the kept check again.
- The host's `~/.config/rfactory/scope.json` names the pod's key path (`/run/rfactory/cfactory-read-key`), which does not exist on the host. The runbook does not say how to run the tools there.

## Proposed outcome

- **O1.** The inventory still refuses when a kept entry's GitHub repository is missing and nobody acknowledged it.
- **O2.** With an owner acknowledgement per entry, the inventory accepts a kept `P5` entry whose GitHub repository is gone. The entry and its card stay kept, and the list and its Markdown show the acknowledgement.
- **O3.** An acknowledgement is refused for anything but a kept `P5` entry whose repository is really missing: entries 1 and 2, the default entry, the kept project, scope projects, `P1` sets, other kept repositories, unknown or repeated ids.
- **O4.** The removal tool plans only CFactory steps for a released `P1` set without a GitHub side, and its checks pass with acknowledged kept entries present. It never plans a GitHub step for a repository that is gone.
- **O5.** The runbook says how to run both tools on the host with a private config copy, and how to reconcile the holds file when repositories are already gone.
- **O6.** A read-only inventory on the host succeeds, and its table and hash are on issue #60.

## Affected users and systems

- The owner (approves the list) and the lead (runs the tools).
- `core/bin/e2e-inventory.js`, `core/tools/e2e-remove.js`, their tests, and `docs/e2e-removal-runbook.md`.
- CFactory and GitHub are read only. Nothing is deleted by this task.

## Constraints

- Every existing refusal stays. The protections of `tfactory-testing`, entries 1 and 2, the default entry, kept project `5d78d4b9-…` and the scope projects stay.
- The removable pattern stays `P1`. `P5` entries and their cards are never targets.
- Lists made before this change keep their hash.
- No deletion, no `--apply`, and no GitHub or CFactory write in this task. Tests use synthetic data and keys.
- Editing the holds file and posting on #60 are lead steps after the merge.

## Open questions

- Should the nine `P5` entries and their cards be removed from CFactory later? Recommended: not here. They belong to a later campaign than the one #60 lists; they stay kept until the owner asks for them by name.
- Who acknowledges? Recommended: the owner, in one comment on #60 naming the nine ids; each acknowledgement line links that comment.
