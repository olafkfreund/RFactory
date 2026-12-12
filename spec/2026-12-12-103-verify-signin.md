---
status: approved
issue: 103
intent: intent/2026-12-12-103-verify-signin.md
---

# Spec: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback

## Design

### 1. Audit of `desktop/verify/` and docs

| File and lines | Current behaviour | Change in this slice |
|---|---|---|
| `desktop/verify/origin.js` (new) | No shared origin or chunked-cookie parser | Side-effect-free module exporting `DEFAULT_CLUSTER_ORIGIN`, `parseOrigin`, and `parseCookies`, plus CLI entrypoint used by `lib.sh`. |
| `desktop/verify/lib.sh:49-66` | `web()` does not validate `VERIFY_SERVER_URL`, lacks `--globoff`, ignores HTTP error status codes, and does not check CR/LF in cookies | Add `verify_origin` / `require_loopback_origin` backed by `origin.js`; harden `web()` (`--globoff`, no redirect following, fail on non-2xx HTTP status, expose `WEB_STATUS`, reject CR/LF in `WEB_COOKIE`, never print headers or cookies). |
| `desktop/verify/signin.sh` (new) | No read-only cluster sign-in probe | Single read-only probe defaulting `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`, using a fresh session cookie on stdin (`VERIFY_APPROVER_COOKIE`), asserting HTTP `200` and `/api/config` fields with guarded `jq`, recording only status and results. |
| `desktop/verify/callevents.js:4,42-57` | No default `VERIFY_SERVER_URL`; no origin validation | Default `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk` and validate via `parseOrigin` from `origin.js`; keep `redirect: 'manual'` and cookie auth. |
| `desktop/verify/liveview.js:9-14,43-63,97` | Single-`=` cookie split corrupts chunked cookies; exits on `require()` (`:12,97`) | Import `parseCookies` from `origin.js`, guard CLI execution with `require.main === module`, and export `runPage` so tests exercise the real `page`-mode cookie installation with two sentinel chunks. |
| `desktop/verify/liveview.sh:9,32-44` | Doc says `http://host:port`; no loopback guard before `source-guard.sh` / `new_desktop` | Call `require_loopback_origin "$VERIFY_SERVER_URL"` before any side effect; keep explicit per-role cookies (`VERIFY_MEMBER_COOKIE`, `VERIFY_NONMEMBER_COOKIE`, `VERIFY_APPROVER_COOKIE`). |
| `desktop/verify/secrets.sh:15,25` | No loopback guard before `nix build` / `new_desktop` | Call `require_loopback_origin "$VERIFY_SERVER_URL"` before any side effect. |
| `desktop/verify/e2e.sh:13,23,32,75,108-109` | No loopback guard before `curl` / `POST /api/call`; `curl` missing `--globoff` | Call `require_loopback_origin "$VERIFY_SERVER_URL"` (and `VERIFY_POD_SERVER_URL` when set) before any side effect; add `--globoff` to SSE `curl` calls. |
| `desktop/verify/{handover,profiles,share}.sh` | No loopback guard before `new_desktop` / `mk_profile` / `curl` | Call `require_loopback_origin "$VERIFY_SERVER_URL"` before any side effect; handle expected 404 JSON in `handover.sh:63` under fail-on-HTTP-error `web()`. |
| `desktop/verify/readiness.sh:4,37,224-229` | No origin validation; assumes `web()` exits 0 on 409 JSON | Validate explicit `VERIFY_SERVER_URL` via `verify_origin` (never defaults to production); distinguish HTTP 4xx/5xx JSON `.error` from transport/redirect failure in start check (`:224-229`). |
| `docs/operator-guide.md:13-20` | No verify sign-in instructions | Add `### Verify sign-in` subsection under `## Cluster deployment`. Leave `deploy/k3d/README.md` untouched. |

### 2. Shared canonical-origin parser (`desktop/verify/origin.js`)

One side-effect-free Node module (`desktop/verify/origin.js`, zero external dependencies) is the single source of truth for both Node (`callevents.js`, `liveview.js` tests) and shell (`lib.sh` via `node "$ROOT/desktop/verify/origin.js"`):

- **`DEFAULT_CLUSTER_ORIGIN`:** `'https://rfactory.freundcloud.org.uk'`.
- **Pre-canonicalization raw rejection (before `new URL()`):**
  - Reject non-string, empty (unless `defaultOrigin` is supplied), leading/trailing/embedded whitespace, and ASCII control chars (`[\x00-\x1f\x7f\s]`).
  - Reject backslashes (`\`), query (`?`), fragment (`#`), userinfo (`@`), and curl glob braces (`{`, `}`).
  - Require raw scheme prefix `https://` or `http://` (reject scheme-relative `//`, missing slashes `http:host`, or other schemes).
  - Strip at most one trailing `/` (reject double trailing `//`), then reject any `/` in the raw authority string (preventing `/./`, `/../`, or path segments from being normalized away by `new URL()`).
  - Parse the raw authority into raw host + optional raw port:
    - Reject empty port (`host:`) or non-numeric port; require `1 <= port <= 65535`.
    - For bracketed IPv6, allow only exact literal `[::1]` for loopback (reject malformed brackets or non-IPv6 bracket globs).
    - Define raw loopback strictly as `127.0.0.1`, `localhost` (case-insensitive), or `[::1]` — rejecting alternate/obfuscated forms that WHATWG `new URL()` would canonicalize to `127.0.0.1` (such as `127.1`, `0177.0.0.1`, `0x7f000001`, `2130706433`, `[::ffff:127.0.0.1]`, or `127.0.0.2`).
- **Post-parse invariants (`new URL()`):**
  - Verify `url.protocol` is `https:` or `http:`, `url.pathname === '/'`, and `!url.username && !url.password && !url.search && !url.hash`.
  - If `url.protocol === 'http:'`, require raw loopback (reject non-loopback cleartext `http://`).
  - If `loopbackOnly: true`, require raw loopback regardless of scheme (reject `https://rfactory.freundcloud.org.uk` and any other non-loopback host).
  - Return canonical `url.origin`.
- **CLI mode** (guarded by `if (require.main === module)`):
  - `node desktop/verify/origin.js [--default] [--loopback] -- <url>` prints the canonical origin on stdout and exits `0`, or prints a single-line reason (never echoing secrets) to stderr and exits `2`.

### 3. `lib.sh` hardening, loopback guards, and the read-only probe (`desktop/verify/signin.sh`)

- **Origin helpers in `desktop/verify/lib.sh`:**
  - `verify_origin [flags...] <url>`: invokes `node "$ROOT/desktop/verify/origin.js" "$@"`, returning the canonical origin or exiting non-zero.
  - `require_loopback_origin <url>`: runs `verify_origin --loopback -- "$1"`; used at the top of `liveview.sh`, `secrets.sh`, `e2e.sh` (for both `VERIFY_SERVER_URL` and optional `VERIFY_POD_SERVER_URL`), `handover.sh`, `profiles.sh`, and `share.sh` so every pod-specific and k14 mutating script fails closed **before any side effect** if pointed at a non-loopback origin.
  - Each URL-requiring entry point checks VERIFY_SERVER_URL presence first and canonicalizes it with the applicable guard, including the optional E2E pod URL, before need_kube, command checks or other external preflights. Report the variable and origin requirement on failure.
  - `readiness.sh` validates explicit `VERIFY_SERVER_URL` via `verify_origin -- "$VERIFY_SERVER_URL"` (never defaulting to production).
- **`web()` in `desktop/verify/lib.sh:49-58`:**
  - Validate only VERIFY_SERVER_URL, using its canonical value for both the request destination and the Origin header. Ignore inherited WEB_BASE. At the Teams POST and DELETE in e2e.sh pass the selected validated pod or VM origin explicitly via `VERIFY_SERVER_URL="$base" approver`.
  - A shared shell helper rejects empty `WEB_COOKIE` or any CR/LF (`$'\r'`, `$'\n'`) in `WEB_COOKIE` before sending. E2E applies the same check to VERIFY_APPROVER_COOKIE before any curl and before either SSE stream (:32,75).
  - Calls `curl -q --globoff -sS --max-time "${WEB_MAX:-60}" -X "$1" -H 'content-type: application/json' -H 'x-rfactory-action: 1' -H "origin: $base" -o "$tmp" -w '%{http_code}' -H @- "${data[@]}" "$base$2"` (never `-L`, cookie piped on stdin, temp body file cleaned up on return). The local data array is empty unless argument three is supplied, in which case it holds `--data "$3"` for callers including grant and readiness. Both direct SSE calls also start with `curl -q --globoff` to disable curlrc.
  - Sets `WEB_STATUS` to the numeric HTTP code, writes the body from `$tmp` to stdout, and returns `0` **only** when `WEB_STATUS` is `2xx` (`200 <= WEB_STATUS < 300`); returns `22` on non-2xx HTTP status (including `302` login redirects, `401`, `403`, `404`, `409`, `5xx`) and propagates curl's non-zero exit code on transport error.
  - Updates existing callers that intentionally assert an error JSON payload (`handover.sh:63` expecting 404 `not-found`, `readiness.sh:224-229` expecting 409 `busy`) to handle non-zero `web()` return cleanly without regressing failure reporting.
- **Read-only authenticated probe (`desktop/verify/signin.sh`):**
  - Sources `desktop/verify/lib.sh` and traps `verify_exit EXIT`.
  - Resolves `VERIFY_SERVER_URL` via `verify_origin --default -- "${VERIFY_SERVER_URL:-}"` (defaulting to `https://rfactory.freundcloud.org.uk`).
  - Requires a fresh session cookie in `VERIFY_APPROVER_COOKIE` (`need_env VERIFY_APPROVER_COOKIE`).
  - Calls `GET /api/config` through `approver` (no redirect following, `--globoff`, cookie on stdin) into a captured body + status, requiring exit `0` and HTTP `200` (not merely any 2xx).
  - Slurp exactly one JSON object, check the fields, and extract only the validated projects boolean in one pass: `jq -ers 'if length == 1 and (.[0] | type == "object" and (has("error") | not) and (.commit | type == "string") and (.projects | type == "boolean")) then (.[0].projects | tostring) else empty end'`. Reject parse errors and empty output; suppress parser diagnostics. The text values true and false both indicate successful extraction.
  - Prints only `PASS signin-config (HTTP 200; projects=<bool>)` or `FAIL signin-config: HTTP <status> <reason>` — **never** prints response headers, redirect locations, or cookies.

### 4. Chunked cookies in `desktop/verify/liveview.js`

- `parseCookies(cookieHeader, url)` lives in side-effect-free `desktop/verify/origin.js`:
  - Rejects CR/LF or NUL characters.
  - Splits on `;`, trims each segment, skips empty segments, splits each cookie on the first `=`, rejects segments with no `=` or empty name, and returns `[{ name, value, url }, ...]`.
- `desktop/verify/liveview.js` imports `{ parseCookies }` from `./origin.js`, wraps CLI execution in `if (require.main === module)` (eliminating exit-on-load at `:12,97`), and exposes `runPage(url, { cookie, chromium, executablePath })` so `desktop/verify/verify.test.js` runs the **real** `page`-mode installation path with two sentinel chunks (`_oauth2_proxy_0=...; _oauth2_proxy_1=...`) and asserts both chunks are passed to `context.addCookies(...)`.

### 5. Documentation (`docs/operator-guide.md`)

- Add a `### Verify sign-in` subsection under `## Cluster deployment` in `docs/operator-guide.md` documenting:
  - Signing into `https://rfactory.freundcloud.org.uk` through the cluster's own `oauth2-proxy` callback (`https://rfactory.freundcloud.org.uk/oauth2/callback`) and supplying per-role session cookies (`VERIFY_APPROVER_COOKIE`, etc., mode `0600`, never in git or argv).
  - Running the read-only probe `desktop/verify/signin.sh` (defaults to `https://rfactory.freundcloud.org.uk`) and `desktop/verify/callevents.js`.
  - That pod-specific and mutating verify scripts (`liveview.sh`, `secrets.sh`, `e2e.sh`, `handover.sh`, `profiles.sh`, `share.sh`) require an explicit loopback `VERIFY_SERVER_URL` and fail closed before any side effect on non-loopback origins.
- Leave `deploy/k3d/README.md` (and its k11 procedure) untouched.

### 6. Post-merge live Keycloak cleanup (Lead only)

1. Fresh browser login on `https://rfactory.freundcloud.org.uk` (following `https://rfactory.freundcloud.org.uk/oauth2/callback`), then run `desktop/verify/signin.sh` with that fresh session's cookie (and `VERIFY_SERVER_URL` unset) and confirm `PASS signin-config (HTTP 200; ...)`.
2. After owner OK and an agent-bus post, inspect client `rfactory` in Keycloak realm `factory` via `kcadm.sh`, save its pre-edit `redirectUris` outside git, and remove **only** `http://127.0.0.1:4180/oauth2/callback` from `redirectUris`. Every other entry of client `rfactory` and every other Keycloak client stays as it is.
3. Complete a second fresh browser login on `https://rfactory.freundcloud.org.uk`, re-run `desktop/verify/signin.sh` with the new fresh cookie (`PASS`, HTTP `200`), confirm Keycloak rejects `redirect_uri=http://127.0.0.1:4180/oauth2/callback` for client `rfactory`, and confirm every other entry of client `rfactory` is unchanged.

## Alternatives rejected

- **`rfactory login` bearer/session fallback (`session.json` / `Authorization: Bearer`), token-printing CLI (`auth.js header`), `RFACTORY_REDIRECT_URL`, `deploy/pod.sh` changes, and `deploy/k3d/k14-env.sh` local-pod lifecycle changes:** Rejected by lead scope decision. A single bearer session cannot give a fresh loopback pod the three distinct role cookies `desktop/verify/liveview.sh:32-33` needs (`VERIFY_MEMBER_COOKIE`, `VERIFY_NONMEMBER_COOKIE`, `VERIFY_APPROVER_COOKIE`), and changing local-pod/k14 lifecycle scripts is unnecessary to prove cluster sign-in and retire the `127.0.0.1:4180` callback.
- **Defaulting mutating verify scripts (`e2e.sh`, `liveview.sh`, `secrets.sh`, `handover.sh`, `profiles.sh`, `share.sh`, `readiness.sh`) to `https://rfactory.freundcloud.org.uk`:** Rejected. Defaulting mutating or pod-specific scripts to the production cluster risks unintended side effects on the live deployment; only read-only `signin.sh` and `callevents.js` default to the cluster ingress, while pod-specific/k14 mutating scripts fail closed on any non-loopback origin.
- **Maintaining separate bash regex and Node URL parsers:** Rejected. Divergent parsers risk smuggling bugs (e.g. WHATWG canonicalization of `127.1`, `0177.0.0.1`, `\`, or `/./`); sharing `desktop/verify/origin.js` guarantees identical behaviour and lets one malformed-input table test both paths.
- **Modifying `deploy/k3d/README.md`:** Rejected. Its k11 procedure is separate from cluster verify sign-in; sign-in documentation belongs in a new `Verify sign-in` subsection of `docs/operator-guide.md`.

## Risks

- **`lib.sh` `web()` failing on HTTP errors could break callers that inspect 4xx/5xx error JSON:** *Mitigation:* `web()` still prints the body before returning `22`, and callers that intentionally assert an error payload (`handover.sh:63`, `readiness.sh:224-229`, `share.sh:56`) handle the non-zero return explicitly and are covered by `verify.test.js`.
- **Existing `verify.test.js` shims replace `node` in `PATH` (`:120-229`):** *Mitigation:* `readiness()` delegates `*/origin.js` to the real `process.execPath` so `readiness.sh` exercises the real parser; `bash()` tests that exercise `verify_origin`/`web` use the real `node` binary while stubbing only `curl`.
- **Accidental edit of another entry on Keycloak client `rfactory`:** Could disrupt `https://rfactory.freundcloud.org.uk` login or other Factory clients. *Mitigation:* lead backs up pre-edit `redirectUris` outside git, posts on the agent bus, removes only `http://127.0.0.1:4180/oauth2/callback` from `redirectUris`, and immediately runs a fresh browser login and `signin.sh` check.
- **Header or cookie leakage from the sign-in probe:** *Mitigation:* `signin.sh` and `lib.sh` pass cookies only via stdin (`curl -H @-`), never use `-v`/`-i`/`-D`, and output only the numeric HTTP status and `PASS`/`FAIL` summary.

## Verification

- **O1:** `node --test desktop/verify/verify.test.js` runs the same malformed-input table (non-loopback `http://`, obfuscated loopback `127.1`/`0177.0.0.1`/`0x7f000001`/`[::ffff:127.0.0.1]`, userinfo `@`, paths `/foo`/`/./`/`//`, query `?`, fragment `#`, backslash `\`, whitespace/CR/LF, glob braces `{}`/`[a-z]`, invalid ports) against both `desktop/verify/origin.js` (Node) and `desktop/verify/lib.sh` `verify_origin` (shell), verifies `callevents.js` uses `origin.js`, and verifies `curl` receives `--globoff`.
- **O2:** `node --test desktop/verify/verify.test.js` runs `desktop/verify/signin.sh` against a local loopback test server for: HTTP `200` with valid `/api/config` (`PASS`), HTTP `302` redirect (fails without following), HTTP `401`/`500` (fails via `web()`), HTTP `200` with `{ "error": "forbidden" }` or empty body (fails via guarded `jq`), and verifies neither cookies nor headers appear in stdout/stderr; also verifies `signin.sh` and `callevents.js` default `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`.
- **O3:** `node --test desktop/verify/verify.test.js` verifies `liveview.sh`, `secrets.sh`, `e2e.sh`, `handover.sh`, `profiles.sh`, and `share.sh` fail before any side effect when given `VERIFY_SERVER_URL=https://rfactory.freundcloud.org.uk`, verifies `readiness.sh` refuses unset `VERIFY_SERVER_URL`, verifies `require('./desktop/verify/origin.js')` and `require('./desktop/verify/liveview.js')` have no exit-on-load side effects, and exercises `liveview.js`'s real `page`-mode installation with two sentinel cookie chunks (`_oauth2_proxy_0`, `_oauth2_proxy_1`).
- Under O2/O3, test conflicting WEB_BASE and VERIFY_SERVER_URL with two local listeners for signin.sh and grant. Assert exact POST bytes and Cookie at the checked listener and zero requests at the other. Exercise web() and both SSE calls with a temporary curlrc enabling location and verbose. Assert no redirect or header trace, and zero curl calls for CR/LF cookies at E2E startup.
- Under O2, accept each projects boolean and reject concatenated objects, a valid body with HTTP 201, and missing or mistyped commit or projects. Under O3, assert origin-specific failures and zero recorded preflights, including an invalid optional pod origin with a valid primary origin.
- **O4:** Diff check confirms `docs/operator-guide.md` has the new `Verify sign-in` subsection under `## Cluster deployment`, and `deploy/k3d/README.md`, `deploy/pod.sh`, and `deploy/k3d/k14-env.sh` have zero changes.
- **O5:** Post-merge live lead check on `https://rfactory.freundcloud.org.uk` and Keycloak realm `factory`: fresh browser login + `signin.sh` `PASS` before the Keycloak edit, agent-bus post, removal of only `http://127.0.0.1:4180/oauth2/callback` from client `rfactory`'s `redirectUris`, then a second fresh browser login + `signin.sh` `PASS`, rejection of `127.0.0.1:4180/oauth2/callback`, and confirmation that every other entry of client `rfactory` is unchanged.
