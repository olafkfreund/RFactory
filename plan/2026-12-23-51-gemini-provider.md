---
status: approved
issue: 51
spec: spec/2026-12-23-51-gemini-provider.md
coders:
  1: codex # heavy: the credential and destination boundary; it mirrors the OpenAI boundary Codex wrote in PR #92
  2: codex # heavy and long: a new adapter with a wire protocol, cost accounting and fail-closed parsing
  3: codex # heavy: provider routing and data disclosure in the call; the same coder keeps the adapter's contract in mind
  4: codex # one coder per worktree, so agy stays free to review the whole diff
tiers:
  1: "heavy — secrets and the destination pin for a new third party"
  2: "heavy — security and money: what is sent to Google, tool dispatch and spend accounting"
  3: "heavy — decides when call data goes to which provider"
  4: "standard — a label and a README row across three files, with existing UI and README tests"
  5: "light — runs the existing suites and graphify update, changes no source"
reviewers:
  - codex # Plan reviewer (owner's wave 5 rule): checks the boundary and the red tests before any code.
  - agy (diff) # Diff reviewer, fresh read-only: Codex implements every step, and agy knows the Gemini wire format.
files:
  - intent/2026-12-23-51-gemini-provider.md
  - spec/2026-12-23-51-gemini-provider.md
  - plan/2026-12-23-51-gemini-provider.md
  - core/src/brains/destination.js
  - core/src/scope.js
  - core/src/brains/gemini.js # new
  - core/src/call/hearing.js
  - core/test/scope.test.js
  - core/test/gemini.test.js # new
  - core/test/hearing.test.js
  - core/test/readme.test.js # only if the README row needs its assertion updated
  - web/server.js
  - web/call.js
  - web/public/app.js
  - web/test/server.test.js
  - web/test/call.test.js
  - web/test/app.test.js
  - README.md
  - graphify-out/** # only if `graphify update .` changes it
dependencies: []
---

# Plan: Gemini as a third answer provider in a call

Gemini (provider id `google`, label `Gemini`) joins Claude and OpenAI for the read-only lookup turn. It reuses the lookup gateway, limits, budget, record and attribution from PR #92. It is off until a project's `providers` list names it. No new dependency: the adapter uses `fetch`.

Approved decisions, copied from the spec:

- **Config entry:** `provider: google`, `model`, `base_url`, `approved_hash`, `key_file`, `input_usd_per_million`, `output_usd_per_million`. The same key set as OpenAI.
- **Destination:** `base_url` is exactly `https://generativelanguage.googleapis.com/v1beta`. The model matches `^gemini-[a-z0-9]+(?:[.-][a-z0-9]+)*$` and is at most 80 characters (so `gemini-a..b` and `gemini-a/b` fail). `approved_hash` equals `destinationHash({ kind: 'google', base_url, model })`. A mismatch throws `destination-changed`.
- **Environment:** any `GEMINI_*`, `GOOGLE_GENAI_*` or `GOOGLE_GEMINI_*` variable, `GOOGLE_API_KEY`, `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY` (any case), `NODE_USE_ENV_PROXY`, or `NODE_TLS_REJECT_UNAUTHORIZED=0` throws `destination-override`.
- **Key:** a regular file of mode 0600, read as `openAiKey` reads (`core/src/scope.js:19-31`), matching `^[A-Za-z0-9_-]{20,200}$`. Errors: `google-key-file`, `google-key-file-mode`, `invalid-google-key`. One key file serves one provider only. Ownership is the opened file's device and inode (`fstat`), across all projects, so a second path or a link to the same file counts as the same file; a file used for both OpenAI and Google throws `invalid-providers`. The same provider may reuse its file. A Google key whose value equals any other loaded credential (CFactory key, GitHub, Jira, Confluence, agent or OpenAI credentials) throws `provider-credential-reuse`. Keys go to the redactor and to `extras.googleKeys` (a Map from path to key).
- **Adapter:** stateless `POST {base_url}/models/{model}:generateContent`, key in `x-goog-api-key`, `redirect: 'error'`, `functionDeclarations` with `parametersJsonSchema` only, no hosted tools, every replayed key checked, signatures replayed unchanged, a call batch larger than the turn's remaining tool calls refused whole, fail closed. The details are in step 2.
- **Routing:** `web/call.js` gets one more argument, `gemini`, next to `openAi`. "Ask Gemini" (also `geminy`, `jemini`, `gem in i`) routes one question. "Ask Google" does not. A second opinion asks the call's provider and exactly one other.

## Design

What Codex and agy suggested before the draft (one `run_batch` ask on 2026-12-23; agy's first run failed with `denied_actions` on an MCP call and was repeated with `run_start`, mode `plan`), and what was taken:

- **Both:** build this slice, whole. It is the only #51 work left that can be coded in this repository. Outcome 3 waits for AIFactory and CFactory. Taken.
- **Codex:** refuse one credential path for two providers (`core/src/scope.js:295` caches by path only). Taken (step 1).
- **Codex:** do not require the `AIza` key prefix. Taken.
- **Codex:** validate the whole call batch before running any lookup; require one complete candidate and an approved `modelVersion` before tools run; settle valid usage on blocked responses; keep the reservation on ambiguous usage. Taken (step 2).
- **Codex:** abort if a safe replay would need to change signed content. Taken: a call whose arguments the redactor would change fails the turn.
- **Codex:** verify paid business terms and retention before enabling. Taken as a post-merge owner step; the code cannot check it.
- **agy:** use `generateContent`, not the Interactions API; use `parametersJsonSchema`; omit `tools` on the last round; send all `functionResponse` parts of a batch in one `user` content; echo `id` when present. Taken.
- **agy:** `finishReason` values other than `STOP` fail closed, including `MAX_TOKENS` and `MALFORMED_FUNCTION_CALL`. Taken.
- **agy:** charge `thoughtsTokenCount` as output and ignore cache discounts. Taken.
- **agy:** accept `modelVersion` suffixes `-NNN`, a date, or `preview-MM-DD`. Taken in part: only exact or `-NNN`. A `preview` suffix can be a different model than the one approved.
- **agy:** match `gem in i`, `geminy`, `jemini` for "ask Gemini". Taken.
- **agy:** agy writes the adapter. Not taken: the brief needs a diff reviewer that did not implement, so Codex implements every step and agy reviews the diff, where its knowledge of the Gemini wire format is used.
- **agy:** an `extras.providerKeys` map and a providers map replacing `openAi`. Not taken: it would change every existing provider test. One more argument is the smaller change.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 an admin can approve a Gemini model; a changed destination, an env override, a wrong key mode or a shared key file refuses to load; other configurations are unchanged | `core/test/scope.test.js` (step 1) | pre-merge |
| O2 pick Gemini, "ask Gemini" or a second opinion answers from the scoped lookups with attribution and a record line; an unapproved project sends nothing to Google | `web/test/call.test.js`, `core/test/hearing.test.js`, `web/test/server.test.js`, `web/test/app.test.js` (steps 3 and 4) | pre-merge |
| O3 a Gemini turn sends only RFactory's function declarations to the pinned endpoint with the key in a header, stays within the limits, and a bad response ends the turn | `core/test/gemini.test.js` (step 2) | pre-merge |
| O4 one observed test call answers a lookup question through Gemini with attribution, sources and recorded spend | the lead's live call after the deploy (Post-merge 4) | post-merge |

## Steps

Every check below runs from the worktree with
`export NODE_PATH=/mnt/code/Source-home/GitHub/RFactory/web/node_modules:/mnt/code/Source-home/GitHub/RFactory/core/node_modules`
because the worktree has no `node_modules`.

1. `core/src/brains/destination.js` (next to `checkOpenAiDestination`, `:11-19`, and the export at `:65`), `core/src/scope.js` (`:7`, `:19-31`, `:276-297`, `:466`) and `core/test/scope.test.js` (next to the OpenAI provider test at `:48-85`): add `checkGeminiDestination(config, env)` and accept a `google` entry as the decisions above say. Generalise `openAiKey` into one loader that takes the error prefix and the key pattern, and keep the three OpenAI error names. The loader also returns the opened file's `dev:ino` from the `fstat` it already does (`:24`). Keep one Map from `dev:ino` to provider across all projects and throw `invalid-providers` when a second provider claims a file. Keep the path-keyed key maps for the adapters. Return `extras.googleKeys` only when at least one Google entry exists, and push its keys to `secrets`, as `:466` does for OpenAI. Just before that, when every other credential is loaded, throw `provider-credential-reuse` if a Google key equals `key`, `githubToken`, any of `projectTokens`, an agent key, an OpenAI key, or an entry already in `secrets`. Add the Google key paths and values to the Confluence isolation lists at `:415-416`.
   Red test first, named `a project approves a Gemini destination with a broker key and refuses changed or overridden ones`. Cases: (a) an approved entry loads, `projectProviders` returns it, `extras.googleKeys.get(keyFile)` is the key and the redactor removes the key from a string; (b) a duplicate entry, a relative `key_file`, a zero price → `invalid-providers`; (c) another model with the old hash, another `base_url`, and the models `gemini-a..b`, `gemini-a/b` and `gpt-5-mini` each with a correctly computed hash → `destination-changed`; (d) each of `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `GOOGLE_GENAI_USE_VERTEXAI`, `GOOGLE_GEMINI_BASE_URL`, `HTTP_PROXY`, `https_proxy`, `ALL_PROXY`, `NODE_USE_ENV_PROXY`, and `NODE_TLS_REJECT_UNAUTHORIZED=0` → `destination-override`; (e) key file mode 0644 → `google-key-file-mode`, a 5-character key → `invalid-google-key`; (f) one file used for OpenAI and Google → `invalid-providers`: by the same path in one project, and by a symlink to it from another project, in both provider orders (the file holds a synthetic `sk-…` key, which both key patterns accept); two Google entries in different projects sharing one file load; (f2) a Google entry whose `key_file` is the fixture's CFactory key file (`f.keyFile`), and one whose `key_file` is a symlink to it → `provider-credential-reuse` at load; (g) a scope with only Claude and OpenAI loads and has no `extras.googleKeys`. Use synthetic keys built by string repetition, as `core/test/openai-responses.test.js:11` does.
   → verify by `cd core && node --test test/scope.test.js` (all pass; before the code change the new test fails).
   Deps: none
   Traps: `checkOpenAiDestination` runs only for OpenAI entries; do not make an OpenAI-only configuration fail on a `GEMINI_*` variable, or the reverse. The `onlyKey` check at `:289` is shared, so branch on `config.provider` before calling the provider's destination check. Never print a key in an error. Run `graphify query` before reading source.
   Skills: none
2. `core/src/brains/gemini.js` (new) and `core/test/gemini.test.js` (new): `geminiTurn(config, key, snapshot, { question, deadline, signal, lookup, onCost }, { redactor, env, fetcher, now })`, exported as `{ geminiTurn }`, with the structure of `openAiTurn` (`core/src/brains/openai-responses.js:13-116`). Reuse `LOOKUP_LIMIT`, `boundedJson(result, 'gemini')` and `claude-lookup-system-prompt.txt`.
   - Start: `checkGeminiDestination(config, env)`; no key → `destination-missing`; aborted → `aborted`; past the deadline → `brain-timeout`.
   - Request body: `systemInstruction: { parts: [{ text }] }`; `contents`, starting with one `user` content whose text is the untrusted snapshot-and-question JSON of `openai-responses.js:24-27`; `tools: [{ functionDeclarations: [{ name, description, parametersJsonSchema: inputSchema }] }]` only while `lookup.remaining() > 0` and the round is below `LOOKUP_LIMIT`; `generationConfig: { candidateCount: 1, maxOutputTokens }`. Nothing else: no `googleSearch`, `codeExecution`, `urlContext`, `cachedContent` or safety overrides.
   - Fetch: `POST ${config.base_url}/models/${config.model}:generateContent`, headers `x-goog-api-key` and `Content-Type`, `redirect: 'error'`, the turn signal. A redirect, a transport error or an HTTP status → `provider-error`. A body that is not JSON or is too large → `brain-error`.
   - Cost: reserve as `openai-responses.js:47-53` does (request bytes plus 1024 at the input rate, plus `maxOutputTokens` at the output rate; `maxOutputTokens` is at most 1024 and below 16 → `budget-exceeded`). Settle with `promptTokenCount` at the input rate and `candidatesTokenCount` plus `thoughtsTokenCount` at the output rate. `promptTokenCount` must be a non-negative safe integer. `thoughtsTokenCount` counts as 0 only when the key is absent (`undefined`); when present it must be a non-negative safe integer, so `null`, a negative and a fraction are invalid. `candidatesTokenCount` follows the same rule, and may be absent only when the response has no candidate (a blocked prompt); on a response with a candidate it is required. Invalid usage → `brain-error` with the reservation kept. Settled cost above the budget → `budget-exceeded`. Settle before the checks below, so a blocked response is charged.
   - Accept a response only if: no `promptFeedback.blockReason`; `candidates` has exactly one entry with `finishReason === 'STOP'`, `content.role === 'model'` and 1 to 32 parts; `content` has no key other than `role` and `parts`; each part has exactly one payload, a string `text` or a `functionCall`, and no key other than that payload, `thought` (boolean; such parts are kept for replay and left out of the answer) and `thoughtSignature` (a string of at most 65536 characters matching `^[A-Za-z0-9+/_=-]+$`, for which `redactor.containsNormalisedSecret` is false); a `functionCall` has no key other than `name`, `args` and `id`. So `executableCode`, `codeExecutionResult`, `inlineData`, `fileData`, `functionResponse` and any unknown key fail; `modelVersion` is `config.model` or `config.model` plus `-` and three digits. Otherwise `brain-error`. A model mismatch sets the error's `detail` to the constant `model-version` (which `web/call.js:467` logs) and its `model` to the approved name; the reported name is never logged or recorded.
   - Check every `functionCall` before running any: tools were offered this round; the name is a declared tool; `args` is a plain object (absent counts as `{}`) of at most 8192 bytes as JSON; `id`, when present, matches `^[\w-]{1,160}$` and was not seen before in this turn; the number of calls is at most `lookup.remaining()` (a second-opinion turn may start with fewer than `LOOKUP_LIMIT` left); and `redactor.toModel` leaves the arguments' JSON and the `id` unchanged. Any failure → `brain-error`, and no lookup runs. Text parts the redactor would change also → `brain-error` when the content is to be replayed.
   - Replay: push the candidate's `content` as received (same parts, same order, `thoughtSignature` untouched). Then run the calls in order with `lookup.call(name, args)` and push one `user` content with one `{ functionResponse: { name, id?, response } }` per call in the same order. `response` is `redactor.toModel(result)` when the result is a plain object, else `{ result: … }`. A throwing lookup gives `{ error: 'lookup-refused' }`, as `openai-responses.js:107-112` does.
   - No calls: join the non-thought text parts; empty → `brain-error`; return `{ text: redactor.toModel(text), model: modelVersion, cost }`. Past the last round → `brain-error`. Every thrown error carries `cost` and `model`.
   Red tests first, in `core/test/gemini.test.js`, with a mock `fetcher` and the fixture style of `core/test/openai-responses.test.js:23-50`:
   (a) `Gemini keeps state locally, sends only scoped function declarations and replays signatures unchanged`: two sequential rounds and one parallel batch; assert the URL has no key and no query string, the key is only in `x-goog-api-key`, every request's `tools` holds only `functionDeclarations` with `parametersJsonSchema`, the second request's `contents` holds the first response's parts byte for byte with their `thoughtSignature`, the `functionResponse` parts carry the matching `id` in order, a secret in a tool result is redacted, and thought tokens are in the cost.
   (b) `a blocked, empty, unfinished, foreign-part, wrong-version or over-limit response runs no lookup`: one case each for `blockReason`, no candidates, two candidates, `MAX_TOKENS`, `MALFORMED_FUNCTION_CALL`, an `executableCode` part, an unknown key on the content, on a part and on a `functionCall`, a part with both `text` and `functionCall`, an undeclared tool name, a duplicate `id`, two calls when one remains, a call after the tool limit, `modelVersion` of another model, arguments containing the key, an `id` equal to a secret registered with the redactor, and a `thoughtSignature` that contains a registered secret (while test (a) shows an ordinary signature replayed byte for byte); the mismatch case also asserts `error.detail === 'model-version'` and `error.model` is the approved name; each rejects with `brain-error` and the lookup spy saw no call.
   (c) `destination refusals and insufficient budget send no Gemini request`: a changed hash, `GEMINI_API_KEY` in `env`, a missing key and a tiny budget; the fetch spy saw no request.
   (d) `redirects, malformed bodies, invalid usage and aborts stop the Gemini turn`: the error names above; the error's `cost` equals the reservation when usage is invalid or the fetch is aborted, and equals the settled amount on a blocked response with valid usage; `onCost` was called with the reservation before the fetch resolved; after `budget-exceeded` or a passed deadline the fetch spy sees no further request. Usage cases, each checking the thrown `cost` and the last `onCost` value: `thoughtsTokenCount` absent (settles), and `null`, `-1` and `1.5` (reservation kept); `candidatesTokenCount` absent on a blocked response (settles the prompt tokens) and absent on a response with a candidate (reservation kept).
   (e) `a scope file's Google entry drives the adapter`: write a scope file and a 0600 key file, `loadScope` them, take the config from `projectProviders` and the key from `extras.googleKeys`, and run `geminiTurn` with the mock fetcher; the request goes to the pinned URL with that key in the header. This checks the scope and adapter contract inside the worktree.
   → verify by `cd core && node --test test/gemini.test.js test/openai-responses.test.js` (all pass; before `gemini.js` exists the new file fails to load).
   Deps: 1
   Traps: never put the key in the URL (`?key=` is the form many examples use). Do not log or throw response bodies. Do not redact or re-serialise `thoughtSignature`. The pattern-based `redactor.toModel` may match base64 by accident, so it is used for arguments, ids and text only; the signature gets the exact check `containsNormalisedSecret` (`core/src/redact.js:253`), which looks only for registered secrets. Gemini has no switch for parallel calls, so the loop must handle several calls in one response. Before writing the request shape, confirm the field names (`parametersJsonSchema`, `thoughtSignature`, `usageMetadata.thoughtsTokenCount`, `modelVersion`, `promptFeedback.blockReason`) against https://ai.google.dev/api/generate-content and report any difference instead of guessing. No live request to Google. Run `graphify query` before reading source.
   Skills: none
3. `web/server.js` (`:939-940`, `:969`), `web/call.js` (`:31`, `:61`, `:422`, `:442-448`, `:956`), `core/src/call/hearing.js` (`:40`, `:122`), and tests in `web/test/call.test.js` (next to `:1465-1581`, fixture `lookupCall` at `:1434`), `web/test/server.test.js` (next to `:628-656`) and `core/test/hearing.test.js` (near `:454`).
   - `web/server.js`: move the `openAi` closure (`:939-940`) into a new exported function `composeProviders({ extras, redactor, fetcher })` that returns `{ openAi, gemini }`, where `gemini` is `extras.googleKeys && ((config, snapshot, options) => require('../core/src/brains/gemini.js').geminiTurn(config, extras.googleKeys.get(config.key_file), snapshot, options, { redactor, ...(fetcher ? { fetcher } : {}) }))`. The `openAi` closure moves unchanged. `main()` calls it without `fetcher` and spreads the result into `createCallManager` at `:969` in place of `openAi`. Add it to `module.exports` (`:988`). The require is relative, as in `web/call.js:7`, so it resolves inside the checkout it runs from.
   - `web/call.js`: accept `gemini = null`. Use one lookup `const remote = { openai: openAi, google: gemini }`. A provider other than `anthropic` with no `remote[provider]` is unavailable at `:422` and `:956` (keep the `!lookupsOn` condition at `:956` for both). Dispatch `remote[provider](approved, snap, …)` with the options `openAi` gets today (`:443-446`). `providerName` returns `Gemini` for `google`. Do not change the budget fallback at `:470` or the second-opinion choice at `:533`.
   - `core/src/call/hearing.js`: extend `ASK_PROVIDER` with `gemini|geminy|jemini|gem\s+in\s+i` and map it to `google` at `:122`. "Ask Google" stays an ordinary question.
   Red tests first:
   (a) `web/test/call.test.js`, `Gemini answers when approved, returns to the default after "ask Gemini", and gets no dispatch when unapproved`: a call started with a Google choice announces Gemini, speaks `Gemini: …` and records `provider: google` with the model; "ask Gemini: …" on a Claude-default call dispatches once to the Gemini spy and the next question goes to Claude; with the project's list lacking Google, or `gemini` not passed, the spy sees nothing and the record line says `provider-unavailable`; starting a call with an unapproved Google choice throws `provider-unavailable`.
   (a2) `web/test/call.test.js`, `Stop aborts a Gemini turn and keeps its reserved usage`, after the OpenAI one at `:1567-1581`: the Gemini spy calls `onCost(0.02)` and then waits; Stop aborts its signal; the record line is `google`, `aborted`, cost 0.02. Do not assert a `limits` event after Stop: Stop clears the call (`web/call.js:260`) and `emitLimits` then returns (`:357`), so none is emitted. A second case lets a Gemini turn reject with an error carrying `cost`; the next question's `lookup.budgetUsd` is lower by that amount.
   (b) `web/test/call.test.js`, `a second opinion on a three-provider project asks exactly two providers`: Claude, OpenAI and Google approved; run it with the list order Claude, Google, OpenAI and again with Claude, OpenAI, Google; each time one Claude turn and one turn of the first other provider in the list, the third spy sees nothing, and both spends count against the budget.
   (c) `core/test/hearing.test.js`: "ask Gemini what is blocked", "ask Geminy, …" and "ask gem in i: …" give `providerRequest.provider === 'google'` with the remaining text; "ask Google what is blocked" gives no `providerRequest`.
   (d0) `web/test/server.test.js`, new test `composeProviders hands each Google entry its own key`: with `extras.googleKeys` holding two paths and two synthetic keys and a mock `fetcher`, the returned `gemini` called with a correctly hashed config for the second path sends that path's key in `x-goog-api-key`; with no `googleKeys`, `gemini` is not a function; with no `openAiKeys`, `openAi` is not a function.
   (d) `web/test/server.test.js`: extend the test `call start rejects out-of-project models before dispatch and only publishes safe choices` (`:627`) so a Google entry appears in `GET` projects as `{ provider, model }` only, the response does not contain `key_file`, `base_url` or `googleapis`, and `POST` with an unapproved Google model returns 403 `provider-unavailable`.
   → verify by `(cd web && node --test test/call.test.js && node --test --test-name-pattern='out-of-project models|composeProviders' test/server.test.js) && (cd core && node --test test/hearing.test.js)` (exit 0, and the server run reports 2 tests passed; before the change the new cases fail).
   Deps: 1, 2
   Traps: under `NODE_PATH`, `@rfactory/core` resolves to the main checkout's `core`, not the worktree's, so a web test must inject the `gemini` function and a scope object, as the OpenAI tests do, and `main()` in `web/server.js` cannot be driven end to end here (it loads scope from the main checkout). Test (d0) covers `composeProviders`; the single line in `main()` that spreads its result into `createCallManager` has no unit test, so the diff reviewer checks it by reading and the live call (Post-merge 4) proves it. The server tests bind `127.0.0.1`, so they need an environment that allows listening. `web/test/server.test.js` has 3 failures in a worktree before this change (child processes that cannot find `@rfactory/core`); they are not part of this step, so use the name pattern and report the full-file count separately (the manager measured 102 pass, 3 fail on `origin/main` in this worktree). Provider approval is re-read from `scope` on every turn (`:421`); keep that. Stop must still release the queue (`Promise.race` at `:442`). Run `graphify query` before reading source.
   Skills: none
4. `web/public/app.js` (`:180`), `web/test/app.test.js` (next to `:634-660`) and `README.md` (`:17`): add `google: 'Gemini'` to `PROVIDER_LABELS`; extend the picker test with a Google choice (`Gemini (<model>)` in the picker, `Question provider: Gemini …` on the provider event, `Gemini (<model>) answered` in the log); change the README row to "approve Claude, OpenAI and Gemini answer models", and say in its fault column that Gemini is not yet verified live.
   → verify by `(cd web && node --test test/app.test.js) && (cd core && node --test test/readme.test.js) && grep -q 'Claude, OpenAI and Gemini answer models' README.md && grep -q 'Gemini is not yet verified live' README.md` (exit 0; the two `grep`s fail before the README edit). Use exactly those two phrases in the row.
   Deps: 3
   Traps: the README has a contributor rule checked by `core/test/readme.test.js`; update that test only if the row's wording breaks an assertion. Run `graphify query` before reading source.
   Skills: none
5. Pre-merge checks (manager): `cd core && node --test`, `cd web && node --test`, `git diff --check`, then `graphify update .`. → verify: core all pass; web has no failure beyond the 3 worktree-only ones in `test/server.test.js`; `git diff --check` prints nothing.
   Deps: 1, 2, 3, 4
   Traps: none
   Skills: none

## Post-merge

All lead or owner steps. None is a coder step.

1. Owner: create a paid-tier Gemini API key and confirm Google's terms for it (no use of prompts for product improvement). Put it in the credential broker as a 0600 file for `rfactory-web`. Never in the pod's environment.
2. Lead: check that the pod's egress policy (#53) allows `generativelanguage.googleapis.com:443`, and add it through factory-gitops if not.
3. Lead, with the owner's OK: add the Google entry to the test project's `providers` in the `rfactory-config` Secret, with `approved_hash` for the exact model name, and prices from Google's price list. Bump factory-gitops by hand (GITOPS_PAT is unset) and confirm the pod loads.
4. Lead: run one observed test call. Start it with Gemini and ask a card lookup question; then on a Claude-default call say "ask Gemini …" and ask for a second opinion. Check the spoken attribution, the page's provider and sources, and the record lines (provider `google`, the model, cost). Post O4's result on #51. If the turn fails and the pod log says `brain failed: brain-error (model-version)`, the API reported another model name than the approved one. The record holds only the approved name, so take the exact name from Google's published model list, approve that name with a new hash, and repeat the call.
5. Lead: update the provider entry in the user and operator guide if it lists providers.

## Tests

- `cd core && node --test test/scope.test.js test/gemini.test.js test/openai-responses.test.js test/hearing.test.js test/readme.test.js`: all pass.
- `cd web && node --test test/call.test.js test/app.test.js`: all pass. `node --test --test-name-pattern='out-of-project models|composeProviders' test/server.test.js`: 2 pass.
- Full suites as step 5 says. No test sends a request to Google or uses a real key.

## Rollback

Remove the Google entry from the project's `providers` in `rfactory-config` and restart through the normal gitops route; Gemini is then unavailable and Claude and OpenAI behave as before. If the code must go, revert the merge commit and redeploy the previous image by the usual route. Remove the key from the broker when it is no longer used.

## Open questions

1. **Google's terms for the key.** Answer: a paid-tier key, confirmed by the owner (Post-merge 1). Not blocking for code.
2. **"Ask Google".** Answer: not a provider request in this slice.
3. **`modelVersion` spelling for the model the owner picks.** Answer: the code accepts the approved name or that name plus `-NNN` and fails closed otherwise; the live check settles the exact name (Post-merge 4).
4. **Output limit with thinking models.** Answer: keep 1024 as for OpenAI; a `MAX_TOKENS` finish fails closed. Raise it in a follow-up only if the live check shows it.

## Deviations

- Checks ran without `NODE_PATH`: the lead asked for `npm ci` in `core/` and `web/` first, so `@rfactory/core` resolves to this worktree. The 3 worktree-only failures in `web/test/server.test.js` that step 3's traps describe came from `NODE_PATH` and do not occur: the baseline on the approved tree was web 755 pass, 0 fail, 2 skipped.
- Baseline, core: 657 pass, 1 fail, 1 skipped. The failing test was `version probe timeout leaves no child; next snapshot succeeds` in `core/test/github-web.test.js` (`ENOENT … version.pid`). It failed 4 runs out of 4 before the change and passed in the final full run, so it is timing-dependent and unrelated to this plan; no file of this plan touches it.
- Step 2, documentation check (Codex, against Google's GenerateContent reference, API key page, function-calling and thought-signature guides): every request and response field the step names was confirmed; no field differs. Two notes, no code change: the guides now centre on the Interactions API, and the reference lists an optional `partMetadata` key on parts, which the fixed key lists refuse. Google's replay examples do not carry it; if the live call (Post-merge 4) shows it on normal responses, it needs a follow-up.
- Step 2: Codex first wrote the output-token reservation as a loop over three caps; the manager had it replaced with the form of `openai-responses.js:47-53`, as the step says. The step's tests pass unchanged in meaning.
- Diff review inputs: `.scout/prep-review.sh` diffs committed changes only, and the code is uncommitted, so the manager built `.review/diff.patch` from `git diff origin/main` plus the two new files, and added a copy of the plan.

## Evidence

- 1: `cd core && node --test test/scope.test.js` → 59 tests, 59 pass, 0 fail
- 1 red: `cd core && node --test test/scope.test.js` with `core/src/scope.js` and `core/src/brains/destination.js` at HEAD → 58 pass, 1 fail: `a project approves a Gemini destination with a broker key and refuses changed or overridden ones`
- 2: `cd core && node --test test/gemini.test.js test/openai-responses.test.js` → 9 tests, 9 pass, 0 fail (5 Gemini, 4 OpenAI)
- 2 red: `cd core && node --test test/gemini.test.js` with `core/src/brains/gemini.js` moved away → 0 pass, 1 fail: `Cannot find module '../src/brains/gemini.js'`
- 3: `(cd web && node --test test/call.test.js && node --test --test-name-pattern='out-of-project models|composeProviders' test/server.test.js) && (cd core && node --test test/hearing.test.js)` → call 160 pass, 0 fail; server 2 pass, 0 fail; hearing 46 pass, 0 fail
- 3: `cd web && node --test test/server.test.js` → 106 pass, 0 fail
- 3 red: `cd web && node --test test/call.test.js` with `web/call.js`, `web/server.js` and `core/src/call/hearing.js` at HEAD → 157 pass, 3 fail (the Gemini answer test, the three-provider second opinion, the Gemini Stop test); the server pattern run → 1 pass, 1 fail (`composeProviders hands each Google entry its own key`); `cd core && node --test test/hearing.test.js` → 45 pass, 1 fail
- 4: `(cd web && node --test test/app.test.js) && (cd core && node --test test/readme.test.js) && grep -q 'Claude, OpenAI and Gemini answer models' README.md && grep -q 'Gemini is not yet verified live' README.md` → exit 0; app 62 pass, readme 6 pass
- 5: `cd core && node --test` → 666 tests, 665 pass, 0 fail, 1 skipped; `cd web && node --test` → 761 tests, 759 pass, 0 fail, 2 skipped; `git diff --check` → no output, exit 0; `graphify update .` → exit 0
- O1: core/test/scope.test.js
- O2: web/test/call.test.js
- O2: `cd core && node --test test/hearing.test.js` → 46 pass, 0 fail
- O3: core/test/gemini.test.js

## Review triage

- codex r1: 6 findings
- codex r1 F1 [blocker] one file can pass as two providers' credentials: ownership was tracked by path string, two paths can name one file, and the Google key pattern accepts an OpenAI key => fixed (decisions and step 1: ownership by the opened file's device and inode across projects; test case f with a symlink alias in both orders and same-provider reuse)
- codex r1 F2 [blocker] verbatim replay copies fields the plan never validates (the call `id`, unknown keys on content and functionCall) => fixed (step 2: fixed key lists at each replayed level, one payload per part, the redactor must leave `id` unchanged; test b cases)
- codex r1 F3 [blocker] batch validation allowed 8 calls when fewer remain, so the gateway would run the first before refusing the second => fixed (step 2: the batch is compared with `lookup.remaining()` before any dispatch; test b "two calls when one remains")
- codex r1 F4 [blocker] the `provider` name pattern matches no server test, `;` hid a failing web command, and the adapter closure and scope are bypassed => fixed (step 3 and 4 checks use the real test title and `&&`; `web/server.js` requires the adapter by relative path; step 2 test e loads a scope file and drives the adapter offline). The closure line in `web/server.js` itself stays without a worktree unit test, as stated in step 3's traps.
- codex r1 F5 [blocker] no check that Gemini spend reaches the call ledger when Stop interrupts, and the three-provider test only exercised OpenAI => fixed (step 3 test a2; test b runs both list orders; step 2 test d asserts the reservation, the settled amount on a blocked response and no request after exhaustion or deadline)
- codex r1 F6 the model regex accepted `gemini-a..b` while the test expected a refusal, and the env cases missed `GOOGLE_GENAI_*`, `HTTP_PROXY`, `ALL_PROXY` and `NODE_TLS_REJECT_UNAUTHORIZED=0` => fixed (decisions: stricter model pattern; step 1 cases c and d with correctly hashed models and every override family)
- codex r2: 7 findings
- codex r2 F1 [blocker] a Google entry could point at another service's credential (the CFactory key matches the Google key pattern) and send it to Google; the Confluence isolation lists also missed Google => fixed (decisions and step 1: `provider-credential-reuse` when a Google key equals any other loaded credential, Google added to the lists at `core/src/scope.js:415-416`; test case f2 with the CFactory fixture file and a symlink)
- codex r2 F2 [blocker] `thoughtSignature` was replayed with no credential check => fixed (step 2: base64 character set and `redactor.containsNormalisedSecret` must be false, before any lookup; test b case, with test a keeping an ordinary signature byte for byte)
- codex r2 F3 [blocker] no test fails if the production server wiring is missing or picks the wrong key => fixed (step 3: exported `composeProviders` with test d0). The one line in `main()` that spreads its result stays without a unit test, as step 3's traps say; `main()` cannot run in a worktree.
- codex r2 F4 [blocker] the Stop test expected a `limits` event that Stop never emits (`web/call.js:260`, `:357`) => fixed (step 3 test a2 asserts the record line only; the rejecting-turn case checks the next question's budget on a live call)
- codex r2 F5 [blocker] `thoughtsTokenCount ?? 0` treated an explicit `null` as zero and released the reservation => fixed (step 2 cost rule: absent counts as 0, present must be a non-negative safe integer; usage cases in test d)
- codex r2 F6 the README check passed without the edit => fixed (step 4 check greps the two exact phrases)
- codex r2 F7 the model-mismatch recovery told the operator to read a value the record does not hold => fixed (step 2: constant log detail `model-version`, with a test; Post-merge 4 uses Google's model list)
- agy-diff r1: 0 findings
