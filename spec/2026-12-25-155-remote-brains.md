---
status: approved
issue: 155
intent: intent/2026-12-25-155-remote-brains.md
---

# Spec: Remote OpenAI-compatible highlight brains

## Design

Extends `spec/2026-12-23-2-standalone-brain-highlights.md`; its switch, error codes, id-only reply, reuse and fail-closed rules stay.

- With `summary_brain_enabled: true`, `brain.kind` may be `ollama` (rules unchanged, `key_file` still refused) or `openai-compat`.
- `openai-compat` needs an absolute `brain.key_file`, an `https:` `base_url` (no loopback exception), no `api_key_env`, and the same model, destination and `approved_hash` rules. The hash stays `kind|base_url|model`.
- Key file: opened with `O_NOFOLLOW`, regular file, mode exactly `0600`, content trimmed, 8 to 512 printable ASCII characters. Read once at start-up; rotation needs a restart. The key joins the redactor's secrets.
- The key must differ from every source credential, and neither `base_url` nor `model` may contain a source credential or the key.
- Before sending, `id`, `state` and `title` are redacted one by one. An item whose `id` changes under redaction is not sent. Only ids that were sent are accepted back.
- The client sends no `OPENAI_ORG_ID` or `OPENAI_PROJECT_ID`, and `NODE_TLS_REJECT_UNAUTHORIZED=0` refuses the request.
- `approve-destination` accepts the same brain for all five sources, reads the key file under the same rules and sends it on the `GET /models` probe, which first refuses TLS-off and override variables as the highlight call does.

## Alternatives rejected

- HTTP to loopback for remote kinds: a loopback model server is already covered by `ollama`; the live check can use a self-signed certificate with `NODE_EXTRA_CA_CERTS`.
- A new brain kind: `openai-compat` already names it.
- Key from `api_key_env`: the issue forbids it.
- Key file path inside the destination hash: the hash approves where data goes, not which credential.

## Risks

- A provider that rejects `max_tokens` (some newer OpenAI models want `max_completion_tokens`) shows `summary-unavailable`. Left as is until one is needed.
- Item titles leave the host for a third party. The operator approves that with the hash.

## Verification

- O1: the existing tests in `core/` and `web/` stay green, including "highlights off".
- O2: `core/test/brain.test.js`, `core/test/cli.test.js`, `web/test/server.test.js`.
- O3: `core/test/scope.test.js`.
- O4: `core/test/brain.test.js` and `core/test/scope.test.js`.
- O5: the live script in the plan's Post-merge section.
