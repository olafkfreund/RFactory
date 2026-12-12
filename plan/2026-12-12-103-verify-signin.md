---
status: draft
issue: 103
spec: spec/2026-12-12-103-verify-signin.md
coders:
  1: codex # Independent Node auth/URL/cookie helper with security-sensitive session and origin checks
  2: agy # Shell integration across desktop/verify/lib.sh and verify scripts once auth.js contract exists
  3: codex # Independent deploy/pod.sh and deploy/k3d/k14-env.sh updates with shellcheck and pod.test.js checks
  4: agy # Offline unit and regression tests across verify.test.js and pod.test.js after steps 1-3
tiers:
  1: "heavy — credential handling, origin-bound bearer token reuse, URL scheme validation, and chunked cookie parsing"
  2: "heavy — shared auth header delivery and base URL enforcement across all desktop verify scripts"
  3: "standard — local pod redirect flag and k14 test-mode default URL with shellcheck and pod.test.js regression checks"
  4: "standard — offline regression and security tests for defaults, auth fallbacks, chunked cookies, and pod.sh"
  5: "light — operator docs updates, full test regression run, and graphify rebuild (lead)"
reviewers:
  - "codex — verify URL/origin validation, session-file security, and shell/Node edge cases"
  - "agy — verify desktop/verify script compatibility, pod/k14 defaults, and docs completeness"
files:
  - plan/2026-12-12-103-verify-signin.md
  - desktop/verify/auth.js
  - desktop/verify/callevents.js
  - desktop/verify/liveview.js
  - desktop/verify/lib.sh
  - desktop/verify/e2e.sh
  - desktop/verify/handover.sh
  - desktop/verify/liveview.sh
  - desktop/verify/profiles.sh
  - desktop/verify/readiness.sh
  - desktop/verify/secrets.sh
  - desktop/verify/share.sh
  - desktop/verify/verify.test.js
  - deploy/pod.sh
  - deploy/k3d/k14-env.sh
  - deploy/k3d/README.md
  - docs/operator-guide.md
  - web/test/pod.test.js
  - graphify-out/**
dependencies: []
---

# Plan: Move desktop verify sign-in off the retired 127.0.0.1:4180 Keycloak callback

Default `VERIFY_SERVER_URL` to the cluster ingress (`https://rfactory.freundcloud.org.uk`, matching `core/src/rfactory-client.js:4`) across `desktop/verify/lib.sh`, `desktop/verify/callevents.js`, and `deploy/k3d/k14-env.sh`. Validate base URLs identically in Node and bash: allow `https://` for any host and cleartext `http://` only for loopback (`127.0.0.1`, `localhost`, `[::1]`), stripping trailing `/`, and rejecting non-empty paths, queries, fragments, embedded credentials, and whitespace/control characters.

Support sign-in without the retired `http://127.0.0.1:4180/oauth2/callback` Keycloak entry via two paths:
1. Session cookies (`VERIFY_*_COOKIE`) obtained through the target host's own `oauth2-proxy` callback (`https://rfactory.freundcloud.org.uk/oauth2/callback` on the cluster), including `;`-separated chunked cookies (`_oauth2_proxy_0=...; _oauth2_proxy_1=...`) in `desktop/verify/liveview.js`.
2. For single-approver scripts (`lib.sh` `approver()`, `callevents.js`, `e2e.sh`, `handover.sh`, `readiness.sh`, `secrets.sh`, `share.sh`), when `VERIFY_APPROVER_COOKIE` is unset, fall back to an origin-matched, unexpired, mode-`0600` `rfactory login` session (`session.json`, reusing `core/src/rfactory-auth.js:19-37`), sending `authorization: Bearer <token>` via stdin (`curl -H @-`) or Node request headers. This authenticates against both the cluster deployment and a fresh local `deploy/pod.sh` pod (which already enables `--skip-jwt-bearer-tokens=true` at `deploy/pod.sh:162`) using Keycloak client `rfactory-cli`'s device flow with no redirect URI. Multi-user and admin-only scripts (`liveview.sh`, `profiles.sh`, `admin()`) keep explicit per-role cookies and never fall back to `session.json`.

Remove hardcoded `--redirect-url=http://127.0.0.1:4180/oauth2/callback` from `deploy/pod.sh:161` (accepting optional validated `RFACTORY_REDIRECT_URL`, else omitting `--redirect-url` so `oauth2-proxy` derives `<scheme>://<host>/oauth2/callback` from the request Host), and gate `deploy/k3d/k14-env.sh`'s local pod lifecycle behind `K14_LOCAL_POD=1` (off by default, as the p620 podman store has no `rfactory` images or volume and nothing listens on `4180` per #37). Do not change `web/server.js`, `web/desktop-routes.js`, or cluster manifests. Removing `http://127.0.0.1:4180/oauth2/callback` from Keycloak client `rfactory` is a post-merge lead step after owner OK and an agent-bus post; every other entry of the client stays as it is.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 Verify scripts and callevents.js default VERIFY_SERVER_URL to cluster ingress and validate overrides | `node --test desktop/verify/verify.test.js` and `shellcheck desktop/verify/*.sh` | pre-merge |
| O2 Sign-in works via host callback cookies (including chunked HTTPS cookies) and origin-bound CLI session fallback | `node --test desktop/verify/verify.test.js` | pre-merge |
| O3 k14-env.sh defaults to cluster ingress (local pod opt-in) and pod.sh drops hardcoded 127.0.0.1:4180 callback | `shellcheck deploy/pod.sh deploy/k3d/k14-env.sh` and `node --test web/test/pod.test.js` | pre-merge |
| O4 Script headers and operator docs describe cluster default, host callback sign-in, and local-pod override | Diff check on `desktop/verify/*.sh`, `deploy/k3d/README.md`, `docs/operator-guide.md`, and `verify.test.js` | pre-merge |
| O5 Lead removes 127.0.0.1:4180 callback from Keycloak client rfactory after bus post and verifies live cluster sign-in | Live `kcadm.sh` check, `curl` 302 callback check, and `approver GET /api/config` against `https://rfactory.freundcloud.org.uk` | post-merge |

## Steps

1. `desktop/verify/auth.js` (new), `desktop/verify/callevents.js:1-83`, and `desktop/verify/liveview.js:1-97`:
   - Create `desktop/verify/auth.js` reusing `DEFAULT_URL` and `targetUrl` from `core/src/rfactory-client.js:4-20` and `readSession` from `core/src/rfactory-auth.js:19-37` (zero new dependencies):
     - `normalizeServerUrl(raw)`: default unset/empty to `DEFAULT_URL` (`https://rfactory.freundcloud.org.uk`), strip trailing `/`, validate via `targetUrl`, and reject `url.pathname !== '/'` or whitespace/control chars; return `url.origin`.
     - `resolveAuthHeader({ baseUrl, cookie, allowSession = true })`: if `cookie` is non-empty, reject CR/LF (`[\r\n]`) and return `{ name: 'cookie', value: cookie }`; else if `allowSession`, call `readSession()`, verify `new URL(session.url).origin === new URL(baseUrl).origin`, and return `{ name: 'authorization', value: 'Bearer ' + session.access_token }`; else throw a safe error with no secret bytes.
     - `parseCookies(cookieHeader, url)`: split `;`-delimited cookie pairs (trimming whitespace, skipping empty segments, splitting each pair on the first `=`) into Playwright `context.addCookies` descriptors `{ name, value, url }`, rejecting CR/LF.
     - CLI entrypoint `node desktop/verify/auth.js header <baseUrl>`: validate `baseUrl`, resolve bearer header from `session.json` (`allowSession: true`, `cookie: ''`), write `authorization: Bearer <token>\n` to stdout, or write a redacted error to stderr and exit `2` (never printing token bytes).
   - Update `desktop/verify/callevents.js:4,42-57`: default and validate `VERIFY_SERVER_URL` via `normalizeServerUrl`, resolve auth header via `resolveAuthHeader({ baseUrl, cookie: process.env.VERIFY_APPROVER_COOKIE, allowSession: true })`, pass `{ [auth.name]: auth.value }` with `redirect: 'manual'`, and update the usage comment/error to note the cluster default and cookie-or-session auth.
   - Update `desktop/verify/liveview.js:9-14,48-51`: export `parseCookies` (re-exported from `auth.js` or imported directly) and replace the single-`=` split in `mode === 'page'` with `context.addCookies(parseCookies(cookie, url))` when `cookie` is non-empty.
   - Red check before edit: `node -e "const c = require('./desktop/verify/callevents.js'); require('./desktop/verify/auth.js')"` fails (`MODULE_NOT_FOUND`) and `VERIFY_APPROVER_COOKIE=c=1 node desktop/verify/callevents.js p1` exits `2` with `usage:` instead of defaulting `VERIFY_SERVER_URL`.
   - Verify by `node --check desktop/verify/auth.js desktop/verify/callevents.js desktop/verify/liveview.js && node --test desktop/verify/verify.test.js`.
   Deps: none
   Traps: never print cookies or tokens to stdout/stderr or accept tokens on argv; keep `callevents.js` `redirect: 'manual'` and exit codes (`0`/`2`/`3`); reuse `core/src/rfactory-auth.js` (`O_NOFOLLOW`, UID and `0600` checks) directly rather than reading `session.json` with `fs.readFileSync`.

2. `desktop/verify/lib.sh:10-75` and `desktop/verify/{e2e,handover,liveview,profiles,readiness,secrets,share}.sh`:
   - In `desktop/verify/lib.sh`:
     - Set `VERIFY_SERVER_URL=${VERIFY_SERVER_URL:-https://rfactory.freundcloud.org.uk}` next to `RUNNER_URL` (`:11`).
     - Add pure-bash `verify_server_url <url>`: strip trailing `/`, validate `^https://[^/?#@[:space:]]+$` or loopback `^http://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?$`, and reject invalid URLs (calling `die` or returning 1 with a clear message on stderr).
     - Add `web_auth_header <base>`: when `WEB_COOKIE` is non-empty, reject CR/LF and emit `cookie: $WEB_COOKIE` in pure bash (no `node` call); when `WEB_COOKIE` is empty and `WEB_ALLOW_SESSION=1`, run `node "$ROOT/desktop/verify/auth.js" header "$base"`; otherwise print an actionable error naming `<base>` and `rfactory login --url <base>` and return 1.
     - Add `need_approver_auth`: normalize/validate `VERIFY_SERVER_URL` via `verify_server_url` (dying on invalid URL) and verify either `VERIFY_APPROVER_COOKIE` is non-empty or `WEB_ALLOW_SESSION=1 web_auth_header "$VERIFY_SERVER_URL" >/dev/null` succeeds (dying otherwise without printing credentials).
     - Update `web()` (`:52-58`) to validate `base` via `verify_server_url`, obtain the auth header via `web_auth_header "$base"`, and pass it to `curl -H @-` on stdin; update `approver()` (`:59`) to set `WEB_ALLOW_SESSION=1 WEB_COOKIE=${VERIFY_APPROVER_COOKIE:-}` and keep `admin()` (`:64`) strictly cookie-only (`WEB_ALLOW_SESSION=0 WEB_COOKIE=${VERIFY_ADMIN_COOKIE:-}`).
   - Update `desktop/verify/e2e.sh:13,23,32,75,108-109`: call `need_approver_auth`, validate `VERIFY_POD_SERVER_URL` via `verify_server_url` when set, and use `WEB_ALLOW_SESSION=1 WEB_COOKIE=${VERIFY_APPROVER_COOKIE:-} web_auth_header "$base"` piped into `curl -sSN -H @-` for both `/api/call/events` streams.
   - Update `desktop/verify/handover.sh:12,22`, `readiness.sh:4,37`, `secrets.sh:15,25`, `share.sh:13,21`: replace `VERIFY_SERVER_URL VERIFY_APPROVER_COOKIE` in `need_env` with `need_approver_auth` and update `# Env:` header comments to document the `https://rfactory.freundcloud.org.uk` default and cookie-or-CLI-session auth.
   - Update `desktop/verify/profiles.sh:9,22` and `desktop/verify/liveview.sh:9,32-33,43-44`: validate `VERIFY_SERVER_URL` with `verify_server_url`, keep explicit per-role cookie `need_env` checks (`VERIFY_ADMIN_COOKIE`, `VERIFY_MEMBER_COOKIE`, `VERIFY_NONMEMBER_COOKIE`, `VERIFY_APPROVER_COOKIE`), and update `liveview.sh:9` (`http://host:port` → `optional, default https://rfactory.freundcloud.org.uk, no path`).
   - Red check before edit: `bash -c '. desktop/verify/lib.sh; printf "%s\n" "${VERIFY_SERVER_URL:-unset}"'` prints `unset` (no cluster default) and `bash -c '. desktop/verify/lib.sh; verify_server_url http://example.test'` fails with `command not found`.
   - Verify by `shellcheck desktop/verify/*.sh && node --test desktop/verify/verify.test.js`.
   Deps: 1
   Traps: `verify.test.js:420-437` forbids host-layer words (`vsock`, `RUN_DIR`, `systemctl`, etc.) and requires every `kubectl` call to go through `kc`; `verify.test.js:120-229` stubs `node` with fake shims, so pure-bash `verify_server_url` and cookie-present `web_auth_header` must NOT invoke `node`; keep `curl` without `-L`; never pass credentials in argv.

3. `deploy/pod.sh:2-6,155-165` and `deploy/k3d/k14-env.sh:1-10,24-35,91-154`:
   - In `deploy/pod.sh`:
     - Remove hardcoded `--redirect-url=http://127.0.0.1:4180/oauth2/callback` (`:161`).
     - Support optional `RFACTORY_REDIRECT_URL`: if set, validate it matches `^https://[^/?#@[:space:]]+/oauth2/callback$` or `^http://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?/oauth2/callback$` (exit `2` on invalid) and append `--redirect-url="$RFACTORY_REDIRECT_URL"` to the `rfactory-oauth2-proxy` args; if unset, omit `--redirect-url` so `oauth2-proxy` derives `<scheme>://<host>/oauth2/callback` from the request Host while `--skip-jwt-bearer-tokens=true` (`:162`) continues accepting `rfactory login --url http://127.0.0.1:4180` bearer tokens.
     - Update header/startup output (`:2-6,164`) to note bearer sign-in (`rfactory login --url http://127.0.0.1:4180`) and optional `RFACTORY_REDIRECT_URL`.
   - In `deploy/k3d/k14-env.sh`:
     - Default `VERIFY_SERVER_URL` in `$STATE/env` (`:113`) to `${VERIFY_SERVER_URL:-https://rfactory.freundcloud.org.uk}` instead of hardcoding `http://127.0.0.1:4180`.
     - Gate local `deploy/pod.sh` startup/restore behind `K14_LOCAL_POD=1` (default off). When `K14_LOCAL_POD=1`, default `VERIFY_SERVER_URL` to `http://127.0.0.1:4180`, run `web_up`, and emit the local-pod vars (`VERIFY_POD_USER`, `VERIFY_BRAIN_RECORD`, `RFACTORY_CONFIG=$STATE/config`, `VERIFY_ALLOWED_EMAILS`, `RFACTORY_APPROVERS`, `RFACTORY_ADMINS`, `VERIFY_MEMBER_EMAIL`) into `$STATE/env`; when unset (cluster mode), skip `web_up` and `podman inspect` cleanly during `on` and `off`, and make `status` (`:150`) report `cluster (no local pod)` when no `rfactory-web` container exists.
   - Verify by `shellcheck deploy/pod.sh deploy/k3d/k14-env.sh && node --test web/test/pod.test.js`.
   Deps: none
   Traps: preserve all existing `rfactory-web` flags and validations checked by `web/test/pod.test.js`; `k14-env.sh` runs with `set -euo pipefail` so missing `podman` or absent `rfactory-web` container in cluster mode must not fail `on`, `off`, or `status`.

4. `desktop/verify/verify.test.js:77-100,134-229,370-437` and `web/test/pod.test.js:12-34,115-129`:
   - In `desktop/verify/verify.test.js`:
     - Update the offline `readiness()` fake (`:161,222`) to use a valid loopback URL (`http://127.0.0.1:18080`), and add a test confirming `readiness.sh` uses `https://rfactory.freundcloud.org.uk` when `VERIFY_SERVER_URL` is unset.
     - Add offline unit tests covering:
       - `desktop/verify/auth.js`: default cluster URL, trailing-slash normalization, loopback HTTP allowed, non-loopback HTTP / path / query / fragment / userinfo rejected, `parseCookies` with single and chunked `_oauth2_proxy_0=...; _oauth2_proxy_1=...` cookies and CR/LF rejection, `resolveAuthHeader` cookie precedence and `session.json` origin match / origin mismatch / expired / loose mode (`0644`) rejection without printing token bytes.
       - `desktop/verify/lib.sh`: `VERIFY_SERVER_URL` default, `verify_server_url` allow/reject matrix, `approver` cookie-on-stdin and `session.json` bearer fallback (verifying token is never in curl argv), `admin` refusing `session.json` fallback, and `liveview.sh` mapping `https://` to `wss://`.
       - `desktop/verify/callevents.js`: bearer auth from temp `XDG_CONFIG_HOME` `session.json` against a local loopback server (confirming `Authorization: Bearer` arrives and `302` still exits `2`) and refusal of mismatched origin or non-loopback `http://`.
       - Static guard test: assert no file in `desktop/verify/` hardcodes `127.0.0.1:4180`, `deploy/k3d/k14-env.sh` defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`, and `deploy/pod.sh` does not hardcode `--redirect-url=http://127.0.0.1:4180/oauth2/callback`.
   - In `web/test/pod.test.js`:
     - Capture the `rfactory-oauth2-proxy` run line in `run()` alongside `web`.
     - Add tests verifying `deploy/pod.sh up` omits `--redirect-url` by default (never passing `http://127.0.0.1:4180/oauth2/callback`), keeps `--skip-jwt-bearer-tokens=true`, passes `--redirect-url` when `RFACTORY_REDIRECT_URL` is valid (`https://...` or loopback `http://...` ending in `/oauth2/callback`), and exits `2` on invalid `RFACTORY_REDIRECT_URL`.
   - Verify by `node --test desktop/verify/verify.test.js web/test/pod.test.js`.
   Deps: 1, 2, 3
   Traps: keep every test 100% offline with temp `XDG_CONFIG_HOME` (`0700`) and `session.json` (`0600`) cleaned up in `finally`; never read the host user's real `~/.config/rfactory/session.json`.

5. **Lead — Docs, full regression check, and graph rebuild** (`deploy/k3d/README.md:193-213`, `docs/operator-guide.md:13-20`, `graphify-out/**`):
   - Update `deploy/k3d/README.md` to document `https://rfactory.freundcloud.org.uk` as the default `VERIFY_SERVER_URL`, signing in via the cluster host's own `oauth2-proxy` callback (or `rfactory login`), and using `K14_LOCAL_POD=1` + `rfactory login --url http://127.0.0.1:4180` (or `RFACTORY_REDIRECT_URL`) only when explicitly testing against a local `deploy/pod.sh` pod.
   - Update `docs/operator-guide.md` under Cluster deployment with a short note that `desktop/verify/` defaults to `https://rfactory.freundcloud.org.uk` and no longer uses the retired `127.0.0.1:4180` callback.
   - Run the full affected test suites and shellcheck, then run `graphify update .` once after all edits.
   - Verify by `shellcheck desktop/verify/*.sh deploy/pod.sh deploy/k3d/k14-env.sh && node --test desktop/verify/verify.test.js web/test/pod.test.js core/test/rfactory.test.js`.
   Deps: 1, 2, 3, 4
   Traps: public repo (`README.md` and `docs/` are public) — include no secrets, emails, or real meeting links.

## Post-merge

1. **Lead (manager only, after owner OK) — Live cluster sign-in baseline:**
   - Check unauthenticated redirect: `curl -sS -o /dev/null -D - https://rfactory.freundcloud.org.uk/ | grep -i '^location:'` confirms `302` to Keycloak with `redirect_uri=https%3A%2F%2Frfactory.freundcloud.org.uk%2Foauth2%2Fcallback`.
   - Check authenticated verify call with `VERIFY_SERVER_URL` unset (using cluster default and either `VERIFY_APPROVER_COOKIE` from signing in at `https://rfactory.freundcloud.org.uk` or `rfactory login`): `bash -c '. desktop/verify/lib.sh; approver GET /api/config' | jq '{commit,projects}'` returns valid JSON.
2. **Lead (manager only, after owner OK and an agent-bus announcement) — Remove `127.0.0.1:4180` callback from Keycloak client `rfactory`:**
   - Post on the agent bus announcing the Keycloak client `rfactory` update before making any change.
   - With `kcadm.sh` against realm `factory`, inspect and save (outside git) the current `redirectUris` and non-secret configuration of client `rfactory` plus the realm's client list.
   - Update ONLY `redirectUris` on client `rfactory` to remove `http://127.0.0.1:4180/oauth2/callback`. Leave `https://rfactory.freundcloud.org.uk/oauth2/callback`, every other entry of client `rfactory`, and every other Keycloak client as it is.
   - Re-verify live:
     - `https://rfactory.freundcloud.org.uk` sign-in and `approver GET /api/config` (with `VERIFY_SERVER_URL` unset) still succeed.
     - Requesting Keycloak's authorization endpoint for `client_id=rfactory` with `redirect_uri=http%3A%2F%2F127.0.0.1%3A4180%2Foauth2%2Fcallback` is rejected (`Invalid parameter: redirect_uri`).
     - Re-inspect client `rfactory` and the realm client list to confirm every other entry stayed identical.
   - Tick O5 on issue #103 with the non-secret verification output and close #103.

## Tests

- `shellcheck desktop/verify/*.sh deploy/pod.sh deploy/k3d/k14-env.sh` — 0 warnings, exit 0.
- `node --test desktop/verify/verify.test.js` — all existing and new tests pass.
- `node --test web/test/pod.test.js` — all existing and new tests pass.
- `node --test core/test/rfactory.test.js` — unchanged, all tests pass.

## Rollback

- Code/docs: revert the PR commit on `main`. No cluster manifests, web server routes, or npm lockfiles change.
- Keycloak (if needed, after owner OK and an agent-bus post): restore the saved `redirectUris` on client `rfactory` using `kcadm.sh` in realm `factory`.

## Deviations

None yet.

## Evidence

- Pending implementation.

## Review triage

- Pending plan and diff reviews (`codex`, `agy`).
