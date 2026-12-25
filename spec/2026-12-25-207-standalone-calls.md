---
status: approved
issue: 207
intent: intent/2026-12-25-207-standalone-calls.md
---

# Spec: calls in standalone mode (first slice)

## Design

- **One source, one brain.** `source.kind: "github"` with `brain.kind: "claude-cli"`.
  `composeStandalone` (`web/server.js`) accepts `RFACTORY_CALLS=1` only for that
  pair, and then also refuses `writes_enabled`, `investigations_enabled`,
  `notes_enabled`, `agents` and `meeting_workspaces`. `shares_enabled`,
  `lookups_enabled` and `RFACTORY_DESKTOP=1` stay refused.
- **Same call path.** `main()` builds `createClaudeBrain`, the same TTS voices as
  the platform and `createCallManager`, leaving actions, desktop, shares,
  investigations, notes, record, grants, meetings and lookups at their `null`
  defaults, and passes `call` to the existing `createApp`.
- **Destination approval.** `rfactory-standup approve-destination` accepts
  github + claude-cli. The hash check before every turn is unchanged.
- **Approver start.** For a standalone source, `POST /api/call` needs the
  `approver` role and `sameOriginStrict`. The platform rule (member) is unchanged.
  Leaving a call stays a member action: it only stops.
- **Standup without a board.** Only the CFactory source has `standupData()`. For a
  source without it, "standup" and "next" speak counts and the first three items
  in state `left`, from `snapshot()`, without a model.
- **Token isolation.** The server reads the GitHub token from
  `source.token_file` (0600). The bot child gets the server environment, so for a
  GitHub source a `token_env` variable exported for the CLI is removed from it.
- **Untrusted text.** The call snapshot's `unknown` list holds full items. The
  `claude-cli` prompts send it as ids only, so titles stay inside the untrusted
  wrapper of `items`. This also applies to platform calls with this brain.

## Alternatives rejected

- Codex brain now: no adapter exists, and the approved #2 spec keeps the Codex CLI
  off until a check proves its shell can be disabled. Its own issue or slice.
- All five sources now: Jira, GitLab, Linear and local-git are `restricted`
  (every call route answers 404). Lifting that is a separate security change.
- A `standupData()` for GitHub shaped like the CFactory board: invents columns the
  source does not have.
- OpenAI or Gemini providers, or lookups: need CFactory-bound projects.
- Approver-only for platform calls too: changes an approved behaviour (#22).

## Risks

- Claude turns have no dollar cap with lookups off (as on the platform without
  lookups): one call per process, 60-minute stop, 40 s per turn.
- The brain reads untrusted issue titles; it has no tools and no MCP servers, and
  `checkFacts` runs on the answer.
- Highlights need an Ollama or OpenAI-compatible brain, so a call scope has no
  page highlights (one `brain` block per scope).
- The web image has no `github-mcp-server`, so this runs from a host checkout or a
  custom image. The `claude-cli` hash is per host and CLI version.
- Identity is the proxy's `x-forwarded-email`, as for every route today; the
  server listens on 127.0.0.1.

## Verification

- O1: `core/test/cli.test.js` (fake spawn) and a `main()` test with the fake GitHub MCP server.
- O2: route tests in `web/test/server.test.js`: member 403, approver without the header 403, approver 202.
- O3: `web/test/call.test.js` with a source that has no `standupData`;
  `core/test/claude-cli.test.js` for the `unknown` wrapping.
- O4: `web/test/app.test.js`.
- O5: `composeStandalone` rejection tests.
- O6: one live call after the merge.
