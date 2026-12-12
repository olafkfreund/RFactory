---
status: draft
issue: 103
author: olafkfreund
---

# Intent: Move desktop verify sign-in off the retired 127.0.0.1:4180 Keycloak callback

## Problem

Follow-up A from #37 (plan step 9.5).

RFactory moved from the p620 local Podman pod (`http://127.0.0.1:4180`) into the `k3d-factory` cluster at `https://rfactory.freundcloud.org.uk` in #33, and the p620 pod was shut down on 2026-11-24. On 2026-12-12 the p620 podman store held no `rfactory` images or volume, and nothing listens on `4180` (#37). The Keycloak client `rfactory` still lists the `http://127.0.0.1:4180/oauth2/callback` redirect URI left over from that retired pod.

Today, the desktop verification tooling still assumes that retired local pod and callback:

- `deploy/k3d/k14-env.sh` hardcodes `VERIFY_SERVER_URL=http://127.0.0.1:4180` and unconditionally tries to inspect and restart a local `deploy/pod.sh` pod on p620.
- `desktop/verify/lib.sh`, `desktop/verify/callevents.js`, and the verify scripts have no default for `VERIFY_SERVER_URL` (requiring callers to supply it every time), document `http://host:port`, and have no way to authenticate to a fresh local pod once the `127.0.0.1:4180` Keycloak callback is removed.
- `desktop/verify/liveview.js` only parses a single `name=value` cookie into headless Chrome, which breaks when cluster `oauth2-proxy` splits large HTTPS session cookies across multiple `;`-separated cookies (`_oauth2_proxy_0=...; _oauth2_proxy_1=...`).
- `deploy/pod.sh` still hardcodes `--redirect-url=http://127.0.0.1:4180/oauth2/callback`.

As a result, removing the retired `127.0.0.1:4180` callback from Keycloak client `rfactory` leaves the verify scripts and local development pod docs out of sync with the actual deployment.

## Proposed outcome

- **O1.** Every desktop verify script (`desktop/verify/lib.sh`, `e2e.sh`, `handover.sh`, `liveview.sh`, `profiles.sh`, `readiness.sh`, `secrets.sh`, `share.sh`) and `desktop/verify/callevents.js` defaults `VERIFY_SERVER_URL` to the cluster ingress (`https://rfactory.freundcloud.org.uk`), rejects unsafe base URLs (non-loopback cleartext `http://`, paths, queries, fragments, or embedded credentials), and allows overriding `VERIFY_SERVER_URL` for a fresh local pod on loopback.
- **O2.** Verification sign-in works against both the cluster deployment and a fresh local pod without the `http://127.0.0.1:4180/oauth2/callback` Keycloak entry: session cookies issued through the target host's own `oauth2-proxy` callback (`VERIFY_*_COOKIE`, including chunked HTTPS cookies in `desktop/verify/liveview.js`) work over HTTPS/WSS, and single-approver verify scripts also accept an origin-matched, unexpired, mode-`0600` `rfactory login` bearer session (`session.json`) when no cookie is provided.
- **O3.** `deploy/k3d/k14-env.sh` defaults `VERIFY_SERVER_URL` to `https://rfactory.freundcloud.org.uk` without starting a p620 pod unless explicitly opted in (`K14_LOCAL_POD=1`), and `deploy/pod.sh` no longer hardcodes `--redirect-url=http://127.0.0.1:4180/oauth2/callback`.
- **O4.** Script headers and operator docs (`desktop/verify/*.sh`, `desktop/verify/callevents.js`, `deploy/k3d/README.md`, `docs/operator-guide.md`) accurately describe the cluster default, host-owned `oauth2-proxy` callback sign-in, and local-pod override path without assuming `127.0.0.1:4180`.
- **O5.** On live Keycloak (realm `factory`), after an owner-approved agent-bus post, the lead removes only the `http://127.0.0.1:4180/oauth2/callback` redirect URI from client `rfactory` while leaving every other entry of client `rfactory` (and every other Keycloak client) as it is, and confirms live sign-in at `https://rfactory.freundcloud.org.uk` still works via `https://rfactory.freundcloud.org.uk/oauth2/callback` while Keycloak rejects `http://127.0.0.1:4180/oauth2/callback`.

## Affected users and systems

- Operators and leads running `desktop/verify/*.sh` and `desktop/verify/callevents.js` against the cluster deployment (`https://rfactory.freundcloud.org.uk`) or a local `deploy/pod.sh` development pod.
- Live Keycloak realm `factory`, confidential client `rfactory` (cluster `oauth2-proxy` callback stays; retired `127.0.0.1:4180` callback is removed by the lead).
- Offline verification suites (`desktop/verify/verify.test.js`, `web/test/pod.test.js`).

## Constraints

- **Smallest change only:** Reuse `core/src/rfactory-client.js` (`DEFAULT_URL`, `targetUrl`) and `core/src/rfactory-auth.js` (`readSession`) rather than inventing a second OIDC client or adding dependencies.
- **No production runtime or web server auth changes:** `web/server.js`, `web/desktop-routes.js`, and cluster `oauth2-proxy` manifests are not changed.
- **Keycloak hygiene:** Removing the `http://127.0.0.1:4180/oauth2/callback` redirect URI from client `rfactory` is strictly a lead step after owner OK and an agent-bus announcement. Every other entry of client `rfactory` (including `https://rfactory.freundcloud.org.uk/oauth2/callback`, its other fields, and every other Keycloak client) stays as it is.
- **Secret and transport safety:** Never send cookies or bearer tokens over cleartext `http://` to non-loopback hosts, never follow `302` login redirects automatically with credentials, never pass cookies or tokens in command-line arguments, and never print secret values in output or errors.
- **Role isolation:** Multi-user or admin-only scripts (`liveview.sh`, `profiles.sh`) must keep explicit per-role cookies so distinct roles are never silently collapsed into a single CLI session.

## Open questions

1. **Default `VERIFY_SERVER_URL`:** Should `VERIFY_SERVER_URL` default to `https://rfactory.freundcloud.org.uk` across `desktop/verify/lib.sh`, `desktop/verify/callevents.js`, and `deploy/k3d/k14-env.sh`?
   *Recommended answer:* Yes — matches `core/src/rfactory-client.js:4` (`DEFAULT_URL`) and the cluster deployment from #33, while keeping `VERIFY_SERVER_URL` overridable for any HTTPS or loopback local-pod URL.
2. **Authenticating against a fresh local pod after callback removal:** Once `http://127.0.0.1:4180/oauth2/callback` is removed from Keycloak client `rfactory`, how should single-approver verify scripts sign in to a local `deploy/pod.sh` pod?
   *Recommended answer:* Fall back to an origin-matched, unexpired, mode-`0600` `rfactory login` session (`session.json`, issued by public client `rfactory-cli` via Device Authorization Grant with no redirect URI) when `VERIFY_APPROVER_COOKIE` is unset, using `deploy/pod.sh`'s existing `--skip-jwt-bearer-tokens=true` flag, while also supporting `RFACTORY_REDIRECT_URL` when a local pod is fronted by a host with a registered callback.
3. **Pod-specific checks in `liveview.sh` and `secrets.sh`:** `liveview-revoke-5s` restarts `deploy/pod.sh` and `secrets.sh` reads `podman logs rfactory-web`. Should this slice rewrite those two checks to mutate cluster Secrets and read cluster pod logs?
   *Recommended answer:* No — keep this slice focused on sign-in and removing the `127.0.0.1:4180` callback dependency. Keep `liveview.sh` and `secrets.sh` compatible with cluster HTTPS/WSS and chunked cookies, and gate `k14-env.sh`'s local pod behind `K14_LOCAL_POD=1`.
