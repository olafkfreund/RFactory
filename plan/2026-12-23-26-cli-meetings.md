---
status: approved
issue: 26
coders:
  1: codex # independent (Deps: none, passes its own check alone); the owner asked for Codex and agy to implement (2026-12-23)
tiers:
  1: "standard — one new read-only command (a client case, a usage line, a field allowlist) with a new regression test file; no server, auth or deploy change"
  2: "light — runs the existing core and web suites and graphify update, changes no source"
reviewers:
  - codex # Plan reviewer (agent-team on): checks the slice choice, the allowlist and the overlap with PR #107 before any code.
  - agy (diff) # Diff reviewer, fresh read-only: Codex implements step 1, so the other provider reviews.
files:
  - plan/2026-12-23-26-cli-meetings.md
  - core/bin/rfactory.js
  - core/src/rfactory-client.js
  - core/test/rfactory-meetings.test.js
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: `rfactory meetings`, list a project's recent calls from the CLI

## Why

Issue #26 asks the CLI to "list calls". Slice A (PR #83) can show only the running call (`status`, `heard`). Its spec deferred "slice D: call history / listing past calls" because calls were discarded when they ended. Since then the server keeps a meeting workspace per call and lists them at `GET /api/meetings?project=<id>` (`web/server.js:127-136`), but the CLI has no command for it.

The other open parts of #26 cannot be coded now:

- Slice B (approve, reject, stop) is PR #107. It waits on the owner: a Keycloak `rfactory-cli` client and a live sign-in. It also conflicts with main today and needs a rebase by the lead.
- Slice C (start an investigation or propose an action) needs new person-facing write routes. Those must use the CLI decision guard that #107 adds, so C comes after #107.
- Unattended token refresh cannot be checked until the live sign-in works.

## Proposed outcome

- **O1.** `rfactory meetings --project <id-or-slug>` prints the project's recent calls (at most 20, newest first, the running one included), each with only `id`, `state`, `started_at` and `ended_at`, as text or with `--json`.
- **O2.** The command prints nothing else the server sends and never prints the session token. Text output has terminal control characters stripped; `--json` output carries no raw control byte (JSON escapes them, as for the other commands). When the server answers 404 (no meeting workspace for the project, or no access) it exits 4 with empty stdout, and stderr names `meeting-unavailable`.
- **O3.** The command changes nothing on the server and adds no route: every request it sends is a `GET` (config, the project lookup, then one `GET /api/meetings`) with the signed-in person's own access.

## Design

**Chosen.** One scoped read command, `meetings`, that follows the existing `actions` / `shares` / `investigations` path in `core/src/rfactory-client.js` `run()`: resolve the project (id first, then slug), `GET api/meetings?project=<id>`, and project the answer to `{ meetings: [{ id, state, started_at, ended_at }] }` through the existing `fields()` allowlist. A missing or non-array `meetings` is exit 1 ("Invalid server response"). The server's order is kept. The existing 404 handling gives exit 4; `meeting-unavailable` is added to `refusalReasons` so the message names the reason.

Left out on purpose: `href` and `active_href` (page paths, no use in a terminal; the `state` field already marks the running call), and the per-meeting detail route `GET /api/meetings/<id>` (it carries the recap Markdown and outcomes; see open question 1).

**Suggestions asked for (one agent-mcp batch, 2026-12-23, read-only).** The candidate put to both was `rfactory notes` (list note sets, print an approved set's Markdown).

- Codex (run `1955c150`): recommended `rfactory meetings` instead. It answers "list calls" directly with one scoped GET and JSON only. `notes` is a separate feature with a wider privacy surface (note text, approver identity, proposals, draft Markdown, approval hashes, Confluence recovery data) and a non-JSON download. It also said: leave the positional-argument block alone because #107 rewrites it, put the help line away from #107's lines, keep a 404 a refusal with no fallback to notes, and do not wait for #107. Tests named: usage errors before any network access, id and slug resolution, order and `ended_at: null`, empty list, malformed list, private fields and control characters dropped, 401/403 exit 3, 404 exit 4.
- agy (run `16a39859`): recommended `rfactory notes`, because it works for projects without meeting workspaces and covers notes during a call, with `meetings` as "a clean JSON-only follow-up". It listed the approver-only fields a notes allowlist must drop, and the way to keep the diff additive: do not touch `request()`, add the case at the end of the switch, add the usage text on its own line, and add tests without rearranging existing ones.

**Taken.** Codex's slice: it is the smaller one, it needs no positional argument (so it stays out of the block #107 rewrites) and no Markdown download. From both: every Codex test case, and agy's additive-diff rules. Not taken now: agy's `notes` slice. It is recorded as open question 1, because its allowlist and download handling need their own plan.

**Overlap with PR #107 (checked against `origin/feat/2026-12-12-26-cli-approvals`).** #107 edits `core/bin/rfactory.js` (adds `DECISIONS` after line 7, usage lines before the `join` line, and rewrites the argument check at lines 26-37), `core/src/rfactory-client.js` (`request()`, the `run()` signature, and decision cases before `standup`) and `core/test/rfactory.test.js`. Both branches also regenerate the `graphify-out` files; the later one reruns `graphify update .`. This plan:

- adds `'meetings'` to the `SCOPED` set on `core/bin/rfactory.js:7` and to the scoped usage line on `:11`. The line-7 edit touches the line #107 inserts after, so #107's rebase may show one one-line conflict there; the resolution is to keep both lines. No other line of the argument check changes;
- adds one `case` to the `actions`/`shares`/`investigations` group in `run()` and one word to `refusalReasons`, both away from #107's hunks;
- puts its tests in a new file, so `core/test/rfactory.test.js` is not touched.

**Alternatives rejected.**

- `rfactory notes` first: wider privacy surface and a text download; see above.
- Appending the tests to `core/test/rfactory.test.js`: that file already conflicts between #107 and main, and the new cases need a different `app()` (a meetings store and workspace members). A new file costs about 60 lines of repeated harness.
- Waiting for #107: nothing in this command depends on it, and its owner steps have no date.
- Schedules (`GET /api/call/schedules`) and grants (`GET /api/call/grant`): planned slots and pairing state, not "which calls ran".

**Risks.**

- A project without meeting workspaces (`scope.meeting_workspaces.members`, `web/meetings.js:177-180`) gets exit 4 with `meeting-unavailable`, not an empty list. That is the server's rule (`web/server.js:129`); the usage text does not promise more.
- The CLI's sign-in has still never run against the live Keycloak (owner-blocked, with #107). The tests use the same mock proxy as slice A's, so the live check stays post-merge.
- Meeting records hold no names or text in this list (`web/server.js:132-135`); the allowlist guards against later additions to the route.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 `rfactory meetings --project <id-or-slug>` prints the recent calls with only id, state, started_at and ended_at | `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js` passes the listing cases (id and slug, order, `ended_at: null`, the newest 20 of 21, empty list, text and `--json`) | pre-merge |
| O2 nothing else is printed, the token never appears, text output has no control characters and `--json` no raw control byte, and a 404 is exit 4 with empty stdout and `meeting-unavailable` on stderr | the same test file passes the allowlist, control-character, token, 401/403 and 404 cases | pre-merge |
| O3 only GETs, no server change | `git diff --stat origin/main -- web deploy bot` prints nothing, and the test asserts the whole request sequence of each run: every method is `GET`, and `/api/meetings` is requested once | pre-merge |

## Steps

1. `core/src/rfactory-client.js`, `core/bin/rfactory.js`, `core/test/rfactory-meetings.test.js` (new): add the `meetings` command.
   - `core/src/rfactory-client.js:124-125`: add `'meeting-unavailable'` to `refusalReasons`.
   - `core/src/rfactory-client.js:47-58` (the allowlists): add `const meeting = fields('id state started_at ended_at');`.
   - `core/src/rfactory-client.js:257-260`: add a `case 'meetings'` next to the three list cases: `const { meetings } = await request('api/meetings', { query });` then exit 1 (`failure(1, 'Invalid server response.')`) unless `meetings` is an array, and return `{ meetings: list(meeting)(meetings) }`. Do not change `request()`.
   - `core/bin/rfactory.js:7`: add `'meetings'` to `SCOPED`. `:11`: add `meetings` to the scoped usage line. Change nothing in `argumentsFor()` below line 14: the existing checks already refuse a positional argument, `--listen` and a missing project for a scoped command. `main()` needs no change (the default `human()` output).
   - `core/test/rfactory-meetings.test.js`: a real `createApp(...)` (`web/server.js:91`) with `meetings: createMeetings({ dir: <temp dir> })` (`web/meetings.js:13`) and `scope: { projects: { allow: [alpha, beta] }, source: { repository_id: 1 }, meeting_workspaces: { members: { [PROJECT]: [EMAIL] } } }`, behind a mock proxy that checks the bearer token and sets `X-Forwarded-Email`, and a CLI run against a temporary session file, the way `core/test/rfactory.test.js:29-152` does it. Cases:
     1. `meetings` with no project, with an extra positional and with `--listen audio` each exit 2 and send no request.
     2. With the project id and with the slug, exactly one authenticated `GET /api/meetings?project=<canonical id>` is sent. Assert the full recorded request sequence of each run (config, projects, the slug lookup when used, meetings): every method is `GET`.
     3. One ended and one active record come back newest first; the active one has `ended_at: null` in `--json` and state `in-call`; the text output lists the same four fields. The list route drops an active record unless `call.meetingState(id)` is truthy (`web/server.js:104`, `:130`), so pass `createApp` a `call` stub whose `meetingState` returns `{ state: 'in-call' }` for the active id. Give the records distinct start times through `createMeetings({ dir, now })`'s clock. Also seed 21 ended records and assert that exactly the newest 20 come back in order.
     4. No records: `{"meetings":[]}` and exit 0.
     5. A stub server answering `{ meetings: 'x' }`, and one answering `{}`: exit 1, empty stdout.
     6. A stub server (it answers config and projects normally, then the meetings reply) that adds `href`, `recap: { markdown: 'secret' }`, a nested object as one record's `state`, an ESC/OSC sequence in an `id` and the session token inside an allowlisted string (`started_at`): neither output has `href`, `recap`, `secret` or the token (`[redacted]` instead); the nested `state` is dropped; text output has no control character and `--json` stdout has no raw control byte.
     7. The other project (no workspace members): exit 4, empty stdout, stderr names `meeting-unavailable`, and no second request follows.
     8. The proxy answering 401, and 403: exit 3.
   → verify by `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js core/test/rfactory.test.js` (all pass; the 14 existing CLI tests stay green).
   Deps: none
   Traps: the worktree has no `node_modules`; use the `NODE_PATH` above and symlink nothing. With it, `web/server.js` loads `@rfactory/core` from the main checkout, which is fine here because only the CLI files change. Run `graphify query "<question>"` before grepping or reading source. Do not edit `core/test/rfactory.test.js`, `request()`, or `argumentsFor()` below line 14 (PR #107 changes them). Meeting ids must be UUIDs (`web/meetings.js:86`). Use a synthetic token and email. Never stage, commit or push.
   Skills: none

2. No source change: run the whole suites and refresh the graph → verify by `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/*.test.js web/test/*.test.js` (0 failed), then `graphify update .`, then `git diff --stat origin/main -- web deploy bot` (prints nothing).
   Deps: 1
   Traps: a large `graphify-out/graph.json` diff is expected.
   Skills: none

## Post-merge

1. Lead: nothing to deploy. The CLI runs on the person's machine from `core/`; no image, pod or gitops change.
2. Lead, when the owner has made the Keycloak `rfactory-cli` client (the same blocker as PR #107 step 1): after `rfactory login`, run `rfactory meetings --project <slug>` against production and compare with the page's meeting list.
3. Lead: when rebasing PR #107, keep both lines if `core/bin/rfactory.js:7-8` conflicts (`SCOPED` with `'meetings'`, and `DECISIONS`).

## Tests

- `NODE_PATH=… node --test core/test/rfactory-meetings.test.js` → all cases of step 1 pass.
- `NODE_PATH=… node --test core/test/*.test.js web/test/*.test.js` → 0 failed.

## Rollback

Revert the merge commit. Nothing is deployed and no data changes.

## Open questions

1. Should `rfactory notes` (agy's recommendation) and a per-meeting detail command follow? **Recommended: yes, as the next slice with its own plan**, after this one, because it needs a notes allowlist that drops the approver-only fields and a checked Markdown download.
2. Should the list show the page link (`href`)? **Recommended: no.** It is a relative path; a person who wants the page already has the project page.

## Deviations

- Step 2: the full-suite check does not reach "0 failed" in this worktree. It has no `node_modules`, and with the `NODE_PATH` from the traps 25 tests fail (among them the `rfactory-standup` CLI tests, MCP child timeouts and the browser tests). The same 25 fail, by name, with step 1's files put back to `origin/main`, so the change adds no failure. The lead or CI runs the full suite in a checkout with `node_modules`.
- Review: agy got the reviewer contract as `.review/reviewer-contract.md` to read first, not pasted into the prompt (agy takes its inputs from `.review/`). The patch was made from the working tree, because nothing is committed.

## Evidence

- 1: `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js core/test/rfactory.test.js` → tests 22, pass 22, fail 0 (8 new, 14 existing; run by the manager after Codex's run 399cc11b)
- 1: `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js` with the client case returning the unfiltered list → pass 6, fail 2 (the allowlist and the list tests catch it; the change was restored)
- 2: `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/*.test.js web/test/*.test.js` → tests 1411, pass 1385, fail 25; with step 1's files at origin/main: tests 1403, pass 1377, fail 25, the same failing names (see Deviations)
- 2: `graphify update .` → Code graph updated.
- O1: `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js` → pass 8, fail 0 (id and slug, order, `ended_at: null`, newest 20 of 21, empty list, text and `--json`)
- O2: `NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules node --test core/test/rfactory-meetings.test.js` → pass 8, fail 0 (allowlist, token, control characters, 401/403 exit 3, 404 exit 4 with `meeting-unavailable`)
- O3: `git diff --stat origin/main -- web deploy bot` → no output; the test asserts every request of each run is a `GET` and `/api/meetings` is requested once

## Review triage

- codex r1: 4 findings
- codex r1 F1 [blocker] test case 3 loses the active meeting: the list route drops an active record unless `call.meetingState(id)` is truthy (`web/server.js:104`, `:130`) => fixed (plan/2026-12-23-26-cli-meetings.md: case 3 now names the `call.meetingState` stub and the store clock)
- codex r1 F2 [blocker] O2 promised more than its check proves: JSON escapes control characters, not strips them; "no output" on 404 contradicted the stderr reason; the token must sit in an allowlisted field => fixed (plan/2026-12-23-26-cli-meetings.md: O2, its Done-when row and case 6 reworded)
- codex r1 F3 O1 and O3 need stronger checks: seed 21 records for the cap of 20; assert the whole request sequence, not only `/api/meetings` => fixed (plan/2026-12-23-26-cli-meetings.md: O3, Done-when rows, cases 2 and 3)
- codex r1 F4 the PR #107 overlap description was partly wrong (usage lines go before `join`; the client change is the `run()` signature and decision cases, not the `leave` branch; both regenerate `graphify-out`) => fixed (plan/2026-12-23-26-cli-meetings.md: overlap paragraph)
- agy-diff r1: 1 finding
- agy-diff r1 F1 `## Evidence` was empty when the diff was reviewed (verdict READY; low) => fixed (plan/2026-12-23-26-cli-meetings.md)
