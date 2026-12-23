---
status: approved
issue: 27
spec: spec/2026-12-23-27-agent-meetings.md
coders:
  1: codex # heavy (agent authorization) and the wave brief names another provider
  2: codex # heavy, same session as step 1; keeps agy free to review a diff it did not write
tiers:
  1: "heavy — widens what a scope file and the secrets bootstrap accept for an agent key (security)"
  2: "heavy — new data read on the agent listener (security)"
  3: "light — README text only"
reviewers:
  - codex # plan review: checks the authorization boundary before any code
  - agy (diff) # diff review, fresh and read-only; Codex implements, so the other provider reviews
files:
  - intent/2026-12-23-27-agent-meetings.md
  - spec/2026-12-23-27-agent-meetings.md
  - plan/2026-12-23-27-agent-meetings.md
  - core/src/scope.js
  - core/test/scope.test.js
  - web/meetings.js
  - web/server.js
  - web/agent-tools.js
  - web/test/agent-tools.test.js
  - web/test/agents.test.js
  - web/test/server.test.js
  - deploy/k8s/bootstrap-secrets.sh
  - deploy/k8s/bootstrap-secrets.test.sh
  - README.md
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: MCP `meetings`, list a project's recent calls

A read-only MCP tool `meetings { project }` returns at most 20 calls with only
`id`, `state`, `started_at`, `ended_at`. It is off unless the scope file has
`"meetings": true` on that agent and `meeting_workspaces` covers the project. It
shares one list function with the page route. No recap, outcomes or transcript.

## Design

Full design: the spec. Suggestions asked for (2026-12-23, read-only):

- Codex (run `539ff753`): `meetings` is right, but a project key has no email and
  was never granted meeting access; recommended explicit opt-in, one shared list
  and live-state lookup, and no store query on a refused call. **Taken.** Not
  taken: per key and project opt-in (a per-key flag with the key's own project
  list does the same), and hiding the tool when no project is eligible.
- agy (run `8c3c73d9`): agreed with the slice with no scope change; tests for the
  refusals, the 20 cap and order, stale active records, field stripping and
  redaction. **Taken:** the tests. **Not taken:** no opt-in.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 an opted-in key lists a project's recent calls, four fields each | `web/test/agent-tools.test.js`, `web/test/agents.test.js` | pre-merge |
| O2 no other key or project gets the tool or data | the same files and `core/test/scope.test.js` | pre-merge |
| O3 page and CLI lists answer as before | `web/test/server.test.js`, `web/test/app.test.js`, `core/test/rfactory-meetings.test.js` | pre-merge |
| O4 production lists what the page shows | live MCP call with an opted-in read key | post-merge |

## Steps

Before any test: `npm ci` in `core/` and in `web/` (git-ignored, never commit).
Do not use `NODE_PATH`.

1. `core/src/scope.js:368-382`: allow an optional boolean `meetings` in an agent
   entry. Compare the other keys as today (`Object.keys(a).filter((k) => k !==
   'meetings')`), reject a present non-boolean with `invalid-agents`, and add
   `meetings: true` to the returned identity only when it is `true`. In the
   agents test of `core/test/scope.test.js` (about line 700): `true` loads and
   reaches `extras.agents` and `scope.agents`; `false` adds nothing; `"yes"`,
   `1`, `null` and an unknown field fail.
   `deploy/k8s/bootstrap-secrets.sh:99` compares the same four keys and would
   reject the field before writing the Secret: apply the same rule there
   (optional `meetings`, boolean only). In `deploy/k8s/bootstrap-secrets.test.sh`
   (fixtures about lines 175-216): absent, `true` and `false` pass; `"yes"`, `1`,
   `null` and an unknown field fail. Run the test script only, never the
   bootstrap script itself.
   → verify by `cd core && node --test test/scope.test.js` and
   `bash deploy/k8s/bootstrap-secrets.test.sh`. Red: the new cases on the
   unchanged `scope.js` (`invalid-agents`) and script (`invalid agent entry`)
   fail.
   Deps: none
   Traps: the key stays out of `scope.agents`; graphify query before grep or read.
   Skills: none
2. Shared list and tool.
   - `web/meetings.js`: export `listMeetings(meetings, projectId, liveState)`:
     `meetings.recent(projectId)`, drop `state === 'active'` records for which
     `liveState(id)` is falsy, map to `{ id, state, started_at, ended_at }`
     (ISO strings, `ended_at` null while running, active state is the live
     state or `joining`), and return `{ meetings, activeId }`.
   - `web/server.js:132-137`: use it with `(id) => call?.meetingState?.(id)`, add
     `href: meetingHref(id)` to each and `active_href` from `activeId`. Leave the
     `meetingAccess` check and `meetingAvailable` (still used at line 143) alone.
   - `web/server.js:853-860`: `composeAgents` takes `meetings`; when `meetings &&
     scope.meeting_workspaces`, pass `readMeetings(projectId)` to
     `createAgentTools`: `null` unless `Object.hasOwn(scope.meeting_workspaces.members,
     projectId)`, else the helper's `meetings`. Line 1008: pass `meetings`.
   - `web/agent-tools.js`: schema `meetings: { meetings: [{ id, state,
     started_at, ended_at }] }`; `canList = (agent) => !!(readMeetings &&
     agent?.meetings === true)`; push the tool (description ending with `NOTE`,
     required `project`, no extra properties) only when `canList`; accept the
     name only then; `permitted` is `['project']`; answer before the
     `reads.bind` branch, so CFactory is never asked; `null` →
     `fail('meeting-unavailable')`. Do not add it to `baseNames`.
   - Tests in `web/test/agent-tools.test.js`: not listed and `bad-request`
     without the flag, with `meetings: false`, and without a reader; with both,
     listed; project outside the key or allowlist → `project-not-allowed`,
     project without a workspace → `meeting-unavailable`, extra argument →
     `bad-request`; the reader is not called on a refusal other than
     `meeting-unavailable`; extra fields (`recap`, `outcomes`, `href`) are
     stripped; `ended_at: null` survives; a synthetic secret placed in an allowed
     field (`state`) by the test reader comes out redacted. The existing
     seven-tool test stays unchanged.
   - Test in `web/test/agents.test.js`: `composeAgents` with a real
     `createMeetings` store in a temp dir and a real MCP client: 21 ended
     records → 20, newest first; another project's record absent; active record
     absent without live state and present as `in-call` with it. Also a project
     that the key and the server allowlist both permit but
     `meeting_workspaces.members` omits: `meeting-unavailable`, and
     `meetings.recent` is never called for it.
   - `web/test/server.test.js:1952-1954`: keep, and assert the listed meeting
     still has `href` and the live `state`.
   → verify by `cd web && node --test test/agent-tools.test.js test/agents.test.js test/server.test.js test/app.test.js`
   and `cd core && node --test test/rfactory-meetings.test.js`. Red: the new
   "listed and returns calls" test on the unchanged sources fails.
   Deps: 1
   Traps: keep edits to the named lines (other teams edit `server.js`); a test
   asserts every description ends with `NOTE`.
   Skills: none
3. `README.md`, section "Agents (MCP)" (about line 253): after the seven-tools
   line, say that a key with `"meetings": true` also gets `meetings`, what it
   returns, that it needs `meeting_workspaces` for the project, that meeting
   membership does not apply to keys, and that an older image rejects the field.
   Then `graphify update .`.
   → verify by `grep -n '"meetings": true' README.md`
   Deps: 2
   Traps: none
   Skills: none

## Post-merge

1. Lead: release the web image through the factory-gitops bump as usual. Nothing
   changes for any agent until a key is opted in.
2. Owner: add `"meetings": true` to a read agent in `scope.cluster.json`, run
   `deploy/k8s/bootstrap-secrets.sh`, and confirm `meeting_workspaces` is
   configured there.
3. Owner or lead: call `meetings` over the port-forward and compare with the
   page's list (O4).

## Tests

The commands under steps 1 and 2; all pass. The timeout tests in
`core/test/github-web.test.js` are flaky on main and not part of this slice.

## Rollback

Remove `"meetings": true` from the scope file first, then revert the merge or
pin the previous image. An older image fails to start on the unknown field.

## Deviations

- `coders:` names Codex for steps 1 and 2; Codex run `84c5de3a` failed with
  `quota_exhausted`, so the manager (Claude Sonnet 5.6) implemented steps 1, 2
  and 3. agy still reviewed the diff, a provider other than the implementer.
- The red runs below were made on a scratch copy holding the unchanged sources
  and the new tests. The bootstrap script's `invalid agent entry` text was not
  seen: the test removes the temp file that captures it.

## Evidence

- 1: `cd core && node --test test/scope.test.js` → tests 62, pass 62, fail 0
- 1: `bash deploy/k8s/bootstrap-secrets.test.sh` → bootstrap-secrets tests passed, rc=0
- 1 red: `cd core && node --test test/scope.test.js` (unchanged `scope.js`) → tests 62, fail 1, `invalid-agents`
- 1 red: `bash deploy/k8s/bootstrap-secrets.test.sh` (unchanged script) → rc=2 at the first `meetings: true` case
- 2: `cd web && node --test test/agent-tools.test.js test/agents.test.js test/server.test.js test/app.test.js` → tests 246, pass 246, fail 0
- 2: `cd core && node --test test/rfactory-meetings.test.js` → tests 8, pass 8, fail 0
- 2 red: `cd web && node --test test/agent-tools.test.js test/agents.test.js` (unchanged sources) → tests 55, pass 51, fail 4
- 3: `grep -c '"meetings": true' README.md` → 1; `graphify update .` → graph rebuilt
- O1: `web/test/agent-tools.test.js`, `web/test/agents.test.js` → pass (step 2 command)
- O2: the same files and `core/test/scope.test.js` → pass (steps 1 and 2)
- O3: `web/test/server.test.js`, `web/test/app.test.js`, `core/test/rfactory-meetings.test.js` → pass (step 2 commands)

## Review triage

- codex r1: 3 findings
- codex r1 F1 [blocker] the secrets bootstrap rejects an agent entry with `meetings`, so O4 cannot be reached => fixed (plan/2026-12-23-27-agent-meetings.md, step 1)
- codex r1 F2 no test sends a permitted project without a workspace through the composed reader => fixed (plan/2026-12-23-27-agent-meetings.md, step 2)
- codex r1 F3 step 2 has no redaction check for `meetings` => fixed (plan/2026-12-23-27-agent-meetings.md, step 2)
- agy-diff r1: 0 findings
