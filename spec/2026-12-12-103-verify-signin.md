---
status: draft
issue: 103
intent: intent/2026-12-12-103-verify-signin.md
---

# Spec: Move desktop verify sign-in off the retired 127.0.0.1:4180 Keycloak callback

## Design

### 1. Audit of existing `127.0.0.1:4180` and p620-pod assumptions

Every reference across `desktop/verify/`, `deploy/`, and docs was audited:

| File and lines | Current assumption | Change in this slice |
|---|---|---|
| `desktop/verify/lib.sh:10-29,49-66` | No default for `VERIFY_SERVER_URL`; no scheme/path validation; cookie-only auth | Default `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`; add pure-bash `verify_server_url` and `web_auth_header` + `need_approver_auth` with origin-matched CLI session fallback for `approver()`. |
| `desktop/verify/callevents.js:4,42-57` | Requires `VERIFY_SERVER_URL` and `VERIFY_APPROVER_COOKIE` with no default or scheme check | Default to `https://rfactory.freundcloud.org.uk`, validate base URL, and accept either `VERIFY_APPROVER_COOKIE` or origin-matched `session.json` via `desktop/verify/auth.js`. |
| `desktop/verify/liveview.js:9-14,48-51` | Splits `LV_COOKIE` on a single `=`, corrupting chunked `; `-separated `oauth2-proxy` cookies over HTTPS | Parse `;`-separated cookie pairs with `parseCookies(cookie, url)` before calling `context.addCookies(...)`. |
| `desktop/verify/liveview.sh:9,32-33,43-44` | Header doc says `VERIFY_SERVER_URL (http://host:port, no path)`; no URL validation | Validate `VERIFY_SERVER_URL` via `verify_server_url`; update header doc (`https://rfactory.freundcloud.org.uk` default; `WS=${BASE/#http/ws}` already maps `https://` to `wss://`). Keep explicit per-role cookies. |
| `desktop/verify/e2e.sh:13,23,32,75,108-109` | Requires `VERIFY_SERVER_URL` and `VERIFY_APPROVER_COOKIE`; raw `printf 'cookie:'` for SSE | Use `need_approver_auth`, validate `VERIFY_POD_SERVER_URL` when set, and pipe `web_auth_header` into `curl -sSN -H @-`. |
| `desktop/verify/{handover,readiness,secrets,share}.sh` | `need_env ... VERIFY_SERVER_URL VERIFY_APPROVER_COOKIE ...`; header docs omit default | Use `need_approver_auth` and update `# Env:` header comments to document the cluster default and cookie/CLI-session auth. |
| `desktop/verify/profiles.sh:9,22` | `need_env ... VERIFY_SERVER_URL VERIFY_ADMIN_COOKIE ...`; header doc omits default | Validate `VERIFY_SERVER_URL` via `verify_server_url`, keep explicit `VERIFY_ADMIN_COOKIE`, and update `# Env:` comment. |
| `deploy/k3d/k14-env.sh:24-35,91-154` | Hardcodes `VERIFY_SERVER_URL=http://127.0.0.1:4180` (`:113`) and unconditionally inspects/restarts local `deploy/pod.sh` | Default `VERIFY_SERVER_URL=${VERIFY_SERVER_URL:-https://rfactory.freundcloud.org.uk}`; run local `deploy/pod.sh` only when `K14_LOCAL_POD=1` (in which case `VERIFY_SERVER_URL` defaults to `http://127.0.0.1:4180`). |
| `deploy/pod.sh:2-6,155-165` | Hardcodes `--redirect-url=http://127.0.0.1:4180/oauth2/callback` (`:161`) | Omit `--redirect-url` by default so `oauth2-proxy` derives `<scheme>://<host>/oauth2/callback` from the request Host (and keeps `--skip-jwt-bearer-tokens=true` at `:162` for callback-free `rfactory login` auth); pass `--redirect-url` only when `RFACTORY_REDIRECT_URL` is explicitly set and valid. |
| `deploy/k3d/README.md:193-213`, `docs/operator-guide.md:13-20` | Describe p620 pod setup without documenting cluster verify default or callback removal | Document cluster ingress default (`https://rfactory.freundcloud.org.uk`), host-owned `oauth2-proxy` callback sign-in, `rfactory login` for local pods, and `K14_LOCAL_POD=1`. |

### 2. Base URL default and validation

- **Default:** `https://rfactory.freundcloud.org.uk` (matching `core/src/rfactory-client.js:4`, `DEFAULT_URL`).
- **Validation rule (enforced identically in `desktop/verify/auth.js` and pure bash in `desktop/verify/lib.sh`):**
  - Strip trailing `/` characters.
  - Require `https://` for any non-loopback host.
  - Allow cleartext `http://` only for loopback hosts (`127.0.0.1`, `localhost`, `[::1]`) with an optional port.
  - Reject embedded credentials (`user:pass@`), non-empty path segments (e.g. `https://rfactory.freundcloud.org.uk/foo`), query strings (`?`), fragments (`#`), and whitespace/control characters.
  - In `desktop/verify/auth.js`, reuse `targetUrl` from `core/src/rfactory-client.js:9-20` and additionally reject `url.pathname !== '/'`.
  - Pure-bash validation in `desktop/verify/lib.sh` avoids spawning `node` when a cookie is already supplied, keeping existing fake-`node` tests in `desktop/verify/verify.test.js:120-229` working without modification to the test harness contract.

### 3. Sign-in paths without `127.0.0.1:4180/oauth2/callback`

Two complementary authentication paths work through the target host's own `oauth2-proxy`, with zero changes to `web/server.js` or cluster manifests:

1. **Host-owned `oauth2-proxy` callback (session cookie — primary path for cluster ingress and multi-user scripts):**
   - Signing in at `${VERIFY_SERVER_URL}` (default `https://rfactory.freundcloud.org.uk`) follows that host's own `oauth2-proxy` callback (`https://rfactory.freundcloud.org.uk/oauth2/callback`, already registered on Keycloak client `rfactory`).
   - Callers supply `VERIFY_APPROVER_COOKIE` (and `VERIFY_MEMBER_COOKIE`, `VERIFY_NONMEMBER_COOKIE`, `VERIFY_ADMIN_COOKIE` where distinct roles are needed) in mode-`0600` `~/.config/rfactory-verify/owner.env` or the environment.
   - `desktop/verify/lib.sh` sends `cookie: <value>` via `curl -H @-` on stdin (rejecting CR/LF), with `origin: <base>` and `x-rfactory-action: 1`, and never passes `-L` so a `302` to Keycloak is never followed with credentials.
   - `desktop/verify/liveview.js` uses `parseCookies(cookie, url)` from `desktop/verify/auth.js` to split `;`-delimited cookie pairs (e.g. `_oauth2_proxy_0=...; _oauth2_proxy_1=...`) before calling Playwright's `context.addCookies(...)`.

2. **Callback-free bearer session (`rfactory login` — works for both cluster ingress and a fresh local pod):**
   - Both the cluster `oauth2-proxy` (`factory-gitops`) and `deploy/pod.sh:162` enable `--skip-jwt-bearer-tokens=true`, and Keycloak public client `rfactory-cli` (Device Authorization Grant, RFC 8628, audience `rfactory`) requires **no** redirect URI callback.
   - When `VERIFY_APPROVER_COOKIE` is unset, `approver()`, `e2e.sh`, `readiness.sh`, `handover.sh`, `share.sh`, `secrets.sh`, and `callevents.js` resolve an `Authorization: Bearer <access_token>` header through `desktop/verify/auth.js`, which reuses `readSession()` from `core/src/rfactory-auth.js:19-37` (`O_RDONLY | O_NOFOLLOW | O_NONBLOCK`, current UID, mode `0600`, token charset check, `expires_at > Date.now()`) and requires `new URL(session.url).origin === new URL(baseUrl).origin`.
   - `lib.sh` reads that header from `node "$ROOT/desktop/verify/auth.js" header "$base"` and pipes it to `curl -H @-` on stdin; the token never appears in `argv`, stdout logs, or error output.
   - `admin()` (`profiles.sh`) and multi-user role cookies (`liveview.sh`) do **not** fall back to `session.json`, preserving explicit role separation.

### 4. Local pod (`deploy/pod.sh`) and k14 test mode (`deploy/k3d/k14-env.sh`)

- **`deploy/pod.sh:155-165`:** Remove the hardcoded `--redirect-url=http://127.0.0.1:4180/oauth2/callback`. Add optional `RFACTORY_REDIRECT_URL`: when set, validate it (`https://` or loopback `http://`, ending in `/oauth2/callback`, no whitespace/control chars) and pass `--redirect-url="$RFACTORY_REDIRECT_URL"`; when unset, omit `--redirect-url` so `oauth2-proxy` derives `<scheme>://<host>/oauth2/callback` from the request Host while `--skip-jwt-bearer-tokens=true` continues authenticating `rfactory login --url http://127.0.0.1:4180` bearer tokens with no callback.
- **`deploy/k3d/k14-env.sh`:** Default `VERIFY_SERVER_URL=${VERIFY_SERVER_URL:-https://rfactory.freundcloud.org.uk}` in `$STATE/env`. Gate `web_up` and `podman inspect` behind `K14_LOCAL_POD=1` (off by default); when `K14_LOCAL_POD=1`, default `VERIFY_SERVER_URL` to `http://127.0.0.1:4180` and manage the local pod as before. In `status`, fall back to `cluster` if no `rfactory-web` Podman container exists.

### 5. Live Keycloak cleanup (Lead post-merge step)

- Performed exclusively by the lead after owner OK and an agent-bus post.
- Inspect Keycloak realm `factory` client `rfactory` with `kcadm.sh`, capture its current `redirectUris` and full non-secret client representation plus the realm's client list, remove only `http://127.0.0.1:4180/oauth2/callback` from `redirectUris` on client `rfactory`, and leave every other entry of client `rfactory` (including `https://rfactory.freundcloud.org.uk/oauth2/callback` and all other fields) and every other Keycloak client as it is.

## Alternatives rejected

- **Adding a browser automation login script (username/password form fill against Keycloak) to `desktop/verify/`:** Rejected. Storing or scripting interactive Keycloak user credentials in verify scripts adds credential-handling risk and breaks with MFA or IdP federation (e.g. GitHub SSO verified in #33). Reusing the host's own `oauth2-proxy` cookie flow plus `rfactory login`'s existing RFC 8628 device flow keeps passwords out of scripts and avoids duplicating OIDC code.
- **Keeping `http://127.0.0.1:4180/oauth2/callback` or registering a new localhost callback on Keycloak client `rfactory`:** Rejected. The issue explicitly requires removing the `127.0.0.1:4180` callback from client `rfactory` and leaving every other client entry unchanged.
- **Rewriting `liveview.sh` (`liveview-revoke-5s`) and `secrets.sh` (`podman logs rfactory-web`) to mutate live cluster Secrets/pods:** Rejected for this slice. Mutating cluster roles during a live test impacts shared cluster users and belongs in a separate operational design; keeping `K14_LOCAL_POD=1` preserves those pod-level checks when explicitly requested.
- **Allowing `admin()` and `liveview.sh` to fall back to `session.json`:** Rejected. `liveview.sh` tests three distinct identities (member, non-member, approver) simultaneously, and `profiles.sh` requires an explicit admin identity; falling back to a single CLI session could silently test the wrong role.

## Risks

- **Breaking offline fake-`node` tests in `desktop/verify/verify.test.js`:** `bash()` (`:120-128`) and `readiness()` (`:134-229`) replace `node` in `PATH` with minimal shims. *Mitigation:* keep `verify_server_url` and cookie-present `web_auth_header` in pure bash in `lib.sh`, invoking `desktop/verify/auth.js` only when `WEB_COOKIE` is unset.
- **Accidental mutation of another Keycloak client entry or removing the cluster callback:** Would lock users out of `https://rfactory.freundcloud.org.uk` or break other Factory apps on p620/k3d-factory. *Mitigation:* lead captures the full pre-edit `redirectUris` and client representation before `kcadm.sh update`, removes only the `http://127.0.0.1:4180/oauth2/callback` redirect URI on client `rfactory` after an agent-bus post, and immediately verifies `https://rfactory.freundcloud.org.uk` login, `127.0.0.1:4180` rejection, and that every other entry of client `rfactory` is unchanged.
- **Cookie or bearer token leakage into logs, `argv`, or untrusted hosts:** *Mitigation:* pass auth headers exclusively via `curl -H @-` on stdin or Node `fetch`/`WebSocket` headers, validate HTTPS or loopback-only HTTP before sending any header, enforce origin match on `session.json`, keep `redirect: 'manual'` / no `curl -L`, and reject CR/LF in cookie values.
- **`oauth2-proxy` in `deploy/pod.sh` without `--redirect-url`:** If a local pod is accessed over a browser without `RFACTORY_REDIRECT_URL`, Keycloak rejects `127.0.0.1:4180/oauth2/callback` by design after O5. *Mitigation:* document `rfactory login --url http://127.0.0.1:4180` (uses `--skip-jwt-bearer-tokens=true`, no redirect) and optional `RFACTORY_REDIRECT_URL` in `deploy/pod.sh` and `deploy/k3d/README.md`.

## Verification

- **O1:** `node --test desktop/verify/verify.test.js` verifies `VERIFY_SERVER_URL` defaults to `https://rfactory.freundcloud.org.uk` in both `desktop/verify/lib.sh` and `desktop/verify/callevents.js`, accepts `https://` and loopback `http://` overrides (stripping trailing `/`), and rejects non-loopback `http://`, paths, queries, fragments, and embedded credentials before sending any request.
- **O2:** `node --test desktop/verify/verify.test.js` verifies cookie auth via stdin (`cookie:` precedence, CR/LF rejection), chunked cookie parsing (`_oauth2_proxy_0=...; _oauth2_proxy_1=...`) in `liveview.js` + `https://` -> `wss://` in `liveview.sh`, and origin-matched mode-`0600` `session.json` bearer fallback (`authorization: Bearer`) in `lib.sh`, `auth.js`, and `callevents.js` (with mismatched origin, expired session, loose mode `0644`, and `admin()` fallback all rejected).
- **O3:** `shellcheck desktop/verify/*.sh deploy/pod.sh deploy/k3d/k14-env.sh` and `node --test web/test/pod.test.js desktop/verify/verify.test.js` verify `deploy/pod.sh` omits hardcoded `--redirect-url=http://127.0.0.1:4180/oauth2/callback` while retaining `--skip-jwt-bearer-tokens=true` and validated `RFACTORY_REDIRECT_URL`, and `deploy/k3d/k14-env.sh` defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk` and gates local pod management behind `K14_LOCAL_POD=1`.
- **O4:** Manual diff inspection plus `verify.test.js` assertion confirm `desktop/verify/` and `deploy/k3d/k14-env.sh` no longer default to `http://127.0.0.1:4180`, and `deploy/k3d/README.md` + `docs/operator-guide.md` document the cluster default and local-pod override.
- **O5:** Post-merge live lead check on `k3d-factory` / Keycloak realm `factory` (after owner OK and agent-bus post): unauthenticated `GET https://rfactory.freundcloud.org.uk/` redirects to `https://rfactory.freundcloud.org.uk/oauth2/callback`, authenticated `lib.sh` `approver GET /api/config` succeeds with `VERIFY_SERVER_URL` unset, `http://127.0.0.1:4180/oauth2/callback` is removed from Keycloak client `rfactory` and rejected by Keycloak's authorization endpoint, and every other client entry is verified unchanged.
