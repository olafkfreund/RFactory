---
status: draft
issue: 51
author: olafkfreund
parent: intent/2026-11-26-51-in-call-agents.md
---

# Intent: choose the coding agent for a build from the call

## Problem

A person in a call can ask RFactory to build or run a card, but not say which
agent should write the code. The card's tier decides.

The blockers named in the last comment on #51 are now merged:
CFactory#676 (`322c116`) and AIFactory#2401 (`2027d18a`). Both are on `dev`
only. RFactory does not yet offer the choice.

This is heavy work: it adds a new permission (who may pick which agent, per
project) at the point where words heard in a meeting become a paid build.

## Proposed outcome

- **O1.** "Build FCT-12 with Codex", spoken or typed, gives an approval card that
  names Codex, and approving it asks CFactory for a Codex build. The same holds
  for "run", and for Claude and Gemini.
- **O2.** A project offers no agent choice until the operator lists the agents
  for it, and only while elevated builds are on. A request for an unlisted agent
  is refused with a plain reason, and nothing is sent. A request that names no
  agent behaves as today.
- **O3.** If the connected CFactory cannot take an agent, nothing is sent and the
  person is told. A build never starts on another agent while the card says
  otherwise without that being said.
- **O4.** When the upstream refuses the agent (no login, not enabled) or does not
  use it (the issue already has a task), RFactory says so and does not report a
  plain "work started".

## Affected users and systems

- Meeting participants and approvers in `rfactory-web`.
- The operator: a new per-project setting in the scope file.
- RFactory: `core/src/sinks/cfactory-write.js`, `core/src/actions/allowlist.js`,
  `core/src/actions/effects.js`, `core/src/scope.js`, the action prompt
  (`core/src/brains/claude-action-system-prompt.txt`), `web/actions.js`,
  `web/agent-tools.js`, docs.
- CFactory and AIFactory: used as they are. No change there.

## Constraints

Upstream contract, read from `origin/dev` of the local checkouts (CFactory
`03b458a`, committed 2026-12-24 12:57 UTC; no fetch done):

- Only `cfactory_code_card` and `cfactory_run_card` take `agent`, an optional
  string: `claude`, `codex` or `antigravity`. There is no `gemini` value.
- Any other value answers `{error, reason: "invalid_agent"}`; nothing is sent.
- AIFactory without the runtime or a login answers 422 `agent_unavailable`; the
  stage is `failed` and the card is blocked, with the message in the reason.
- An older AIFactory, or an issue that already has a task, builds on its own
  agent. CFactory then returns `stage.agent_used` and a warning. RFactory drops
  both today.
- With `run` and planning still owed, the agent is stored on the queued code
  stage. A later problem shows on the CFactory board only, not in the reply to
  the call.

Must:

- Never send `agent` to a CFactory whose tool schema does not list it. The
  CFactory deployed today predates the argument.
- Keep approval, the `branch-write` grant for `code_card` and `run_card`, and the
  re-check at approval time.
- Add no new action, tool or dependency.

Needed before live use (outside this change):

- CFactory: release `dev` to `main` and bump gitops. Deployed pin read from local
  `factory-gitops` `origin/main` (`be5bd7ec`, 2026-12-24): `sha-9702924`, without
  the argument.
- AIFactory: the same. Deployed pin `sha-fbb4579`, without #2401.
  `AIFACTORY_RUNTIMES` in gitops already includes `codex` and `antigravity`;
  whether their logins reach a build was not checked.
- RFactory: deploy this change, set `elevated_builds_enabled: true` and
  `RFACTORY_ELEVATED_BUILDS=on` (no setting for it was found in
  `factory-gitops`, so it is off by default), and add the agent list to the
  project. The scope Secret was not read.

## Open questions

1. Should "Gemini" mean `antigravity`? Recommended: yes, shown on the card as
   "Antigravity (Gemini)".
2. Must `claude` also be listed to be named? Recommended: yes, one rule for all.
3. A queued code stage keeps an agent chosen earlier (by a previous Run or on the
   board), and a later build without a name uses it. Recommended: leave that to
   CFactory and document it; the RFactory card does not name it.
4. Is it acceptable that after a plan-first "run", a refused or unused agent is
   visible only on the CFactory board? Recommended: yes, document it.
5. May this merge before CFactory and AIFactory are deployed? Recommended: yes,
   it stays off until the list is set and refuses on an old CFactory.
