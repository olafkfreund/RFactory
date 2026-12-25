---
status: approved
issue: 155
spec: spec/2026-12-25-155-remote-brains.md
tiers:
  1: "heavy — reads a credential and gates where it may go"
  2: "heavy — sends the key and item data off the host"
  3: "heavy — sends the key on the approval probe"
  4: "heavy — hands the key to the production page path"
  5: "light — documentation with the existing README test"
reviewers:
  - codex (plan) # heavy steps
  - codex (diff) # a provider that implements no step
files:
  - core/src/scope.js
  - core/src/brains/openai-compat.js
  - core/src/brains/destination.js
  - core/bin/rfactory-standup.js
  - core/test/scope.test.js
  - core/test/brain.test.js
  - core/test/cli.test.js
  - core/test/readme.test.js
  - web/server.js
  - web/test/server.test.js
  - README.md
  - docs/operator-guide.md
  - graphify-out/**
  - plan/2026-12-25-155-remote-brains.md
dependencies: []
---

# Plan: Remote OpenAI-compatible highlight brains with a 0600 key file

Builds on the merged #2 slice (`plan/2026-12-23-2-standalone-brain-highlights.md`). Approved decisions, copied from the spec:

- `openai-compat` is allowed for highlights next to `ollama`, for the five standalone sources. Off by default, same two switches.
- `openai-compat` needs an absolute `brain.key_file`, `https:` only, no `api_key_env`. Ollama rules are unchanged.
- Key file: `O_NOFOLLOW`, regular file, mode `0600`, trimmed, `^[\x21-\x7e]{8,512}$`. Read once at start-up.
- The key differs from every source credential; `base_url` and `model` contain no source credential and not the key.
- Items are redacted field by field; only ids that were sent are accepted back.
- No org or project id from the environment; `NODE_TLS_REJECT_UNAUTHORIZED=0` refuses the request.
- `web/public/app.js` needs no change: it already prints any `destination` other than `the server`.

Run `graphify query "<question>"` before reading source. Never stage, commit or push. Never run `npm ci` or `npm install`: `node_modules` link into the main checkout.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 switch off and Ollama unchanged | `cd core && node --test` and `cd web && node --test` | pre-merge |
| O2 key from the file goes to the approved destination and ids come back | `cd core && node --test test/brain.test.js test/cli.test.js` and `cd web && node --test test/server.test.js` | pre-merge |
| O3 refusals at start-up | `cd core && node --test test/scope.test.js` | pre-merge |
| O4 key in no output; per-field redaction | `cd core && node --test test/brain.test.js test/scope.test.js` | pre-merge |
| O5 a temporary standalone instance shows it, then is removed | the live script under Post-merge ends with `ALL PASS` | post-merge |

## Steps

1. `core/src/scope.js` and `core/test/scope.test.js`.
   - Add and export `readSummaryKey(brain, secrets)`: require absolute `key_file`, no `api_key_env`, `base_url` protocol `https:`; open with `O_RDONLY | O_NONBLOCK | O_NOFOLLOW`; regular file with mode `0600` (`summary-key-file` on open failure or symlink, `summary-key-file-mode` otherwise, the pattern of `readProviderKey`, lines 20-35); content must match the key pattern (`invalid-summary-key`). Then throw `invalid-summary-brain` if `secrets.includes(key)` or `makeRedactor([...secrets, key]).toModel()` changes `base_url` or `model`. Return the key.
   - Switch block (lines 221-230): accept `ollama` (as today) or `openai-compat` (with `key_file`, `https:`, no `api_key_env`). The other URL, model, destination and hash checks apply to both.
   - Just before `return scope` (line 518), after every source credential is in `secrets`: for an enabled `openai-compat` brain, `const key = readSummaryKey(...)`, `secrets.push(key)`, `extras.summaryKey = key`.
   - Red test "summary brain: remote kind needs a private key file": accepted case; symlink, mode 0644, missing, short key; `http:`; `api_key_env`; key equal to the source token; token in `base_url` and in `model`; hash mismatch; `ollama` with `key_file` still refused; switch off reads no key file.
   → verify by `cd core && node --test test/scope.test.js`
   Deps: none
   Traps: the existing assertion that `openai-compat` or a key is refused must be updated, not deleted. The scope text must not look like a credential. `makeRedactor` throws on secrets under 8 characters.
   Skills: none

2. `core/src/brains/openai-compat.js` and `core/test/brain.test.js`.
   - `highlightSnapshot` takes `apiKey`. For `openai-compat`: no `apiKey` gives `summary-unavailable` before the client is built (the SDK would otherwise read `OPENAI_API_KEY`); `NODE_TLS_REJECT_UNAUTHORIZED === '0'` gives `destination-override`. For `ollama` keep `'ollama'`.
   - `createClient`: pass `organization: null, project: null`.
   - Items: redact `id`, `state`, `title` each with `redactor.toModel` (title then cut to 120, as now); drop an item whose redacted `id` differs from its `id`; take the first 100 as now. `known` is the set of ids sent, not every id in the snapshot. Keep the final pass over the messages.
   - Red tests: "highlights: a remote brain sends the given key and never the environment's"; "highlights: fields are redacted one by one" (a planted secret holding a quote and a backslash in a title and in an id is absent from the parsed request); "highlights: an id that was not sent is rejected" (item 101).
   → verify by `cd core && node --test test/brain.test.js`
   Deps: none
   Traps: the existing tests use a local HTTP server and the real SDK; the URL rule lives in `loadScope`, so these may stay on `http`.
   Skills: none

3. `core/bin/rfactory-standup.js`, `core/src/brains/destination.js`, `core/test/cli.test.js`.
   - `setup` (line 36): the `!needSource` branch also accepts `openai-compat` with `key_file`. When `brain.key_file` is set on an `ollama` or `openai-compat` brain: with `needSource`, or with `kind` other than `openai-compat`, `unsupported-scope`. Otherwise `setup` passes `extras` to `loadScope` and calls `readSummaryKey(scope.brain, secrets)`, where `secrets` is setup's full list (loaded, the env token) without `extras.summaryKey` (an enabled scope already put the key in `loaded`); then add the key to `secrets` and return it in the context. A refusal is `scope: <code>`, exit 4.
   - `resolveDestination(config, env, apiKey)`: use `apiKey` before `env[config.api_key_env]`. Its redirect redaction then covers the key. With an `apiKey`, it throws `destination-override` before any request when `NODE_TLS_REJECT_UNAUTHORIZED=0` or any of `OVERRIDES` is set (the list moves to `destination.js` and `openai-compat.js` imports it). `main` (line 121) passes it.
   - `standup` and `ask` with a `key_file` brain: `unsupported-scope` (exit 4, see `setup` above), so the placeholder key is never sent to a remote.
   - Red test "approve-destination sends the key file of a remote brain": in-process `main` with `globalThis.fetch` stubbed (the pattern of the claude-cli tests); assert the header, the printed hash, the key absent from output, exit 4 for `standup`, the same result for an enabled scope, `invalid-summary-brain` with no fetch when the env token equals the key, and `destination-override` with no fetch for `NODE_TLS_REJECT_UNAUTHORIZED=0` or a proxy variable.
   → verify by `cd core && node --test test/cli.test.js`
   Deps: 1
   Traps: today's GitHub `openai-compat` with `api_key_env` must work as before.
   Skills: none

4. `web/server.js` and `web/test/server.test.js`.
   - `standaloneApp` (lines 906-913) takes `apiKey` and passes it to `highlightSnapshot`; `main` (line 937) passes `extras.summaryKey`, and builds the redactor from `secrets` as now.
   - Line 260: `` `${scope.brain.kind} ${scope.brain.model} (${scope.brain.destination})` `` (same text as today for Ollama).
   - Red test "highlights: a remote brain gets the key and is named": fake `highlightSnapshot` through `standaloneApp`; assert the `apiKey` it received, the destination text, and the key absent from the reply.
   - Red test through `main()`: a standalone `local-git` remote-brain scope, a stubbed `globalThis.fetch` for the brain URL and the test identity header; assert the `Authorization` value the brain received and the highlights line.
   → verify by `cd web && node --test test/server.test.js`
   Deps: 1
   Traps: the reply keys and the restricted route list do not change.
   Skills: none

5. `README.md` "Brain highlights" (lines 88-101), `docs/operator-guide.md` "Brain highlights", `core/test/readme.test.js`: describe the `openai-compat` form (a second JSON snippet with `key_file`, `https:` and its real `destinationHash`), the file rules, restart on rotation, `standup`/`ask` not using it, and that titles go to that provider. Remove "not supported yet". Do not break the existing test that merges the first snippet; extend it to load the second with a temporary key file in place of the example path.
   → verify by `cd core && node --test test/readme.test.js`
   Deps: 1, 3
   Traps: the test finds snippets by section; check how before adding one.
   Skills: none

## Post-merge

1. Lead, on an up-to-date checkout of `main` with `node_modules`: run the live script (kept in the session scratchpad as `live.sh`; it needs `node`, `git`, `openssl`, `curl`). `bash live.sh <checkout>` must end with `ALL PASS`. It starts a temporary standalone instance on loopback with a fake HTTPS brain and a synthetic key, and removes everything on exit. No production change.
2. Record the output on issue #155.

The script sends no identity header, so it does not read the highlight line over HTTP from the running instance; that rendering is covered by `web/test/server.test.js` and `web/test/app.test.js`. A page read needs a standalone instance behind an identity proxy, which is not decided.

## Tests

- `cd core && node --test` and `cd web && node --test` → all pass.
- Each heavy step's red test fails before its change.
- `graphify update .`

## Rollback

Set `summary_brain_enabled: false` and `RFACTORY_SUMMARY_BRAIN=off`, or revert the merge commit. No data or schema changes.

## Deviations

- The existing highlight tests needed two updates: `highlightFixture` in `web/test/server.test.js` gained `kind: 'ollama'` (the destination text now prints the kind), and the capped-input test in `core/test/brain.test.js` now expects the item with a secret id to be dropped instead of sent as `[redacted]`.
- Step 2 said `createClient` passes `organization: null, project: null`. Only `highlightSnapshot` passes them now: in `createClient` they also changed `standup`/`ask`, which must work as before (step 3 traps).
- The other-provider reviews were not done by Codex, which is out of quota until 2026-12-27: Claude reviewed the plan, agy the diff.

## Evidence

Run in the worktree, uncommitted tree on `feat/155-remote-brains`.

- Red before the change: `cd core && node --test test/scope.test.js` → 66 pass, 1 fail (step 1); `node --test test/brain.test.js` → 14 pass, 4 fail (step 2); `node --test test/cli.test.js` → 15 pass, 1 fail (step 3); `cd web && node --test test/server.test.js` → 121 pass, 2 fail (step 4).
- `cd core && node --test` → 792 tests, 791 pass, 0 fail, 1 skipped.
- `cd web && node --test` → 992 tests, 990 pass, 0 fail, 2 skipped.
- `graphify update .` → graph updated.
- `bash -n live.sh` → ok. The live script was not run; it is the post-merge step.
- Diff review fix: new test "standup/ask keep the environment's organisation and project headers"; `cd core && node --test test/brain.test.js` → 18 pass, 1 fail before the fix, 19 pass after.
- Final, after the fix: `cd core && node --test` → 793 tests, 792 pass, 0 fail, 1 skipped; `cd web && node --test` → 992 tests, 990 pass, 0 fail, 2 skipped; `graphify update .` → graph updated.
- agy F2 red: `cd core && node --test test/cli.test.js` → 1 fail (the key was sent for a base_url with a query); green after the fix.
- O5: `live.sh <this worktree>` → ALL PASS (before the F2 fix; run again after the merge).

## Review triage

- claude-plan 1 (medium, approval probe skips the transport checks): accepted; step 3 refuses TLS-off and override variables before the probe.
- claude-plan 2 (medium, env token missing from the key-reuse check): accepted; step 3 passes setup's full secret list.
- claude-plan 3 (medium, nothing tests that `main()` passes the key): accepted; step 4 adds a test through `main()`. The live script stays without an identity header.
- claude-plan 4 (low, re-approving an enabled remote scope fails): accepted; step 3 leaves the loaded key out of the comparison list.
- claude-plan 5 (low, live script keeps `OPENAI_*` overrides): accepted; the script unsets them.
- claude-diff round 1: 1 finding (1 low), 1 accepted.
- claude-diff 1 (low, `organization`/`project` nulls in the shared `createClient` drop `standup`/`ask` headers): accepted; the nulls moved to `highlightSnapshot`, with a test.
- agy-diff r1: 2 findings
- agy-diff r1 F1 the spec was overwritten with the plan and the approvals were missing => fixed (the manager's commit script; history rebuilt before the push, no code involved)
- agy-diff r1 F2 approve-destination sent the key before a base_url with a query, fragment or login was refused => fixed (remoteBrainShape in core/src/scope.js, test in core/test/cli.test.js)
