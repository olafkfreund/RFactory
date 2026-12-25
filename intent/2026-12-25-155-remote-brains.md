---
status: approved
issue: 155
author: olafkfreund
---

# Intent: Standalone highlights through an approved remote OpenAI-compatible brain

## Problem

The standalone standup page (#2, PR #150) can ask only a key-less Ollama brain for highlights. A user without Ollama has no highlights. A remote OpenAI-compatible API needs an API key, and the standalone path has no safe way to hold one.

## Proposed outcome

- **O1.** With the switch off or with an Ollama brain, the page and the start-up behaviour are unchanged.
- **O2.** With the switch on and an approved remote destination, the standalone components send the key from a `0600` file to that destination only and get highlight ids back.
- **O3.** The web app refuses to start on a bad key file (missing, wrong mode, symlink, malformed), a key taken from the environment, a source credential used as key or placed in `model` or `base_url`, a non-HTTPS URL or a hash mismatch.
- **O4.** The key appears in no reply, log or error, and each item field is redacted before it is sent.
- **O5.** A temporary standalone instance on this host shows O2 and O3 against a fake remote brain, and is then removed.

## Affected users and systems

Standalone users of `web/server.js` and `rfactory-standup`. The Factory deployment is not affected: it cannot load a standalone scope.

## Constraints

- Off by default. Key only from a `0600` file, never from an environment variable.
- The reply stays id-only; no model text reaches the page.
- No permanent standalone instance, no production change.

## Open questions

None. Whether a permanent standalone instance runs is a separate owner decision and does not block this.
