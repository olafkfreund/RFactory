---
status: approved
issue: 103
author: olafkfreund
---

# Intent: Move desktop verify sign-in to the cluster and retire the 127.0.0.1:4180 Keycloak callback

## Problem

Follow-up A from #37 (plan step 9.5).

RFactory moved from the p620 local Podman pod (`http://127.0.0.1:4180`) into the `k3d-factory` cluster at `https://rfactory.freundcloud.org.uk` in #33, and the p620 pod was shut down on 2026-11-24. On 2026-12-12 the p620 podman store held no `rfactory` images or volume, and nothing listens on `4180` (#37). The Keycloak client `rfactory` still lists `http://127.0.0.1:4180/oauth2/callback` because the desktop verify tooling has not yet been verified against the cluster ingress without that callback.

Today, several gaps prevent safely verifying cluster sign-in and removing the retired callback:

- There is no read-only authenticated probe in `desktop/verify/` that defaults to the cluster ingress (`https://rfactory.freundcloud.org.uk`), fails on HTTP errors or login redirects, and checks `/api/config` using a fresh session cookie from the cluster's own `oauth2-proxy` callback.
- `desktop/verify/lib.sh` `web()` does not fail on HTTP errors (`302`, `401`, `403`, `4xx`, `5xx`), does not disable `curl` globbing (`--globoff`), and does not validate `VERIFY_SERVER_URL` through a canonical-origin parser shared with Node (`desktop/verify/callevents.js`).
- Pod-specific and mutating scripts (`liveview.sh`, `secrets.sh`, `e2e.sh`, and the k14 local-pod scripts) do not fail closed before side effects if accidentally pointed at a non-loopback origin.
- `desktop/verify/liveview.js` splits `LV_COOKIE` on a single `=` instead of `;`-separated cookie chunks (breaking chunked HTTPS `oauth2-proxy` session cookies in `page` mode) and exits on `require()`.

## Proposed outcome

- **O1.** One shared, side-effect-free canonical-origin parser (`desktop/verify/origin.js`) is used by both shell (`desktop/verify/lib.sh`) and Node (`desktop/verify/callevents.js`), rejecting forbidden raw URL components before canonicalizing, disabling `curl` globbing (`--globoff`), and passing the same malformed-input test table in both Node and shell.
- **O2.** Cluster sign-in is proven by one read-only authenticated probe (`desktop/verify/signin.sh`) that defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`, sends only a fresh session's cookie on stdin with no redirect following, fails on any non-200 HTTP status (`lib.sh` `web()` fails on HTTP errors), asserts the expected `/api/config` fields while guarding `jq` against error objects and empty input, and records only status and results (never headers or cookies); read-only `desktop/verify/callevents.js` also defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk`.
- **O3.** Pod-specific and mutating scripts (`liveview.sh`, `secrets.sh`, `e2e.sh`, `handover.sh`, `profiles.sh`, `share.sh`) stay explicitly targeted at a loopback local pod and fail before any side effect if pointed at a non-loopback origin, and no mutating script (including `readiness.sh`) defaults `VERIFY_SERVER_URL` to production; `desktop/verify/liveview.js` installs chunked `;`-separated `oauth2-proxy` cookies in real `page` mode using the parser from side-effect-free `desktop/verify/origin.js`.
- **O4.** A new `Verify sign-in` subsection in `docs/operator-guide.md` documents cluster sign-in through the host's own `oauth2-proxy` callback, per-role cookies, the read-only probe, and the loopback-only boundary for pod-specific/mutating scripts, while leaving `deploy/k3d/README.md`'s k11 procedure untouched.
- **O5.** Post-merge, the lead completes a fresh browser login on `https://rfactory.freundcloud.org.uk` and passes `desktop/verify/signin.sh`, posts on the agent bus and removes only `http://127.0.0.1:4180/oauth2/callback` from Keycloak client `rfactory`'s `redirectUris` (leaving every other entry of the client as it is), then completes another fresh browser login and `desktop/verify/signin.sh` pass while confirming Keycloak rejects `http://127.0.0.1:4180/oauth2/callback`.

## Affected users and systems

- Operators and leads running `desktop/verify/` checks against the cluster deployment (`https://rfactory.freundcloud.org.uk`) or an explicitly targeted loopback local pod.
- Live Keycloak realm `factory`, confidential client `rfactory` (only `http://127.0.0.1:4180/oauth2/callback` is removed post-merge; every other entry stays as it is).
- Offline verification suite (`desktop/verify/verify.test.js`) and operator documentation (`docs/operator-guide.md`).

## Constraints

- **Cluster sign-in uses the host's own `oauth2-proxy` callback and per-role cookies:** Do not add a bearer/CLI-session fallback, a token-printing CLI, `RFACTORY_REDIRECT_URL`, or edits to `deploy/pod.sh`, `deploy/k3d/k14-env.sh`, or `deploy/k3d/README.md`.
- **Nothing mutating defaults to production:** Pod-specific and mutating verify scripts must require an explicit `VERIFY_SERVER_URL`, and pod-specific/k14 local scripts must fail closed before any side effect if pointed at a non-loopback origin.
- **No production runtime or web server changes:** `web/server.js`, `web/desktop-routes.js`, `core/`, and cluster manifests stay untouched.
- **Keycloak hygiene:** Removing `http://127.0.0.1:4180/oauth2/callback` from client `rfactory`'s `redirectUris` is a post-merge lead step after owner OK and an agent-bus post. Every other entry of client `rfactory` and every other Keycloak client stays as it is.
- **Credential and output safety:** Never send cookies over cleartext `http://` to non-loopback hosts, never follow `302` redirects automatically, never pass cookies in command-line arguments, and never print response headers or cookies.

## Open questions

None — scope settled by the lead decision (owner pre-approved): sign in against the cluster via the host's own `oauth2-proxy` callback and per-role cookies, keep chunked-cookie support, prove cluster sign-in with one read-only probe, fail closed on non-loopback origins in pod-specific/mutating scripts, and leave `deploy/pod.sh`, `deploy/k3d/k14-env.sh`, and `deploy/k3d/README.md` untouched.
