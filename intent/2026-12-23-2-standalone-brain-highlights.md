---
status: approved
issue: 2
author: olafkfreund
---

# Intent: The standalone standup page uses the chosen brain

## Problem

Issue #2 says a standalone user chooses a status source and the bot's brain. All five sources (GitHub, GitLab, Jira, Linear, local Git) are merged and live as read-only standup pages. The brain is not: every standalone scope must carry a `brain` block, and the README says it is "required but unused here". The page's summary line is a fixed tally built by the server (`web/server.js` `standaloneStandup`). A brain can only be chosen in the CLI `rfactory-standup`, and only for a GitHub scope.

So the "and brain" half of the issue has no effect on the web app for any standalone source.

## Proposed outcome

- **O1.** With the new switch off or absent, the standup reply for each of the five standalone sources is byte-identical to today's, and no request goes to any brain.
- **O2.** With the switch on and an approved Ollama brain, the standup summary carries the server's tally plus up to five highlighted items chosen by the brain. Every highlighted id exists in the snapshot just read, its state is written by the server, and the page names the brain and its destination.
- **O3.** When the brain fails (timeout, changed destination, redirect, proxy or base-URL override, an invalid reply or a tool call), the page shows the server's tally and a fixed error code, and says the summary is by the server.
- **O4.** The web app refuses to start when the scope switch and the environment switch disagree, when the source and brain pair is not supported, when the brain block names an API key, or when the approved hash does not match the configured endpoint and model.
- **O5.** An admin can print the approval hash for an Ollama brain with `rfactory-standup approve-destination` for a scope of any of the five standalone sources.
- **O6.** On the live web app, a non-Factory scope with the switch on shows a highlight line from an approved Ollama brain.

## Affected users and systems

- Members who open a standalone standup page.
- Admins who write scope files and approve a brain destination.
- `core/src/scope.js`, `core/src/brains/openai-compat.js`, `core/bin/rfactory-standup.js`, `web/server.js`, `web/public/app.js`, `README.md`, `docs/operator-guide.md`.
- The Factory mode (source `cfactory`) is not affected.

## Constraints

- Read-only first: no writes, no calls, no lookups and no tools for the brain in this slice.
- Off by default behind a scope switch plus an environment switch, like `shares_enabled` and `RFACTORY_SHARES`.
- Item titles are untrusted text. Nothing the model writes may reach the page as free text.
- Status data may only go to a destination an admin approved by hash. No redirects, no proxy or base-URL overrides.
- No new credential path: this slice takes no API key. The web app's rule that keys never come from the environment stays.
- A page request must not hang on a slow model.

## Open questions

- **Should remote OpenAI-compatible APIs be in this slice?** Recommended: no. They need an API key read from a `0600` key file at both approval and run time, which is a new credential path. Do it as the next slice.
- **May item titles be sent to the brain?** Recommended: yes, capped in length and count, and only to the approved Ollama destination. Without titles the model cannot choose useful highlights.
- **Is an Ollama endpoint reachable from the live web pod?** Not checked. The lead checks it before O6. If none is reachable, the switch stays off in production and O6 stays open.
- **Claude Code CLI or Codex CLI as the standalone brain, calls, and writes (S2, S6, S7 of the 2026-11-17 spec)?** Recommended: not in this slice. Codex and agy could both not verify that codex-cli 0.180.0 can run with its shell turned off, so S7 stays closed.
