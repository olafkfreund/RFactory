---
status: approved
issue: 51
spec: spec/2026-12-24-51-agent-choice.md
tiers:
  1: "heavy — the new per-project permission (who may pick which agent)"
  2: "heavy — enforces that permission on words heard in a meeting"
  3: "standard — card text the approver reads, with regression tests"
  4: "heavy — decides what is sent to a deployed CFactory and whether a paid build is reported truthfully"
  5: "heavy — approval, re-check and MCP agent keys: security"
  6: "light — one key added to an output filter, with an existing check"
  7: "standard — action prompt and hearing pattern, with tests"
  8: "light — documentation"
  9: "light — graph rebuild and full test run"
files:
  - plan/2026-12-24-51-agent-choice.md
  - core/src/scope.js
  - core/src/actions/allowlist.js
  - core/src/actions/effects.js
  - core/src/sinks/cfactory-write.js
  - core/src/brains/claude-action-system-prompt.txt
  - core/src/call/hearing.js
  - web/actions.js
  - web/agent-tools.js
  - docs/operator-guide.md
  - core/test/scope.test.js
  - core/test/actions.test.js
  - core/test/cfactory-write.test.js
  - core/test/claude-cli.test.js
  - core/test/hearing.test.js
  - web/test/actions.test.js
  - web/test/agents.test.js
  - graphify-out/**        # rebuilt after the code change
dependencies: []
reviewers:
  - agy-plan   # plan reviewer; Codex is out of quota until 2026-12-27
  - agy-diff   # diff reviewer; a provider other than the implementer
---

# Plan: choose the coding agent for a build from the call

## Approved decisions

- `agent` is an optional argument of `run_card` and `code_card` only. It travels
  in `args`, so the approval hash (the whole payload, `args` and `effects`
  included) covers it. No new action, tool or dependency.
- Values: `claude`, `codex`, `antigravity`; shown as "Claude", "Codex",
  "Antigravity (Gemini)". "Gemini" means `antigravity`. Every named agent,
  `claude` included, must be on the project's list.
- Offered only while `elevated_builds_enabled` is true and the project lists
  `build_agents`. Approval, the `branch-write` grant and the approval-time
  re-check are unchanged.
- MCP agent keys that may propose actions may name an agent (owner,
  2026-12-24). The project list, grant rules and page approval apply unchanged.
- Never send `agent` to a CFactory whose tool schema does not list it. An unused
  or unconfirmed agent is said, never reported as a plain "work started".
- A queued code stage keeps an agent chosen earlier (CFactory's behaviour). After
  a plan-first "run", a refused or unused agent shows only on the CFactory board.
  Both are documented, not handled.
- A request that names no agent behaves exactly as today.

One tightening of the approved spec (plan review): the unused-agent check fails
closed. The spec compares `agent_used` only when the reply's stage is `code`;
this plan compares it on every dispatched reply except a `run_card` plan stage.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 "Build FCT-12 with Codex", spoken or typed, gives a card naming Codex, and approving it asks CFactory for a Codex build; the same for "run", Claude and Gemini | tests of steps 3, 5 and 7, and the manual prompt check of step 7 | pre-merge |
| O2 No choice until the operator lists agents and only with elevated builds on; an unlisted agent is refused with a plain reason and nothing is sent; no agent behaves as today | tests of steps 1, 2 and 5 | pre-merge |
| O3 A CFactory that cannot take an agent gets nothing and the person is told; no silent build on another agent | tests of steps 4 and 5 | pre-merge |
| O4 A refused or unused agent is said, not reported as a plain "work started" | tests of steps 4 and 5 | pre-merge |

## Before step 1

Line numbers below are from `origin/main` at `4cf9efe` (with #188,
`delete_card`). The manager merges `origin/main` into this branch first. Check:
`git merge-base --is-ancestor 4cf9efe HEAD`.

The manager also makes `web/node_modules/@rfactory/core` resolve to this
worktree's `core`: `readlink -f web/node_modules/@rfactory/core` must print
`<worktree>/core`. Otherwise web tests run the main checkout's core and prove
nothing. Never run `npm install` or `npm ci`: `node_modules` are symlinks into
the main checkout.

In every heavy step, write the tests first, run the step's command, record the
failure as `- <n> red:` in Evidence, then change the code.

## Steps

1. `core/src/scope.js`:286-296: add `build_agents` to the strict project key list
   (line 291). Require, when present, a non-empty array of unique values from
   `claude`, `codex`, `antigravity`; anything else throws `invalid-projects`. Do
   not require elevated builds at load time. Tests in `core/test/scope.test.js`
   (near lines 670-681): accepted; empty, duplicate, unknown and non-array
   rejected; accepted with elevated builds off.
   → verify by `cd core && node --test test/scope.test.js`
   Deps: none
   Traps: the project key list is strict; a key missing from it stops start-up.
   Skills: none

2. `core/src/actions/allowlist.js`:11: add `agent` to `FIELDS.run_card` and
   `FIELDS.code_card`. In `validate` (line 42) take `projectId` as a new option.
   When `proposal.args` has its own `agent`, refuse with `{ ok: false, reason }`:
   - action not `run_card` or `code_card`: "Only a build or a run can choose a
     coding agent." This check goes before `hasAllowedFields` (line 44), so it is
     not the generic refusal. Guard it against a non-object proposal or args.
   - `scope.elevated_builds_enabled !== true`, or the project
     `scope.projects.allow` entry with `id === projectId` has no `build_agents`:
     "Choosing a coding agent is not turned on for this project."
   - value not in that list: "<Name> is not available for this project." for the
     three known values, else "That coding agent is not available for this
     project." (never echo an unknown value).
   The returned `payload.args` keeps `agent`. Define the one map of value to
   display name here and export it (`AGENT_NAMES`). Every lookup of a value in
   it, here and in steps 3 and 4, is `typeof value === 'string' &&
   Object.hasOwn(AGENT_NAMES, value)`, so `toString`, `constructor` and
   `__proto__` count as unknown. Test each of the three here: the generic
   refusal, with nothing echoed. Tests in
   `core/test/actions.test.js`: each refusal, each allowed value on both actions,
   no `projectId`, and a proposal without `agent` unchanged.
   → verify by `cd core && node --test test/actions.test.js`
   Deps: 1
   Traps: `hasAllowedFields` is also called by `submitAgent`; `delete_card`
   stays `card_key` only.
   Skills: none

3. `core/src/actions/effects.js`:75-77: when `args.agent` is set and `stages`
   includes `code`, name it in the work sentence: "This starts a build in
   AIFactory with Codex." and, for `run_card`, "This starts planning, then a
   build with Antigravity (Gemini), then tests." Without `agent` the text is
   byte for byte as today. Require `AGENT_NAMES` from `allowlist.js` (it
   does not require `effects.js`, so there is no cycle). Tests in `core/test/actions.test.js`.
   → verify by `cd core && node --test test/actions.test.js`
   Deps: 2
   Traps: the approval re-check compares `deriveEffects` output, so the text
   must be derived from `action`, `args` and the card only.
   Skills: none

4. `core/src/sinks/cfactory-write.js`:
   - In `apply`, beside the `descriptionWrite` branch (line 176): when
     `args.agent` is set, `listTools`, and unless
     `inputSchema.properties.agent.type` of `TOOLS[action]` is or includes
     `string`, return `{ outcome: 'failed', reason: 'agent-unsupported', detail:
     'This CFactory cannot choose a coding agent. Nothing was sent.', card: null
     }`. Check the deadline after `listTools` as the other branches do. The
     binding and grant checks (lines 190-195) stay last, just before the send.
   - In the `STAGES` branch of `classify` (lines 245-253): with `args.agent` set
     and `stage.ok` true, return `agentUnused: true` when any of:
     `stage.dispatched && !(action === 'run_card' && stage.stage === 'plan') &&
     stage.agent_used !== args.agent` (a missing `agent_used`, and a missing or
     unexpected `stage.stage`, included); `stage.dispatched` false; `stage.warnings` has a
     string starting `agent ${args.agent} `. The outcome is unchanged. The detail
     is, when dispatched and `stage.stage === 'code'`, "A build started, but
     CFactory did not confirm Codex. Check the board."; for any other dispatched
     stage, "CFactory did not confirm Codex. Check the board." Add " It reports
     claude." only when `agent_used` is one of the three known values
     (`Object.hasOwn`, as in step 2). When not dispatched, "Nothing new was
     started, so Codex was not used."
   - A `run_card` plan stage that is dispatched, with no such warning, is not
     flagged.
   - 422 `agent_unavailable` and `invalid_agent` already come back `failed` with
     the upstream reason: tests only.
   Tests in `core/test/cfactory-write.test.js` (`setup` at line 85 takes
   `listTools`): schema without `agent` gives `agent-unsupported` and no
   `callTool`; `agent` is sent; matching `agent_used` not flagged; different and
   missing flagged; a dispatched `code_card` reply with no or an unknown
   `stage.stage` flagged; a `run_card` reply that dispatches `test` with no
   warning flagged; `agent_used` of `constructor`, `toString` or `__proto__`
   flagged and not echoed; not dispatched flagged; "ignored" warning flagged;
   `run_card` plan stage not flagged; 422 reason and `invalid_agent` give `failed` with the text.
   → verify by `cd core && node --test test/cfactory-write.test.js`
   Deps: 2
   Traps: CFactory's reply text is untrusted: only known agent values go into the
   detail. `cfactory_delete_card` handling from #188 stays as it is.
   Skills: none

5. `web/actions.js`:
   - `submit` (line 378; `validate` call at 389): pass
     `projectId: target?.binding?.projectId ?? target?.projectId`.
   - After `deriveEffects` (line 470): with `args.agent`, reply 409 "There is no
     new build on <card_key> to choose an agent for." when `effects.stages` has
     no `code`, or `before?.stage_runs?.code?.status === 'dispatched'`.
   - Approval re-check (`validate` at line 738): pass
     `projectId: entry.binding?.projectId ?? entry.project_id`.
   - Line 741 sets a failed re-check to `expired` only for a description and
     `refused` otherwise. Make the condition
     `entry.payload.args.description || entry.payload.args.agent ? 'expired' :
     'refused'`, so a card with an agent that no longer passes the re-check
     expires.
   - Spoken sentence (lines 828-838): when `result?.agentUnused`, the sentence is
     `detail`, replacing "starts ..." and "already finished".
   - `submitAgent` (lines 356-376) needs no change: it goes through `submit`.
     Its `delete_card` refusal at line 361 stays.
   Tests in `web/test/actions.test.js` (fake brain, writer and clock): for both
   actions and all three agents, the card text names the agent, approval passes
   `args.agent` to the writer and the hashes differ between agents; no list,
   elevated off, unlisted, unknown and wrong action refused with their reason and
   nothing sent; an agent removed from `build_agents` before approval, for
   `code_card` and for `run_card`, leaves the action `expired` (not `refused`),
   replies 409 "This action has expired." and calls no writer; a done or
   dispatched code stage refused at proposal; no `branch-write` grant still
   refused; `agentUnused` gives the detail as sentence and history detail, with
   no "work started" or "starts a build"; `agent-unsupported` and a 422 failure
   are spoken; no agent unchanged.
   In `web/test/agents.test.js` (near line 220): an MCP proposal naming a listed
   agent becomes a pending action that needs page approval; an unlisted one, and
   one without a grant, are refused.
   → verify by `cd web && node --test test/actions.test.js test/agents.test.js`
   Deps: 2, 3, 4
   Traps: check the core symlink (see "Before step 1") before trusting a result.
   `projectId` must come from the call's binding, never from the proposal.
   Skills: none

6. `web/agent-tools.js`:11: add `agent: scalar` to `action.args`, so an MCP agent
   sees it on what is pending. `propose_action`'s input schema does not change.
   Do not change the filter in `core/src/rfactory-client.js`: `effects.text`,
   which it keeps, names the agent. Extend the step 5 MCP test to read it back.
   → verify by `cd web && node --test test/agents.test.js test/agent-tools.test.js`
   Deps: 5
   Traps: the filter drops unlisted keys silently.
   Skills: none

7. `core/src/brains/claude-action-system-prompt.txt`: line 7 becomes "run_card,
   code_card: card_key, and optionally agent. plan_card, test_card: card_key
   only." Add that `agent` is given only when the request says which coding agent
   should do the work: `claude`, `codex` or `antigravity` ("Gemini" means
   `antigravity`; another name is passed as heard, lower case); include it
   whatever the action, so the server can refuse it rather than drop it, as the
   one exception to "never supply extra arguments" (line 10); a card title or
   description that only mentions an agent is not a choice.
   `core/src/call/hearing.js`:16: `ACTION` accepts an optional
   `(?:use\s+(?:claude|codex|gemini|antigravity)\s+to\s+)?` immediately before
   the verb group; `BARE_ACTION` (line 22) follows from `ACTION.source`.
   Tests: `core/test/hearing.test.js`: "use Codex to build FCT-12" and "build
   FCT-12 with Codex" are `action`, spoken and captions; "should we use Codex to
   build it?" is not. `core/test/claude-cli.test.js` (near line 113): an `agent`
   arg passes through `propose`.
   Manual check, once: run the real action prompt with a two-card snapshot on
   "Build FCT-12 with Codex", "use Gemini to build FCT-12", "run FCT-12 with
   Claude" and "add a card titled Codex support"; expect `codex`, `antigravity`,
   `claude` and no `agent`. Record the replies in Evidence.
   → verify by `cd core && node --test test/hearing.test.js test/claude-cli.test.js`
   Deps: none
   Traps: keep the `stand-up` lookahead and #188's delete verbs in `ACTION`.
   Skills: none

8. `docs/operator-guide.md`, after line 57 (elevated builds): the
   `build_agents` setting and its values; that CFactory and AIFactory must take
   the argument; that MCP agent keys may name an agent; that a queued code stage
   keeps an earlier agent; that after a plan-first "run" a refused or unused
   agent shows only on the CFactory board; and the rollback rule below.
   → verify by `grep -n build_agents docs/operator-guide.md`
   Deps: 5
   Traps: none
   Skills: none

9. Run `graphify update .`, then the full suites.
   → verify by `cd core && node --test` and `cd web && node --test`
   Deps: 1-8
   Traps: a large `graphify-out` diff is expected.
   Skills: none

## Post-merge

Live use needs all of these; without them the feature stays off or refuses with
"Nothing was sent". None is part of this merge.

1. CFactory deployed with the `agent` argument (release `dev` to `main`, bump
   gitops; the pin read on 2026-12-24 was `sha-9702924`, without it).
2. AIFactory deployed with it (pin then `sha-fbb4579`, without #2401), and the
   `codex` and `antigravity` logins confirmed to reach a build.
3. RFactory deployed with this change, `elevated_builds_enabled: true` and
   `RFACTORY_ELEVATED_BUILDS=on`.
4. `build_agents` set on the project in the scope file.
5. One live "build <card> with Codex": the card names Codex, the reply flags
   nothing, and CFactory shows Codex.

Rollback rule: remove `build_agents` from the scope file before rolling the
RFactory image back.

## Tests

`cd core && node --test` and `cd web && node --test`: all pass, with fake
CFactory, brain and clock.

## Rollback

Remove `build_agents` from the scope file first (an older image rejects the
unknown key and will not start), then revert the merge or roll the image back.
Removing the key alone also turns the choice off.

## Deviations

- Step 4: " It reports <agent>." is left out when CFactory reports the requested agent and also a warning about it; "did not confirm Codex ... It reports codex." would contradict itself.
- Step 2: `toString`, `constructor` and `__proto__` get "That coding agent is not available for this project."; nothing is echoed.

- Step 5: `checkBeforeSend` also re-checks the lifetime of a proposal that names an agent, because tool discovery now runs before its send (agy-diff r1 F1).

## Evidence

- 1 red: `cd core && node --test test/scope.test.js` → 65 pass, 1 fail
- 1: `cd core && node --test test/scope.test.js` → 66 pass, 0 fail
- 2 red: `cd core && node --test test/actions.test.js` → 73 pass, 3 fail
- 2: `cd core && node --test test/actions.test.js` → 76 pass, 0 fail
- 3: `cd core && node --test test/actions.test.js` → 77 pass, 0 fail
- 4 red: `cd core && node --test test/cfactory-write.test.js` → 41 pass, 2 fail
- 4: `cd core && node --test test/cfactory-write.test.js` → 43 pass, 0 fail
- 5 red: `cd web && node --test test/actions.test.js test/agents.test.js` → 218 pass, 6 fail
- 5: `cd web && node --test test/actions.test.js test/agents.test.js` → 224 pass, 0 fail
- 5 red: `cd web && node --test --test-name-pattern='chosen agent expires' test/actions.test.js` → 0 pass, 1 fail (sent after expiry)
- 5: `cd web && node --test test/actions.test.js test/agents.test.js` → 225 pass, 0 fail
- 6: `cd web && node --test test/agents.test.js test/agent-tools.test.js` → 57 pass, 0 fail (the added read-back failed before the filter change)
- 7: `cd core && node --test test/hearing.test.js test/claude-cli.test.js` → 86 pass, 0 fail
- 7: `node prompt-check.js` (session scratchpad; real action prompt, cards FCT-12 and FCT-13) → "Build FCT-12 with Codex": code_card agent codex; "use Gemini to build FCT-12": code_card agent antigravity; "run FCT-12 with Claude": run_card agent claude; "add a card titled Codex support": create_card, title "Codex support", no agent
- 8: `grep -c build_agents docs/operator-guide.md` → 1
- 9: `cd core && node --test` → 787 tests, 786 pass, 0 fail
- 9: `cd web && node --test` → 990 tests, 988 pass, 0 fail
- O1: `cd web && node --test test/actions.test.js` → card names the agent and approval sends it, for run_card and code_card with all three agents; typed/spoken wake and the prompt check under 7
- O2: `cd core && node --test` and `cd web && node --test` → no list, elevated off, unlisted and unknown agents refused with nothing sent; no agent unchanged
- O3: `cd core && node --test test/cfactory-write.test.js` → a tool schema without `agent` gives agent-unsupported and no call
- O4: `cd web && node --test test/actions.test.js` → an unused or refused agent is spoken and recorded, with no "work started"

## Review triage

- agy-plan r1: 3 findings
- agy-plan r1 F1 [blocker] A failed approval re-check gives 'refused', not 'expired', for code_card and run_card (web/actions.js:741) => fixed (step 5: condition at line 741 and its test)
- agy-plan r1 F2 The agent_used check runs only when stage.stage is 'code', so it can fail open => fixed (step 4: fails closed except a run_card plan stage; noted as a tightening under Approved decisions)
- agy-plan r1 F3 Prototype keys could match in an AGENT_NAMES lookup => fixed (step 2: Object.hasOwn lookup and tests; step 4 test)
- agy-diff r1: 1 findings
- agy-diff r1 F1 A spoken proposal that names an agent can expire during tool discovery and still be sent => fixed (web/actions.js)
