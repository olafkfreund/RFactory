---
status: approved
issue: 2
author: olafkfreund
---

# Intent: Standalone GitLab standup on the web page (slice S3 of #2)

Related: parent intent [`intent/2026-11-17-2-standalone-mode.md`](2026-11-17-2-standalone-mode.md), parent spec [`spec/2026-11-17-2-standalone-mode.md`](../spec/2026-11-17-2-standalone-mode.md), GitHub web standup [`plan/2026-11-26-2-web-github-standup.md`](../plan/2026-11-26-2-web-github-standup.md) (PR #77), and standalone Jira standup [`plan/2026-11-27-59-jira-confluence.md`](../plan/2026-11-27-59-jira-confluence.md) (PR #81).

## Problem

Standalone web standups work today for a GitHub repository (`source.kind: "github"`, PR #77) and for a Jira Cloud project (`source.kind: "jira"`, #59 slice 1), but teams whose work lives in GitLab cannot use RFactory without the Factories. Under `spec/2026-11-17-2-standalone-mode.md` ("### Slices"), GitLab (`S3`) is the next source after GitHub (`S1`).

Today `loadScope` rejects `source.kind: "gitlab"`, there is no GitLab source adapter or item mapper, and the web server and page only recognise `cfactory`, `github`, and `jira` sources.

## Proposed outcome

A signed-in member of a team running RFactory without any Factory service can open the web page and see a read-only standup for one GitLab project:

- **O1.** An admin configures one GitLab project in the scope file (`source.kind: "gitlab"`) with a `0600` token file holding a `read_api` token; invalid project paths, inline or environment-variable credentials, loose file permissions, and unsupported feature switches fail closed at start-up.
- **O2.** Issues and merge requests from that project are mapped onto `done`, `in_progress`, `blocked`, `left`, and `unknown` using the standalone precedence rules (explicit label/board status mapping, closed issues and merged MRs, `blocked` label, failing pipelines on open MRs, linked or open MRs, and open issues), keeping unmapped statuses and closed-unmerged MRs visible as `unknown`.
- **O3.** RFactory reads GitLab only with bounded `GET` requests pinned to `https://gitlab.com/api/v4/projects/<project>/`, enforces a single per-standup deadline, rejects redirects and oversized replies, filters every item to the configured project, and exposes no write path in code.
- **O4.** Opening the web page for a GitLab scope hides calls, review, actions, shares, investigations, notes, and desktop panels; `POST /api/standup` returns redacted items, counts, summary, truncation flag, and `fetched_at`, and non-allowlisted routes return 404 without touching source or Factory code.
- **O5.** Existing CFactory, GitHub, and Jira deployments behave identically when `source.kind` is not `"gitlab"`, and documentation (`README.md`, `docs/operator-guide.md`) includes a validated GitLab scope example.
- **O6.** In a lead-run live check against a real `gitlab.com` project using a `read_api` token file and with all Factory services blocked at the network layer, the page displays the project's standup, data age, and summary with no Factory dependency.

## Affected users and systems

- **People:** teams hosting their code and issues on GitLab who want a standalone RFactory standup without running CFactory, PFactory, AIFactory, or TFactory.
- **RFactory core (`core/`):** scope loader, redactor, item mapper, and a new read-only GitLab REST v4 source adapter.
- **RFactory web (`web/`):** standalone server composition, route allowlist, error mapping, environment-variable guard, and standalone page mode.
- **External:** `https://gitlab.com` REST API v4, accessed read-only with a user-supplied `read_api` token.
- **Unchanged:** cluster production deployments (which remain on CFactory until an operator switches a deployment's scope file), calls, brains, desktop VMs, and writes.

## Constraints

- **Independent:** must start and serve standups with CFactory, PFactory, AIFactory, and TFactory absent or unreachable.
- **Read-only and fail closed:** `GET`-only REST calls; no write path exists in code even if the token has broader scopes. Every CFactory-dependent switch (`writes_enabled`, `lookups_enabled`, `shares_enabled`, `investigations_enabled`, `notes_enabled`, `projects`, `agents`, `meeting_workspaces`, `RFACTORY_CALLS=1`, `RFACTORY_DESKTOP=1`) is refused.
- **Credentials:** token read only from an absolute `0600` regular file (non-blocking open + `fstat` check); refused in the scope JSON or in environment variables; never logged, returned in error messages, or sent to the browser; registered with `makeRedactor` and covered by `glpat-` pattern redaction.
- **No brain or model call:** like `web-github` and standalone `jira`, the server builds the summary from item counts and sends nothing to an LLM.
- **Off by default:** only `source.kind: "gitlab"` enters the new code path. Turning a GitLab scope on in production and running a live check against a real GitLab project are lead-only steps requiring owner approval.
- **Untrusted content:** issue/MR titles, labels, descriptions, and usernames are untrusted; the web UI writes them with `textContent` only (zero `innerHTML`) and links only strictly validated `https://gitlab.com/.../-/(issues|merge_requests)/<iid>` URLs.

## Open questions

1. **GitLab.com only vs self-hosted GitLab hosts in this slice?**
   - **Recommended answer:** Pin `https://gitlab.com` in this slice (mirroring Jira Cloud's single-host boundary `api.atlassian.com` and GitHub's `api.github.com`), avoiding SSRF and private-network egress risks. Defer self-hosted GitLab instances to a follow-up slice with host allowlisting and private-IP checks.
2. **How should GitLab board statuses map to Rule 1?**
   - **Recommended answer:** Map via labels (`mapping.labels`) plus an optional `source.status_label_prefix` (for scoped board labels such as `status::`). Any label with `status_label_prefix` not listed in `mapping.labels` maps to `unknown` (`1-unmapped`) without falling through, and conflicting mapped labels map to `unknown` (`1-conflict`). This needs zero extra API calls.
3. **Should the server contact GitLab during start-up or on the first standup?**
   - **Recommended answer:** Contact GitLab on `POST /api/standup` only, with no start-up network request (matching the Jira adapter in #59). Transient GitLab outages do not crash-loop the server; bad credentials surface as `502 source-auth`.
4. **How should open-MR pipeline status and MR-to-issue links be bounded?**
   - **Recommended answer:** Fetch single-MR details (`GET /api/v4/projects/:id/merge_requests/:iid`) for at most 30 open MRs (newest `updated_at` first) to read `head_pipeline.status`, setting `truncated: true` if more open MRs exist. Parse `Fixes/Closes/Resolves #N` from MR descriptions for MR-to-issue links (zero extra requests), matching `mapGithub`.
5. **Should GitLab issue/MR titles render as links on the web page?**
   - **Recommended answer:** Yes, only when `source === 'gitlab'` and the URL strictly matches `^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$`. All other URLs render as inert plain text (`<span>`).
