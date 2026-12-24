---
status: approved
issue: 51
intent: intent/2026-12-24-51-agent-choice.md
---

# Spec: choose the coding agent for a build from the call

## Design

`agent` becomes one optional argument of `run_card` and `code_card`. It travels
in `args`, so the existing path carries it unchanged to CFactory, and the
approval hash (over the whole payload, `args` and `effects` included) covers it:
an approval for one agent cannot send another. No new action, tool or dependency.

Values are CFactory's: `claude`, `codex`, `antigravity`. Shown as "Claude",
"Codex" and "Antigravity (Gemini)".

### 1. Operator setting (`core/src/scope.js`)

`projects.allow[].build_agents`: optional, a non-empty array of unique values
from the three above. Add the key to the strict project key list; anything else
throws `invalid-projects`.

The setting does not require elevated builds at load time. That is checked per
request, so turning elevated builds off disables the choice and RFactory still
starts.

### 2. Validation (`core/src/actions/allowlist.js`)

- Add `agent` to `FIELDS.run_card` and `FIELDS.code_card`.
- `validate` takes `projectId`. A proposal with `agent` is refused unless all
  hold, each with its own plain reason:
  - the action is `run_card` or `code_card` ("Only a build or a run can choose a
    coding agent."; checked before the generic field check, so it is not just
    "I can't do that.");
  - `scope.elevated_builds_enabled === true` and the project has `build_agents`
    ("Choosing a coding agent is not turned on for this project.");
  - the value is in that list ("Codex is not available for this project."; an
    unknown value is not echoed: "That coding agent is not available for this
    project.").

### 3. Proposal and approval (`web/actions.js`)

- `submit` passes `target?.binding?.projectId ?? target?.projectId` to
  `validate`. The approval re-check passes
  `entry.binding?.projectId ?? entry.project_id`, so removing an agent from the
  list expires a pending card.
- After `deriveEffects`, a proposal with `agent` is refused (409, "There is no
  new build on FCT-12 to choose an agent for.") when `effects.stages` has no
  `code`, or the card's code stage is already `dispatched`.
- MCP agent keys that may propose actions may name an agent too (owner decision,
  2026-12-24). `submitAgent` goes through the same `submit`, so the project list,
  the elevation grant, the refusals above and page approval all apply unchanged.
  `propose_action` already takes a free `args` object, so its input schema does
  not change; the `action` output filter in `web/agent-tools.js` gains
  `args.agent`, so the proposing agent sees what is pending.
- The spoken sentence after approval uses the sink's detail when the sink flags
  `agentUnused`, in place of "starts a build" or "already finished".

Elevation is unchanged: both actions already need `branch-write` when elevated
builds are on, at proposal, approval and send.

### 4. Card text (`core/src/actions/effects.js`)

When `args.agent` is set and `code` is among the stages, the work sentence names
it: "This starts a build in AIFactory with Codex." / "This starts planning, then
a build with Antigravity (Gemini), then tests." Without `agent` the text is
byte for byte as today.

### 5. Send and reply (`core/src/sinks/cfactory-write.js`)

- When `args.agent` is set, call `listTools` first, as for `description`. Unless
  the target tool's `inputSchema.properties.agent.type` includes `string`,
  return `failed`, reason `agent-unsupported`, "This CFactory cannot choose a
  coding agent. Nothing was sent." The binding and grant checks still run last,
  just before the send.
- In the `STAGES` branch of `classify`, with `args.agent` set and `stage.ok`
  true, flag `agentUnused` when any of:
  - `stage.stage` is `code` and `stage.agent_used !== args.agent` (also covers a
    reply with no `agent_used`);
  - `stage.dispatched` is false;
  - `stage.warnings` has a string starting `agent <name> ` (CFactory's "ignored:
    the code stage already completed").

  The outcome is unchanged (work may really have started, so the budget stays
  spent). The detail says so: "A build started, but CFactory did not confirm
  Codex. Check the board.", adding "It reports claude." only when `agent_used`
  is one of the three known values. When nothing started: "Nothing new was
  started, so Codex was not used."
- A plan stage dispatched by `run_card` is not flagged: CFactory holds the agent
  on the queued code stage.
- A refusal (422 `agent_unavailable`) and `invalid_agent` already come back as
  `failed` with the upstream reason, and the spoken sentence already includes
  it. No code, only tests.

### 6. Hearing the request

- `core/src/brains/claude-action-system-prompt.txt`: add that `agent` may be
  given when the request says which coding agent should do the work: `claude`,
  `codex` or `antigravity` ("Gemini" means `antigravity`; another name is passed
  as heard, lower case). Include it whatever the action, so the server can
  refuse it rather than drop it. A card title or description that only mentions
  an agent is not a choice. Line 7 changes to say `run_card` and `code_card`
  also take it.
- `core/src/call/hearing.js`: `ACTION` accepts an optional leading
  `use (claude|codex|gemini|antigravity) to `. "Build FCT-12 with Codex" matches
  already. `BARE_ACTION` is built from `ACTION.source` and follows.

### 7. Docs

In `docs/operator-guide.md`, beside elevated builds: the `build_agents` setting,
the need for a CFactory and AIFactory that take the argument, and:

- a queued code stage keeps an agent chosen earlier, and a later request that
  names none does not show it (CFactory's behaviour);
- after a plan-first "run", a refused or unused agent shows only on the CFactory
  board.

## Alternatives rejected

- **A separate action or field outside `args`.** Needs its own hashing,
  re-check and allowlist. `args` has all three.
- **A scope-wide agent list.** The intent asks for a per-project permission.
- **Let the prompt know the project's list.** Puts the permission in the model;
  the server check is needed anyway.
- **Drop an unlisted or unsupported agent and build anyway.** Breaks O2 and O3.
- **A config load error for `build_agents` without elevated builds.** Turning
  elevated builds off in an incident would stop RFactory from starting.
- **Parse the agent from the request text in code.** A second parser beside the
  brain, for the same words.
- **Refuse MCP agent keys that name an agent.** Safer by default, but the owner
  chose to allow it: page approval and the project list still decide.
- **Add `agent` to the history field filter in `core/src/rfactory-client.js`.**
  `effects.text`, which it keeps, names it.

## Risks

- **The brain drops the agent** (misheard "Codex", model error). The card then
  names no agent and approving it builds on the tier's model. The approver is the
  check: the card shows an agent only when one will be sent.
- **Captions spell the name differently** ("code x", "cloud"). The request is
  refused as unavailable, or the card names no agent. Other phrasings ("have
  Codex build FCT-12") are still not heard as a change.
- **`run_card` with planning owed** reports no agent result (accepted,
  documented).
- **Stored agent on a queued code stage** builds although the card names none
  (accepted, documented).
- **Upstream is on `dev` only.** On the deployed CFactory every agent request
  fails with "Nothing was sent", once the list is set. Without the list nothing
  changes.
- **A card can change between approval and send.** The `agentUnused` flag is the
  backstop.
- No host change. A rollback is a revert, or removing `build_agents`; an older
  RFactory rejects the scope file while the key is present, so remove the key
  before rolling the image back.

## Verification

All pre-merge checks use fake CFactory, brain and clock (`node --test`).

- O1: `core/test/hearing.test.js`: "use Codex to build FCT-12" and "build FCT-12
  with Codex" classify as `action`, spoken and captions. `web/test/actions.test.js`:
  for `run_card` and `code_card` and each of the three agents, the card text
  names it, the approval sends `agent`, and the hash differs between agents.
  `core/test/claude-cli.test.js`: an `agent` arg passes through `propose`. One
  manual run of the real action prompt with "Gemini" returns `antigravity`,
  typed and spoken phrasings.
- O2: `core/test/scope.test.js`: `build_agents` accepted; empty, duplicate,
  unknown or non-array rejected. `web/test/actions.test.js`: no list, elevated
  off, unlisted agent, unknown name and wrong action are each
  refused with their reason and nothing is sent; a list changed before approval
  expires the card; a request with no agent is unchanged. An MCP submission
  naming a listed agent becomes a pending action that needs page approval, and
  an unlisted one is refused.
- O3: `core/test/cfactory-write.test.js`: a tool schema without `agent` gives
  `agent-unsupported` and no `callTool`. A code reply with a different or missing
  `agent_used` is flagged. `web/test/actions.test.js`: the spoken sentence and
  history detail say so.
- O4: `core/test/cfactory-write.test.js`: 422 refusal reason and `invalid_agent`
  give `failed` with the text; `dispatched: false` and the "ignored" warning are
  flagged. `web/test/actions.test.js`: none of these says "work started" or
  "starts a build"; a card with no build left is refused at proposal.

A live check needs CFactory and AIFactory releases with the argument, plus the
scope and environment settings. It is not part of this merge.
