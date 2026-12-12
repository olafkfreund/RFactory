---
status: approved
issue: 103
spec: spec/2026-12-12-103-verify-signin.md
coders:
  1: codex # Heavy security-boundary module: shared canonical-origin parser, cookie parser, and Node entry points
  2: codex # agy's coding guard currently fails its probe
  3: codex # Standard offline test matrix: shared Node/shell malformed-input parity, probe cases, loopback guards, and real liveview page-mode chunked cookies
tiers:
  1: "heavy — security boundary: shared canonical-origin parser rejecting raw smuggling components before canonicalizing, plus side-effect-free chunked cookie installation"
  2: "heavy — security boundary: fail-closed HTTP errors and --globoff in lib.sh web(), loopback-only guards before side effects on mutating/pod-specific scripts, and read-only cluster sign-in probe"
  3: "standard — offline behavioural and malformed-input parity tests across Node and shell entry points, probe assertions, and real liveview page-mode two-chunk cookie test"
  4: "light — new Verify sign-in subsection in docs/operator-guide.md, per-file syntax checks, full test run, and graphify update . (lead)"
reviewers:
  - "codex (plan) — audit canonical-origin raw pre-checks, loopback-only boundaries, and probe failure modes"
  - "agy (plan) — check verify-script compatibility, liveview page-mode chunked cookies, and docs scope"
  - "codex (diff) — independently verify shared origin parser parity, web() HTTP error handling, and malformed-input tests"
  - "agy (diff) — independently verify shell loopback guards, liveview two-chunk page test, and docs/operator-guide.md"
files:
  - plan/2026-12-12-103-verify-signin.md
  - desktop/verify/origin.js
  - desktop/verify/callevents.js
  - desktop/verify/liveview.js
  - desktop/verify/lib.sh
  - desktop/verify/signin.sh
  - desktop/verify/e2e.sh
  - desktop/verify/handover.sh
  - desktop/verify/liveview.sh
  - desktop/verify/profiles.sh
  - desktop/verify/readiness.sh
  - desktop/verify/secrets.sh
  - desktop/verify/share.sh
  - desktop/verify/verify.test.js
  - docs/operator-guide.md
  - graphify-out/**
dependencies: []
---

# Plan: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback

Target the cluster deployment (`https://rfactory.freundcloud.org.uk`) using the host's own `oauth2-proxy` callback (`https://rfactory.freundcloud.org.uk/oauth2/callback`) and per-role session cookies (`desktop/verify/lib.sh:52-59` already sends cookies on stdin). Do **not** add an `rfactory login` bearer/session fallback, a token-printing CLI, `RFACTORY_REDIRECT_URL`, or any changes to `deploy/pod.sh`, `deploy/k3d/k14-env.sh`, `deploy/k3d/README.md`, `web/`, or `core/`.

Share one side-effect-free canonical-origin and cookie parser (`desktop/verify/origin.js`) between Node and shell: reject forbidden raw components (whitespace, control chars, `\`, `?`, `#`, `@`, `{`, `}`, non-`http(s)://` schemes, raw path segments or `//`, obfuscated loopback literals like `127.1`/`0177.0.0.1`/`0x7f000001`/`[::ffff:127.0.0.1]`, invalid ports) **before** WHATWG `new URL()` canonicalization, and disable `curl` globbing (`--globoff`).

Nothing mutating defaults to production. Pod-specific and k14 mutating scripts (`liveview.sh`, `secrets.sh`, `e2e.sh`, `handover.sh`, `profiles.sh`, `share.sh`) stay explicitly targeted at a loopback local pod and fail before any side effect if pointed at a non-loopback origin; `readiness.sh` continues to require an explicit `VERIFY_SERVER_URL`. Prove cluster sign-in with one read-only authenticated probe (`desktop/verify/signin.sh`) that defaults to `https://rfactory.freundcloud.org.uk`, sends only a fresh session's cookie on stdin with no redirect following, fails on non-200 HTTP status (`lib.sh` `web()` fails on HTTP errors), checks `/api/config` fields (`commit` string, `projects` boolean, no `error` property) with `jq` guarded against empty input and error objects, and records only status and results (never headers or cookies). Read-only `callevents.js` also defaults to `https://rfactory.freundcloud.org.uk`. Keep chunked `;`-separated cookie support in `liveview.js`, importing `parseCookies` from side-effect-free `origin.js` and testing real `page`-mode installation with two sentinel chunks. Document verify sign-in in a new `### Verify sign-in` subsection of `docs/operator-guide.md`.

Removing `http://127.0.0.1:4180/oauth2/callback` from Keycloak client `rfactory`'s `redirectUris` (leaving every other entry of the client as it is) is a post-merge lead step after a fresh cluster browser login and an agent-bus post, followed by a second fresh browser login.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Shared canonical-origin parser rejects raw forbidden components before canonicalizing in Node and shell with curl --globoff | `node --test desktop/verify/verify.test.js` (same malformed-input table for Node and shell) | pre-merge |
| O2 Read-only signin.sh probe proves cluster sign-in on /api/config (HTTP 200, guarded jq, no header/cookie output) and callevents.js defaults to cluster | `node --test desktop/verify/verify.test.js` and `shellcheck -x desktop/verify/lib.sh desktop/verify/signin.sh` | pre-merge |
| O3 Pod-specific and mutating scripts fail before any side effect on non-loopback origins; nothing mutating defaults to prod; liveview.js installs chunked cookies in real page mode | `node --test desktop/verify/verify.test.js` and `shellcheck -x desktop/verify/*.sh` | pre-merge |
| O4 New Verify sign-in subsection in docs/operator-guide.md; deploy/k3d/README.md, deploy/pod.sh, and deploy/k3d/k14-env.sh untouched | `git diff --stat` and docs review | pre-merge |
| O5 Lead runs fresh cluster browser login + signin.sh, posts on bus, removes only 127.0.0.1:4180 callback from Keycloak client rfactory, then runs fresh login + signin.sh again | Live browser logins, `signin.sh`, `kcadm.sh` diff, and Keycloak rejection of `127.0.0.1:4180/oauth2/callback` | post-merge |

## Steps

1. `desktop/verify/origin.js` (new), `desktop/verify/callevents.js:1-83`, and `desktop/verify/liveview.js:1-97`:
   - Create side-effect-free `desktop/verify/origin.js` (zero external dependencies; CLI runs only under `if (require.main === module)`):
     - Export `DEFAULT_CLUSTER_ORIGIN = 'https://rfactory.freundcloud.org.uk'`, `parseOrigin(raw, { defaultOrigin = null, loopbackOnly = false } = {})`, and `parseCookies(cookieHeader, url)`.
     - In `parseOrigin`: reject forbidden raw components **before** `new URL()` — non-string, empty (unless `defaultOrigin` provided), whitespace/ASCII control chars (`[\x00-\x1f\x7f\s]`), `\`, `?`, `#`, `@`, `{`, `}`, raw schemes other than `https://` or `http://`, double trailing `//` or any `/` in authority after stripping at most one trailing `/`, invalid/empty ports, non-`[::1]` bracketed expressions, and obfuscated loopback hosts (`127.1`, `0177.0.0.1`, `0x7f000001`, `2130706433`, `[::ffff:127.0.0.1]`, `127.0.0.2`). After `new URL()`, verify `pathname === '/'`, no credentials/query/fragment, loopback-only for cleartext `http://` (strict raw host `127.0.0.1`, `localhost`, or `[::1]`), and loopback-only when `loopbackOnly: true`; return `url.origin`.
     - In `parseCookies(cookieHeader, url)`: reject CR/LF and NUL; split on `;`, trim, skip empty segments, split each pair on the first `=`, reject pairs missing `=` or empty name, and return `[{ name, value, url }]`.
     - CLI mode: `node desktop/verify/origin.js [--default] [--loopback] -- <url>` prints canonical origin to stdout (`exit 0`) or one-line error to stderr (`exit 2`, never printing cookies).
   - Update `desktop/verify/callevents.js:4,42-57`: import `{ DEFAULT_CLUSTER_ORIGIN, parseOrigin }` from `./origin.js`, default `VERIFY_SERVER_URL` to `DEFAULT_CLUSTER_ORIGIN`, validate with `parseOrigin`, reject CR/LF in `VERIFY_APPROVER_COOKIE`, keep `redirect: 'manual'` and exit codes (`0`/`2`/`3`).
   - Update `desktop/verify/liveview.js:9-14,43-63,97`: import `{ parseCookies }` from `./origin.js`; wrap CLI startup in `if (require.main === module)` so `require('./liveview.js')` has no side effects; extract and export `runPage(url, { cookie, chromium, executablePath })` calling `context.addCookies(parseCookies(cookie, url))` when `cookie` is non-empty, and invoke `runPage` from `mode === 'page'`.
   - Behavioural red check at existing entry points before edit:
     - `VERIFY_APPROVER_COOKIE=c=1 node desktop/verify/callevents.js p1` exits `2` (`usage:`) instead of defaulting `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`, and `VERIFY_SERVER_URL=http://rfactory.example.test VERIFY_APPROVER_COOKIE=c=1 node desktop/verify/callevents.js p1` fails with a network fetch error instead of rejecting the non-loopback `http://` origin before fetching.
     - `node -e "require('./desktop/verify/liveview.js')"` exits `2` on load (`liveview.js:12,97`) instead of loading cleanly, and `liveview.js:49-50` turns `_oauth2_proxy_0=a; _oauth2_proxy_1=b` into one cookie named `_oauth2_proxy_0` with value `'a; _oauth2_proxy_1=b'`.
   - Verify by `node --check desktop/verify/origin.js && node --check desktop/verify/callevents.js && node --check desktop/verify/liveview.js && node --test desktop/verify/verify.test.js`.
   Deps: none
   Traps: never canonicalize before rejecting raw forbidden components; keep `origin.js` and `liveview.js` side-effect-free when required; do not print cookie values in errors; do not import `core/src/rfactory-auth.js` or add bearer-token logic.

2. `desktop/verify/lib.sh:49-66`, `desktop/verify/signin.sh` (new), and `desktop/verify/{e2e,handover,liveview,profiles,readiness,secrets,share}.sh`:
   - In `desktop/verify/lib.sh`:
     - Add `verify_origin` (calls `node "$ROOT/desktop/verify/origin.js" "$@"`) and `require_loopback_origin <url>` (calls `verify_origin --loopback -- "$1"` and dies with a clear message before any side effect if non-loopback or malformed).
     - Harden `web()` (`:49-58`):
       - Read only `VERIFY_SERVER_URL` and canonicalize it with `verify_origin`. Use that same base for the destination and Origin header. Ignore inherited `WEB_BASE`.
       - Add one shell helper that rejects an empty cookie or any CR/LF without echoing the value. Call it on `WEB_COOKIE` before curl.
       - Run `curl -q --globoff -sS --max-time "${WEB_MAX:-60}" -X "$1" -H 'content-type: application/json' -H 'x-rfactory-action: 1' -H "origin: $base" -o "$body_file" -w '%{http_code}' -H @- "${data[@]}" "$base$2"` (no `-L`, cookie on stdin only, temp file removed before returning). Initialize `data=()` locally and append `--data "$3"` when the optional third argument is supplied. This preserves JSON bodies through `grant()` and readiness. Keep `-q` first to disable curlrc.
       - Set `WEB_STATUS` to the numeric HTTP code, emit the body from `$body_file` to stdout, return `0` only on `200 <= WEB_STATUS < 300`, return `22` on non-2xx HTTP status (including `302`, `401`, `403`, `404`, `409`, `5xx`), and propagate curl's non-zero code on transport failure.
     - Keep `approver()` (`:59`) and `admin()` (`:64`) strictly cookie-only (`VERIFY_APPROVER_COOKIE`, `VERIFY_ADMIN_COOKIE`).
   - Create `desktop/verify/signin.sh` (mode `0755`, read-only cluster sign-in probe):
     - Source `lib.sh` and install the exit trap.
     - Resolves `VERIFY_SERVER_URL=$(verify_origin --default -- "${VERIFY_SERVER_URL:-}") || die "invalid VERIFY_SERVER_URL"` (defaults to `https://rfactory.freundcloud.org.uk`).
     - After origin validation run `need_cmds curl jq node` and `need_env VERIFY_APPROVER_COOKIE`.
     - Call `approver GET /api/config >"$body_file"` in the current shell and check its exit status. Use a probe-owned temporary response file, cleaned up on exit, so WEB_STATUS stays available and the captured body never goes to the terminal.
     - Require request success and exactly HTTP 200. Slurp the body and capture `projects=$(jq -ers 'if length == 1 and (.[0] | type == "object" and (has("error") | not) and (.commit | type == "string") and (.projects | type == "boolean")) then (.[0].projects | tostring) else empty end' <"$body_file" 2>/dev/null)` (use the probe's captured response file). Fail on nonzero jq status. Returning the validated boolean as text allows both true and false to succeed with jq -e.
     - Prints `PASS signin-config (HTTP 200; projects=$projects)` or `FAIL signin-config: HTTP ${WEB_STATUS:-err} <concise non-secret reason>` and calls `finish`.
   - In each URL-requiring shell entry point, run `need_env VERIFY_SERVER_URL` alone first. Canonicalize it with the applicable guard, then validate the optional E2E pod origin when supplied. Only then run other environment checks, `need_cmds`, `need_kube`, temporary-file setup or other external preflights. On parser failure call `die` in the parent shell with the offending variable name and origin requirement so the diagnostic survives command substitution.
   - Update pod-specific and k14 mutating scripts to enforce loopback **before any side effect** (before `source-guard.sh`, `nix build`, `new_desktop`, `mk_profile`, `curl`, `kubectl`):
     - `desktop/verify/liveview.sh:9,32-44`: call `VERIFY_SERVER_URL=$(require_loopback_origin "$VERIFY_SERVER_URL")` before `source-guard.sh` (`:36`); keep explicit per-role cookies.
     - `desktop/verify/secrets.sh:15,25`: call `VERIFY_SERVER_URL=$(require_loopback_origin "$VERIFY_SERVER_URL")` before `nix build` (`:30`).
     - `desktop/verify/e2e.sh:13,23,32,75,108-109`: call `VERIFY_SERVER_URL=$(require_loopback_origin "$VERIFY_SERVER_URL")` (and if `VERIFY_POD_SERVER_URL` is set, validate it with `require_loopback_origin` too) before preflights. Check the approver cookie with the shared helper synchronously before any curl (including runner calls) and before launching either direct SSE pipeline at :32 and :75. Start both with `curl -q --globoff`. In `teams_call`, replace both `WEB_BASE=$base approver` prefixes (POST and DELETE) with `VERIFY_SERVER_URL="$base" approver`, passing the selected, already loopback-checked pod or VM origin.
     - `desktop/verify/handover.sh:12,22,63`, `desktop/verify/profiles.sh:9,22`, `desktop/verify/share.sh:13,21`: call `VERIFY_SERVER_URL=$(require_loopback_origin "$VERIFY_SERVER_URL")` right after the URL-only `need_env`; in `handover.sh:63`, append `|| true` to `r=$(grant "$D3" 5 "$ALL")` so the expected HTTP 404 `not-found` response is checked by line 64 instead of aborting under `set -e`.
   - Update `desktop/verify/readiness.sh:4,37,224-229`: validate explicit `VERIFY_SERVER_URL` via `VERIFY_SERVER_URL=$(verify_origin -- "$VERIFY_SERVER_URL")` (never defaults to production); in `:224-229`, treat curl exit `22` with valid JSON `.error` as a server refusal (`FAIL readiness-$mode-start: error <error>`) while transport errors, empty responses, or non-JSON/redirect replies still `die`.
   - Behavioural red check at existing entry points before edit:
     - Use a temporary fixture tree, isolated HOME, dummy credentials and a scrubbed environment. Replace curl, kubectl, nix, the container CLI and path-invoked source-guard.sh with recording fakes. For guard tests each fake records only its command name, stops the run at the first attempted side effect and never delegates. Use a reserved test hostname for a non-loopback input. Assert the old entry point reaches a fake before rejecting the origin. Never invoke the real cluster, runner or build.
     - Separately source lib.sh with a recording curl response fake simulating 302 or 500 without making a request. Show that the old web() returns success on these statuses.
   - Verify from the repository root with `for f in desktop/verify/*.sh; do bash -n "$f" || exit $?; shellcheck -x "$f" || exit $?; done && node --test desktop/verify/verify.test.js`.
   Deps: 1
   Traps: command substitution discards WEB_STATUS assignments. Redirect approver output to the probe's file and inspect WEB_STATUS in the same shell; preserve `verify.test.js:410-437` invariants (no forbidden host-layer words, every `kubectl` via `kc`, unique check names); never print cookies or response headers; never default any mutating script to production.

3. `desktop/verify/verify.test.js`:
   - Update `readiness()` (`:134-229`): symlink `origin.js` into the temp `desktop/verify/` dir, delegate `*/origin.js` in the fake `node` to real `process.execPath`, update the fake `curl` to handle first-argument `-q`, `--globoff`, `-o <file>`, and `-w '%{http_code}'` (returning `409` on `refused`, `200` on success), and switch `VERIFY_SERVER_URL` from `http://dummy` to `http://127.0.0.1:18080`.
   - Add offline unit and behavioural tests covering:
     - **Shared malformed-input table run against BOTH `origin.js` (`parseOrigin`) and `lib.sh` (`verify_origin`):** empty, whitespace, CR/LF, `\`, `?`, `#`, `@`, `{}`/`[a-z]`, non-`http(s)` scheme, `//host`, `/foo`, `/./`, `//` trailing, empty/out-of-range port, non-loopback `http://rfactory.freundcloud.org.uk`, obfuscated loopback (`http://127.1:4180`, `http://0177.0.0.1:4180`, `http://0x7f000001:4180`, `http://2130706433:4180`, `http://[::ffff:127.0.0.1]:4180`, `http://127.0.0.2:4180`), and valid canonical origins (`https://rfactory.freundcloud.org.uk`, `https://rfactory.freundcloud.org.uk/`, `http://127.0.0.1:4180`, `http://localhost:4180`, `http://[::1]:4180`).
     - **`lib.sh` `web()` hardening:** passes `--globoff` (never `-L`), pipes cookie on stdin (never in argv), rejects CR/LF in cookie, succeeds on HTTP `200`, and fails (non-zero) on HTTP `302`, `401`, `403`, `404`, and `500`.
     - Set conflicting `VERIFY_SERVER_URL` and `WEB_BASE` to two local servers. Exercise both signin.sh and a mutating caller (grant). Assert only the checked server receives requests, with its canonical Origin, the exact expected POST body bytes and the dummy session Cookie header.
     - Use a temporary CURL_HOME/.curlrc containing separate `location` and `verbose` lines. With a local redirect and sentinel cookie, verify web() and both direct SSE invocations ignore the file: first curl argument is `-q`, redirect target gets zero requests and captured diagnostics contain no verbose headers or sentinel. Inspect SSE stderr before script redirection or cleanup.
     - **`desktop/verify/signin.sh` probe:** defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`; against a local loopback server passes on HTTP `200` `{ commit: "abc", projects: true }`, also passes with projects=false; rejects concatenated JSON objects (including two valid objects), missing commit or projects, wrong type for either field, and HTTP 201 with an otherwise valid object; fails on HTTP `302` (confirming redirect target was never requested), fails on HTTP `401` and `500`, fails on HTTP `200` with `{ error: "forbidden" }` or empty body or non-JSON, and asserts neither the sentinel cookie value nor custom response headers appear anywhere in stdout or stderr.
     - **`desktop/verify/callevents.js`:** defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`, rejects malformed and non-loopback `http://` URLs before fetching, and preserves existing `302`→`2`, `idle`→`3`, stream→`0` behaviour.
     - **Fail-closed loopback guards before side effects:** run `liveview.sh`, `secrets.sh`, `e2e.sh`, `handover.sh`, `profiles.sh`, and `share.sh` in the isolated recording-fake harness with a missing URL and a non-loopback URL. Assert a failure naming VERIFY_SERVER_URL and the applicable missing/loopback reason, with zero calls. Repeat E2E with a valid primary origin and a non-loopback optional pod URL, requiring the diagnostic to name VERIFY_POD_SERVER_URL. For readiness assert missing and malformed explicit URL diagnostics before preflight. With valid E2E origins and a dummy cookie containing CR or LF, assert cookie validation fails and records zero curl calls.
     - **Liveview chunked cookies in real `page` mode:** import `parseCookies` from side-effect-free `desktop/verify/origin.js` and `runPage` from `desktop/verify/liveview.js` (confirming neither exits on `require()`), run `runPage('https://rfactory.freundcloud.org.uk/desktop.html?desktop_id=d1', { cookie: '_oauth2_proxy_0=sentinel-chunk-0==; _oauth2_proxy_1=sentinel-chunk-1==', chromium: fakeChromium })`, and assert `context.addCookies(...)` received both sentinel cookie objects bound to that URL before `page.goto(...)`.
   - Verify by `node --check desktop/verify/verify.test.js && node --test desktop/verify/verify.test.js`.
   Deps: 1, 2
   Traps: keep every test 100% offline with local `127.0.0.1` ephemeral servers and temp dirs cleaned up in `finally`; never contact `rfactory.freundcloud.org.uk` or read host `~/.config/rfactory-verify/`.

4. **Lead — `docs/operator-guide.md:13-20`, per-file verification, and `graphify update .`:**
   - Add a `### Verify sign-in` subsection under `## Cluster deployment` in `docs/operator-guide.md` documenting cluster sign-in via `https://rfactory.freundcloud.org.uk/oauth2/callback`, per-role session cookies (mode `0600`, stdin only), running `desktop/verify/signin.sh` and `desktop/verify/callevents.js` against the cluster default, and the loopback-only fail-closed boundary for pod-specific/mutating scripts. Leave `deploy/k3d/README.md`, `deploy/pod.sh`, and `deploy/k3d/k14-env.sh` untouched.
   - Run per-file syntax checks (`node --check` per `.js` file; `bash -n` and `shellcheck -x` per `.sh` file), run `node --test desktop/verify/verify.test.js`, confirm `git diff --name-only` touches only the planned files, and run `graphify update .` once after all edits.
   - Verify from the repository root with `for f in desktop/verify/origin.js desktop/verify/callevents.js desktop/verify/liveview.js desktop/verify/verify.test.js; do node --check "$f" || exit $?; done && for f in desktop/verify/*.sh; do bash -n "$f" || exit $?; shellcheck -x "$f" || exit $?; done && node --test desktop/verify/verify.test.js`.
   Deps: 1, 2, 3
   Traps: `docs/operator-guide.md` is public — include no secrets, real cookies, private emails, or real meeting links; do not edit `deploy/k3d/README.md`, `deploy/pod.sh`, or `deploy/k3d/k14-env.sh`.

## Post-merge

1. **Lead (manager only, after owner OK) — Fresh cluster browser login before Keycloak edit:**
   - Sign in with a fresh browser session at `https://rfactory.freundcloud.org.uk` (confirming Keycloak redirects back to `https://rfactory.freundcloud.org.uk/oauth2/callback`).
   - Run `desktop/verify/signin.sh` with that fresh session's cookie in `VERIFY_APPROVER_COOKIE` (and `VERIFY_SERVER_URL` unset) and confirm `PASS signin-config (HTTP 200; ...)`. Record only status and result (never headers or cookies).
2. **Lead (manager only, after owner OK and an agent-bus post) — Remove `127.0.0.1:4180` callback from Keycloak client `rfactory`:**
   - Announce the Keycloak client `rfactory` change on the agent bus before making any edit.
   - Inspect client `rfactory` in realm `factory` with `kcadm.sh`, saving its pre-edit `redirectUris` and non-secret configuration outside git.
   - Remove **only** `http://127.0.0.1:4180/oauth2/callback` from `redirectUris` on client `rfactory`. Every other entry of client `rfactory` (including `https://rfactory.freundcloud.org.uk/oauth2/callback`) and every other Keycloak client stays as it is.
3. **Lead (manager only) — Fresh cluster browser login after Keycloak edit:**
   - Sign in with a new fresh browser session at `https://rfactory.freundcloud.org.uk` (confirming `https://rfactory.freundcloud.org.uk/oauth2/callback` still succeeds).
   - Re-run `desktop/verify/signin.sh` with the new fresh cookie (`VERIFY_SERVER_URL` unset) and confirm `PASS signin-config (HTTP 200; ...)`.
   - Confirm Keycloak's authorization endpoint rejects `client_id=rfactory` with `redirect_uri=http%3A%2F%2F127.0.0.1%3A4180%2Foauth2%2Fcallback`, and verify every other entry of client `rfactory` is unchanged.
   - Tick O5 on issue #103 with the non-secret verification output and close #103.

## Tests

Run from the repository root.

- Per-file JS syntax: `for f in desktop/verify/origin.js desktop/verify/callevents.js desktop/verify/liveview.js desktop/verify/verify.test.js; do node --check "$f" || exit $?; done` — exit 0.
- Per-file shell syntax and lint: `for f in desktop/verify/*.sh; do bash -n "$f" || exit $?; shellcheck -x "$f" || exit $?; done` — exit 0.
- Offline test suite: `node --test desktop/verify/verify.test.js` — all existing and new tests pass.

## Rollback

- Code/docs: revert the PR commit on `main`. No cluster manifests, `deploy/pod.sh`, `deploy/k3d/`, web routes, or lockfiles change.
- Keycloak (if needed, after owner OK and an agent-bus post): restore the saved `redirectUris` on client `rfactory` in realm `factory` with `kcadm.sh`.

## Deviations

- Step 2 (Codex): the readiness fixture change moved from step 3 into step 2, so step 2's required suite could pass on its own. No behaviour change.
- Steps 1-3: agy's coding guard fails its probe on 1.5.29, so all three went to Codex (`coders:` already updated before approval).

## Evidence

- 1-3 red (Codex, offline fakes and dummy credentials): the default origin was missing, invalid origins reached the fetch fake, page mode joined two cookie chunks, all six guarded scripts reached a recording fake, and `web()` returned success on 302 and 500.
- 1-3 green (lead rerun): `node --check` on each JS file, `bash -n` and `shellcheck -x` on each verify script, `node --test desktop/verify/verify.test.js` 54 passed, 0 failed; both full suites 883 passed, 0 failed.
- 4 (lead): operator-guide section added; `graphify update .` run and committed; the same checks pass; readme tests pass; `git diff --name-only` touches only planned files.
- Review fixes: red, a recording proxy received all three loopback requests and a cookie went to another port; green (lead rerun): `node --test desktop/verify/verify.test.js` 57 passed, 0 failed, with syntax and `shellcheck -x` clean.
- Re-check fixes: red, Node env-proxy mode sent both Node clients through a recording proxy and a worker opened cross-port sockets; green (lead rerun): verify.test.js 60 passed, 0 failed, with syntax and `shellcheck -x` clean.
- Second re-check fix (lead): red, with proxying enabled by `--experimental-config-file` the recording proxy received 11 connections; green: `node --test desktop/verify/verify.test.js` 60 passed, 0 failed.
- Post-merge 1-3: not run (owner OK and an agent-bus post first).

## Review triage

- Codex plan reviews: two rounds (scope, then 4 P1 and 4 P2), all folded in before approval.
- Codex diff review (gpt-6.2-astra): P1 env proxies could receive the loopback cookie (fixed: `--noproxy '*'` for loopback); P1 liveview cookies reached another port on the same host (fixed: requests and WebSockets are confined to the checked origin, and page-mode redirects are refused); P2 readiness exception missing from the guide (documented); P2 "local utilities run before the guard" is refuted as a code defect, since `head` and `dirname` run while `lib.sh` loads and the guard still comes before `kubectl` and any network call; the guide wording is narrowed to say so.
- Codex re-check: P1 Node env-proxy mode could route loopback cookies through a proxy (fixed: a direct transport for loopback, failing closed if that's unavailable); P2 dedicated workers escaped WebSocket routing (fixed: workers disabled in page mode).
- Codex second re-check: P2 Node's config-file proxy mode got past the flag detection (fixed by the lead: loopback always gets a direct transport, refused if impossible while a proxy is set).
- agy diff review (plan mode): READY; 3 low findings, all fixed (stale Evidence line, graph refresh recorded, callevents CR/LF test added).
- Review output is advice; no reviewer approved anything.
