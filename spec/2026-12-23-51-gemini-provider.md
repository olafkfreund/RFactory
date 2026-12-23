---
status: approved
issue: 51
intent: intent/2026-12-23-51-gemini-provider.md
---

# Spec: Gemini as a third answer provider in a call

## Design

Gemini joins Claude and OpenAI as an answer provider for the existing read-only lookup turn. It reuses the project-bound tools behind the lookup gateway, the per-question deadline and tool limit, the call budget, the record and the attribution added in PR #92. Its provider id is `google`, and its label is `Gemini`. It is off until a project's `providers` list names it.

**Approval and credential (`core/src/scope.js`, `core/src/brains/destination.js`).**

- A project entry has the same keys as an OpenAI entry: `provider: google`, `model`, `base_url`, `approved_hash`, `key_file`, `input_usd_per_million`, `output_usd_per_million`.
- `checkGeminiDestination(config, env)` pins `base_url` to `https://generativelanguage.googleapis.com/v1beta`. The model matches `^gemini-[a-z0-9]+(?:[.-][a-z0-9]+)*$` and is at most 80 characters, so it is safe inside a URL path (no `/`, no `..`). `approved_hash` must equal `destinationHash({ kind: 'google', base_url, model })`.
- It throws `destination-override` when the environment holds any `GEMINI_*`, `GOOGLE_GENAI_*` or `GOOGLE_GEMINI_*` variable, `GOOGLE_API_KEY`, a proxy variable, `NODE_USE_ENV_PROXY`, or `NODE_TLS_REJECT_UNAUTHORIZED=0`.
- The key file is read as the OpenAI key is: opened without following into a FIFO, a regular file of mode 0600, trimmed. The key must match `^[A-Za-z0-9_-]{20,200}$`. Google has more than one key format, so the check does not require the `AIza` prefix.
- One key file serves one provider only. Ownership is tracked by the opened file's device and inode, across all projects, so two paths to one file count as one file. A file named for both OpenAI and Google fails with `invalid-providers`. The same provider may reuse its file.
- A Google key must not be any other credential RFactory loads (the CFactory key, GitHub, Jira, Confluence, agent and OpenAI credentials). The load fails with `provider-credential-reuse` when a Google key has the value of another loaded secret, so a wrong `key_file` cannot send a service credential to Google. The existing Confluence isolation check (`core/src/scope.js:413-417`) includes the Google key paths and values.
- Keys are registered with the redactor and returned as `extras.googleKeys`, next to `extras.openAiKeys`.

**Adapter (`core/src/brains/gemini.js`, new).** `geminiTurn(config, key, snapshot, options, deps)` has the signature and return shape of `openAiTurn`.

- It calls stateless `POST {base_url}/models/{model}:generateContent`. Turn state stays in RFactory. The Interactions API is not used, because it keeps state on Google's side.
- The key goes in the `x-goog-api-key` header, never in the URL. `redirect: 'error'`.
- Tools are `functionDeclarations` only, built from the lookup tools with `parametersJsonSchema`. The lookup schemas use `additionalProperties`, `pattern`, `minLength` and `enum` (`core/src/lookups.js:55-69`), which the older `parameters` field does not accept. `tools` is left out on the last round and when no tool calls remain. No hosted tool is ever declared.
- The system prompt is the existing `claude-lookup-system-prompt.txt`. The snapshot and question are sent as untrusted JSON, as in `openai-responses.js:24-27`.
- A response is accepted only if all of this holds; otherwise the turn fails with `brain-error` before any tool runs:
  - no `promptFeedback.blockReason`;
  - exactly one candidate with `finishReason: STOP`, role `model` and at most 32 parts;
  - every part is a text part or a `functionCall` part (thought parts are kept for replay and left out of the answer);
  - `modelVersion` is the approved model, or the approved model followed by `-` and three digits.
- All calls in a response are checked before the first one runs: the name is a declared tool, the arguments are a plain object of at most 8192 bytes as JSON, an `id` (optional in this API) is a unique short string, and the batch is no larger than the tool calls the turn has left (`lookup.remaining()`). A batch that is too large runs no lookup.
- The model's content is replayed unchanged, in order, with its `thoughtSignature` values. Gemini refuses a function call replayed without its signature. Before replay, every level is checked against a fixed list of keys and types: the content (`role`, `parts`), each part (one payload, plus `thought` and `thoughtSignature`) and each `functionCall` (`name`, `args`, `id`). An unknown key fails the turn. If the redactor would change a call's arguments, its `id` or a text part, or a `thoughtSignature` contains a registered secret, the turn fails with `brain-error` before any lookup runs, so a secret is never replayed and signed content is never edited.
- Tool results go back in one `user` content, one `functionResponse` per call in the same order, with the call's `id` when it had one. Each result passes through the gateway and the redactor.
- Cost follows `openai-responses.js:47-70`: reserve before each request, settle from `usageMetadata`. Input is `promptTokenCount`. Output is `candidatesTokenCount` plus `thoughtsTokenCount`, both at the output rate. Missing or invalid usage keeps the reservation and fails the turn. `thoughtsTokenCount` may be absent; a value that is present but not a non-negative safe integer (`null` included) is invalid. `candidatesTokenCount` may be absent only on a response with no candidate. Valid usage on a blocked response is still charged.
- Errors use the existing names: `aborted`, `brain-timeout`, `provider-error` (transport, HTTP status, redirect), `brain-error`, `budget-exceeded`, `destination-missing`.

**Routing (`web/server.js`, `web/call.js`, `core/src/call/hearing.js`).**

- `web/server.js` builds the `openAi` and `gemini` turn functions in one exported function, `composeProviders`, and passes its result to the call manager. A test calls it with a mock transport and checks that the Gemini function exists only with Google keys and sends the key of the entry's own `key_file`.
- `web/call.js` dispatches by provider: `anthropic` to the Claude brain, `openai` and `google` to their turn functions. A provider whose turn function is missing is unavailable, at call start (`:956`) and per turn (`:422`). `providerName` gains `Gemini`.
- "Ask Gemini" routes one question, as "ask OpenAI" does. The pattern also accepts `geminy`, `jemini` and `gem in i`, which captions and transcription produce. "Ask Google" is not a provider request.
- A second opinion still asks the call's provider and exactly one other, the first approved one in the project's list (`:533`).

**Page and docs.** `web/public/app.js` labels `google` as `Gemini`. The picker, the attribution and the provider event are already generic. The README feature row names Gemini.

## Alternatives rejected

- **Gemini's OpenAI-compatible endpoint through `openai-responses.js`.** It speaks Chat Completions, not the Responses API, and hides thought signatures and block reasons.
- **The Interactions API.** It stores turn state at Google by default. `generateContent` is stateless.
- **The Gemini CLI as the brain, like the Claude CLI.** It needs its own login and sandbox in the pod, and its own tools would have to be restricted a third time (parent intent, decision 2).
- **Tracking key ownership by path.** Two paths can name one file, so a path check can be bypassed with a link.
- **A provider registry replacing the `openAi` argument.** It would touch every existing provider test for no change in behaviour. One more argument is the smaller change.
- **Requiring an `AIza` key prefix.** Google issues other key formats, so the check would refuse valid keys.

## Risks

- **Call data goes to Google.** Only for a project whose list names the Google entry. The approval is checked at load, at call start and before each request. A refused destination gets zero requests.
- **The key leaks.** It is sent in a header only, registered with the redactor, and kept out of desktop payloads, as the OpenAI key is.
- **Thinking tokens raise the cost or use up the output limit.** They are charged as output, and a turn that ends on `MAX_TOKENS` fails closed. If the live check shows this happening often, raise the limit in a follow-up.
- **`modelVersion` spelling differs from the approved name.** The turn fails closed with the log detail `model-version`; the reported name is not recorded. The admin approves the exact name from Google's model list; the live check confirms it.
- **A false "ask Gemini" match.** It can only pick a provider the project already approved.
- **API drift.** The v1beta wire format can change. Adapter tests pin the request shape, and the live check proves it against the real API.

## Verification

- O1: `core/test/scope.test.js` loads an approved Google entry with its key registered for redaction, and refuses a changed model or base URL, each family of environment override, a key file of the wrong mode, a malformed key, one file used for OpenAI and Google under two paths, and a Google entry pointing at the CFactory key file or a link to it. The existing provider tests still pass.
- O2: `web/test/call.test.js` drives a call started with Gemini, an "ask Gemini" turn that returns to the default, and a second opinion on a three-provider project that produces exactly two answers. It checks the provider events, the spoken attribution and the record lines, and that an unapproved or unconfigured Gemini gets zero dispatches. `core/test/hearing.test.js` covers the request pattern. `web/test/app.test.js` covers the label.
- O3: a new `core/test/gemini.test.js` with a mock fetch checks the URL, the header, the absence of hosted tools, the signature and id round trip for sequential and parallel calls, redaction, the tool limit, cost with thought tokens, the reservation kept on invalid usage, and that a block, an empty or second candidate, a non-`STOP` finish, a foreign part, a wrong model version, a redirect, an oversized body, an abort and a low budget each end the turn without running a tool.
- O4: after the merge and deploy, the lead runs one observed call on an approved test project and compares the spoken answer, the page and the record.
