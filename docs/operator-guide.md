# RFactory operator guide

## Components

| Component | What it does |
|---|---|
| Web app | Serves the page and API behind the identity proxy. Enforces roles and project boundaries, manages approvals, and coordinates calls. |
| Call bot | Joins as Factory, hears captions or captures audio for transcription, and plays spoken answers. It can render an animated portrait when configured. |
| Per-call desktop | Provides an isolated KubeVirt VM for the bot's browser and shared view when the desktop runner is configured. |
| Speech-to-text | Transcribes audio on RFactory's servers when a call uses **Own transcription**. The web app sends audio segments for transcription. [Hearing and privacy](hearing.md) |
| CFactory | Supplies projects, repositories, board cards, and stage state. Approved changes and investigation requests go through CFactory. |

## Cluster deployment

The identity proxy signs members in and passes their identity to the loopback web service. Keep the web server behind that proxy because it trusts the forwarded identity header. The cluster also runs the transcription service and can provision per-call desktops. Use the deployment plan and isolation runbook for rollout details. [Cluster deployment plan](../plan/2026-11-24-33-rfactory-in-cluster.md) · [Desktop VM runbook](../deploy/k3d/README.md)

Set the deployment's scope in `scope.cluster.json` and keep it aligned with the deployment's feature switches. The bootstrap script validates the configuration and role lists before applying them. Use `--dry-run` to see the Secret and key names it would write. The normal apply restarts the deployment. Use the egress check's `--baseline` when the runbook calls for a baseline before policy changes. The egress check also verifies the Keycloak JWKS endpoint required for CLI decision verification. [Bootstrap script](../deploy/k8s/bootstrap-secrets.sh) · [Egress check](../deploy/k8s/check-egress.sh)

Atlassian bindings (`jira_read`, `jira_write`, `confluence_notes`) take their credentials from the `atlassian-keys/` directory next to `scope.cluster.json`:

- A binding's `token_file` must be exactly `/run/rfactory/keys/atlassian-<name>`, where `<name>` is 1 to 32 characters of `a-z`, `0-9` and `-`. Its source is `atlassian-keys/<name>`, a regular file with mode `0600`.
- Keep one file per account and role. A `jira_read` or `confluence_notes` file holds the token; a `jira_write` file holds one `email:token` line. Only readers, or writers of the same Jira project, may share a credential, and no Atlassian credential may equal a CFactory or agent key.
- Every declared binding needs its file, including a dormant one. Files no binding names are not published.
- Before the first binding, the `stage-keys` step in `factory-gitops` must copy `atlassian-*`, or the web app stops at start.

Code review by voice and closing a card with its pull request as evidence read GitHub with one token, named by `source.github_read`:

- `token_file` must be exactly `/run/rfactory/keys/github-read`. Its source is `github-read` next to `scope.cluster.json`: a file with mode `0600`, or a symbolic link to one, such as an agenix secret. The token may not equal any other credential the script publishes.
- Use a fine-grained token for that one repository with read-only access to Contents, Issues and Pull requests. RFactory only reads, but anyone who can read the Secret or run code in the pod holds everything the token allows.
- Before the first use, the `stage-keys` step in `factory-gitops` must copy `github-read`, or the web app stops at start.

Zoom guest calls require a desktop runner and `RFACTORY_ZOOM_CALLS=1`. The recorded release left this switch off and the live guest check is pending. The user guide describes what the merged slice supports. [Platforms and listening modes](user-guide.md#platforms-and-listening-modes) · [Release record](https://github.com/olafkfreund/RFactory/issues/1#issuecomment-7237993130)

### Verify sign-in

The verify scripts sign in through the cluster, not a local proxy. Sign in at `https://rfactory.freundcloud.org.uk` in a fresh browser session. Keycloak returns you to `https://rfactory.freundcloud.org.uk/oauth2/callback`. Copy that session's cookie into a file with mode `0600`, one file per role, and load it into `VERIFY_APPROVER_COOKIE` (or `VERIFY_ADMIN_COOKIE`) only for the command that needs it. The scripts pass the cookie to curl on stdin, never on its command line, and refuse a value that contains a line break.

`desktop/verify/signin.sh` and `desktop/verify/callevents.js` default to the cluster origin when `VERIFY_SERVER_URL` is unset. `signin.sh` makes one read-only request to `/api/config` and prints only the status and whether projects are enabled, never the response. It passes only on HTTP 200 with exactly one valid config object, and it never follows redirects.

The scripts that change state or need a specific pod (`e2e.sh`, `handover.sh`, `liveview.sh`, `profiles.sh`, `secrets.sh`, `share.sh`) accept only a loopback origin, such as a port-forward. They check the origin before calling `kubectl` or making any network request, and they refuse to run against the public cluster origin. `readiness.sh` is the exception: it needs an explicit `VERIFY_SERVER_URL` but accepts any HTTPS origin and starts a call there, so point it only at a deployment you mean to test. [Verify scripts](../desktop/verify/)

## Meeting workspaces

Publish matching web and desktop guest builds before enabling a workspace. Add a `meeting_workspaces` object to the Factory scope. Set `origin` to the canonical HTTPS RFactory origin and `members` to a mapping from each enabled canonical project ID to a list of lowercase sign-in emails. The project must also appear in `projects.allow` and each user must hold the corresponding global role. A workspace approver needs both membership in that mapping and the global approver role.

Workspace metadata and approved recaps live in `/var/lib/rfactory/actions/meetings` on the existing web data volume. The web app removes workspace content after 30 days from the end of the call or an authorised early deletion. Keep this directory private when operating the deployment or restoring data. Separately published recaps and the approval audit follow their own retention policies. If the workspace is rolled back and the pruner is unavailable, remove expired workspace files from the volume under the same retention policy.

## Scopes

| Scope | What members see |
|---|---|
| Factory (`source.kind: "cfactory"`) | The configured board, standup, and review. Calls and the panels for actions, shares, and investigations depend on deployment and scope configuration. With `projects.allow` configured, the project picker shows the allowed projects and each call uses the selected project's repositories. GitHub lookups require a configured connection for the target repository. |
| GitHub (`source.kind: "github"`) | A web standup for one repository, with opt-in approved writes. Run from a checkout with `github-mcp-server` 1.14.0 and a fine-grained read-only token file. Review is unavailable. Calls are opt-in with the `claude-cli` brain (see below); calls and writes cannot both be on. |
| Jira (`source.kind: "jira"`) | A read-only web standup for one Jira Cloud project. Use a dedicated account with read access to that project and a scoped token file. Every RFactory member can see the standup items read by that account. Call features and review are unavailable. |
| GitLab (`source.kind: "gitlab"`) | A web standup for one `gitlab.com` project, with opt-in approved writes. Use a `read_api` token in a `0600` file (never in the environment). Call features and review are unavailable. |
| Linear (`source.kind: "linear"`) | A fresh read-only standup for one `team_id` or `project_id` (lowercase UUID). Mount a personal API key with Read permission in a regular `0600` file. It needs access to the chosen team or all participating project teams. |
| Local Git (`source.kind: "local-git"`) | Members can view one offline clone and rerun the inferred branch standup. |

GitHub and GitLab can also take approved writes: open, comment on, close and reopen issues, proposed on the page. They need `writes_enabled: true`, `RFACTORY_WRITES=on`, and `source.write_token_file` (a second `0600` token: GitHub Issues read and write plus Metadata read; GitLab `api` scope at Reporter or above), `source.write_origin` and `source.write_identities`. The identity map is your declaration of which source account each approver is, checked against that account's permission before each send. Turn writes off with both switches together (`writes_enabled: false` and `RFACTORY_WRITES` unset or `off`). After an `uncertain` result, check the source before proposing again. Any local process on the host can forge the identity header. Format and other invisible characters, including emoji joiners, are refused; the record is in `RFACTORY_ACTIONS_DIR`. [Setup and limits](../README.md#approved-writes-github-and-gitlab)

Linear counts completed issues as done, started as in progress, and triage, backlog and unstarted as left. All other types count as unknown and blocked stays zero. Empty reads show zero counts. A truncation message means the counts cover only the issues read. Live verification is pending. [Example team scope and project alternative](../README.md#linear)

Use the scope examples for the five standalone modes. The Jira live check used an admin token. Verification with the dedicated read-only account is pending. [Standalone setup](../README.md#without-the-factories) · [Jira issue](https://github.com/olafkfreund/RFactory/issues/59)

To require an active `branch-write` grant for `code_card`, `run_card`, `delete_card` and `create_card`, and for `update_card`, `move_card` and `reprioritise_card` when they set a tier or status or would start the code stage (amending slice 1 decision 6; `plan_card`, `test_card` and other card edits need no grant), enable both `elevated_builds_enabled: true` in the scope (with `writes_enabled: true`) and `RFACTORY_ELEVATED_BUILDS=on`. Both `deploy/pod.sh` and `deploy/k8s/bootstrap-secrets.sh` validate this switch (`off` by default). The switch covers every project in the scope. Two things create a card without a grant, each still needing an approver: a card from an agreed meeting item, proposed after the call (backlog, no tier), and an approved investigation, which creates a card and starts a read-only run. `Revoke`, grant expiry, and call end expire pending proposals and refuse pre-dispatch approvals. With `stage_stop_enabled: true` also set, `Revoke` (only `Revoke`) also stops the stages started under that grant; expiry and call end do not. The list of started stages is kept in memory, so a restart forgets it. Check the board when told to.

To let an approver run a repository's configured test command under a `tests` grant, set `elevated_commands_enabled: true` in the scope (default `false`; it needs `investigations_enabled: true`, and there is no environment variable). It is offered in project calls only, with pairing available, for repositories that have `investigate_test_command` set in CFactory. The sandbox is the one investigations use; the grant adds no isolation. Set it to `false` to turn it off.

With elevated builds on, a call can also name the coding agent for a build or a run ("Build FCT-12 with Codex"). List the allowed agents per project in the scope file, for example `"projects": { "allow": [{ "id": "repo:2", "build_agents": ["claude", "codex", "antigravity"] }] }`. The values are `claude`, `codex` and `antigravity` ("Gemini" means `antigravity`), and `claude` must be listed too. Without the list there is no choice. Approval and the `branch-write` grant work as above, and MCP agent keys that may propose actions can name a listed agent. CFactory and AIFactory must both take the `agent` argument; if CFactory's tool does not list it, nothing is sent. CFactory keeps an agent chosen earlier for a queued code stage. After a plan-first "run", a refused or unused agent shows only on the CFactory board. Before rolling the RFactory image back, remove `build_agents` from the scope file: an older image rejects the key and will not start.

### GitHub calls

A GitHub scope with a `claude-cli` brain can hold a call; no other standalone scope can. The web server reads the GitHub token from `source.token_file` (mode `0600`), not `token_env`. Set the `brain` block's `home`, `destination` and `approved_hash` (from `node core/bin/rfactory-standup.js approve-destination --scope <file>`), then start with `RFACTORY_CALLS=1`. The host needs `claude`, `xvfb-run`, a browser and a voice. Only approvers can start a call. This brain adds no page highlights, and a live check is still pending. [Setup steps](../README.md#calls)

### Local Git clone

Opt in with the [local Git scope example](../README.md#local-git). Put Git 2.45.0 or newer on the trusted web service `PATH`. Provision a full, ordinary, self-contained clone owned by the service user at a canonical absolute path. Restrict its path components and Git metadata to trusted operators. Keep contributors and other writers away from the clone on disk. Refresh the clone outside RFactory and pause refresh or replacement during snapshots.

Use UTF-8 ref names and a cached `origin/HEAD` pointing directly to a branch under `refs/remotes/origin/`. The clone must have a physical `.git` directory, objects directory and regular config. Bare, linked, shared, shallow and partial clones are unsupported. Remove the need for alternates (including HTTP alternates), grafts, a common directory, shallow metadata or promisor packs by provisioning a full clone.

The config check refuses includes (including conditional includes), aliases, filters, diff textconv, `core.fsmonitor`, `core.hooksPath`, `core.sshCommand`, `core.worktree`, `remote.*.promisor`, `extensions.partialClone` and `extensions.worktreeConfig`, even for empty or false settings. Use a dedicated clone with these keys absent.

Members can access static pages, `GET /api/config` and `POST /api/standup`. Each run rereads local and cached origin refs, favors local branches on duplicate names, and returns up to 100 branches ordered by newest usable tip time then name. Each direct tip, including the default, must be a locally available commit of at most 256 KiB uncompressed. The pack directory may contain up to 4,096 entries. Its scan and all Git commands share a ten-second deadline. Each Git process has a 128 MiB address-space limit, including during ancestry traversal. Total Git output is limited to 2 MiB. An unsupported clone or exceeded limit yields a fixed source error, with `source-timeout` for the deadline.

## Brain highlights

The [Brain highlights example](../README.md#brain-highlights) shows the required `brain` block and `summary_brain_enabled: true`. It works for all five standalone sources. Enable it with both `summary_brain_enabled: true` and `RFACTORY_SUMMARY_BRAIN=on`. Approve the destination with the switch off: set the scope value to `false` and the environment value to `off`, then run `node core/bin/rfactory-standup.js approve-destination --scope <file>` from the repository root. Paste the printed hash into `brain.approved_hash`, then switch both values on.

The model receives ids, states and titles for at most 100 items. Titles are redacted and cut to 120 characters. Item titles reach the approved endpoint. Errors are `destination-changed`, `destination-override`, `destination-redirect`, `summary-timeout`, `summary-invalid` and `summary-unavailable`.

The brain is Ollama, or a remote OpenAI-compatible API (`"kind": "openai-compat"`) over `https:` with its key in an absolute `key_file`; the README has the example. The key file is a regular file, not a symlink, with mode `0600`, and holds only the key. The key must differ from every source credential. It is read once at start-up, so restart after rotating it. `approve-destination` sends the key to the endpoint; `standup` and `ask` do not use this brain. Item titles go to that provider.

## In-call answer providers: Gemini

A project's `providers` list can offer Gemini (`"provider": "google"`) as an in-call answer model. Meeting speech and repository context then go to Google.

Use a **paid-tier** Gemini API key, from a Google Cloud project with billing enabled. Under Google's terms, prompts sent with a free-tier key may be used to improve Google's products and may be read by human reviewers. Prompts sent with a paid-tier key are not used that way. RFactory cannot tell the two kinds of key apart, so the operator must check this. Read Google's current Gemini API terms before you enable the provider, and tell call participants that Gemini is in use.

Store the key as a 0600 file in the credential broker for `rfactory-web`, and point `key_file` at it. Never put the key in the pod's environment.

## Jira follow-ups

Approved Jira follow-ups from call notes are off by default. Standalone Jira (`source.kind: "jira"`) stays read-only.

### Opt-in and `jira_write` binding

Enabling Jira follow-ups requires a Factory scope (`source.kind: "cfactory"`) with `writes_enabled: true` (`RFACTORY_WRITES=on`), `notes_enabled: true` (`RFACTORY_NOTES=on`), and an explicit `jira_write` object on an allowed project in `projects.allow` that already configures `jira_read`. When writes are off, `jira_write` remains dormant and RFactory does not read its credential file.

`jira_write` accepts exactly these five fields (the Jira Cloud ID is inherited from the sibling `jira_read.cloud_id`):

| Field | Requirement |
|---|---|
| `project` | One Jira project key already listed in the project's sibling `jira_read.projects`. |
| `issue_type_id` | Positive numeric Jira issue type ID used for created issues. |
| `transition_id` | Positive numeric Jira workflow transition ID used for Done transitions. |
| `destination_status_id` | Positive numeric Jira status ID expected after the transition. |
| `token_file` | Absolute path to a regular file with mode `0600` holding the write account credential. |

Only signed-in approvers can propose or decide Jira follow-ups from the active call's notes panel. Model, MCP, and voice paths cannot select Jira writes.

### Approver display names (`RFACTORY_APPROVER_DISPLAY_NAMES`)

Because the identity proxy forwards only a trusted email address, RFactory reads approver display names from the server-owned `RFACTORY_APPROVER_DISPLAY_NAMES` environment variable: a JSON object keyed by lowercase approver email address, for example `{"olivia@example.com":"Olivia"}`.

RFactory uses that display name solely to preview and write the email-free Jira attribution line (`Approved in RFactory by <display name>`) in the created issue description or transition comment. Approval fails closed if an approver's email is missing from the map or maps to an empty, multiline, control-character, email-bearing, or redaction-altered value. Client-supplied identity or attribution fields are rejected.

### Credential provisioning

- Provision one dedicated Jira write account with *Browse Projects*, *Create Issues*, and *Transition Issues* restricted to the single project named in `jira_write.project`.
- Put a single `write-account-email:api-token` line in a separate regular file with mode `0600` at `jira_write.token_file`.
- Do not reuse or alias (symlink or hardlink) the Jira read token file, CFactory key files, or notes publication key file, and do not reuse the Jira read email or any existing token value.
- Never put Jira or Atlassian tokens, keys, secrets, or passwords in environment variables or inline in the scope file (startup fails with `key-in-environment` or `scope-credential`).

### Safe token renewal

Create a new API token on the dedicated Jira write account, atomically replace the mode-`0600` `token_file` with the updated `write-account-email:api-token` pair, restart RFactory so it loads the new credential, confirm healthy operation, and then revoke the old API token in Atlassian.

### Uncertain-result reconciliation and rollback

RFactory never retries a dispatched Jira POST automatically. A timeout, malformed reply, upstream server error after dispatch, or server restart while an action is `executing` records `uncertain`. Before creating or transitioning an issue manually, reconcile the redacted action journal (`/var/lib/rfactory/actions`) — matching the proposal ID, hash, approver email, operation, and target — against Jira issue history for the dedicated write account.

To roll back, remove `jira_write` from the scope, restart RFactory, and revoke the write account's API token. Keep the action journal for audit and reconciliation; disabling writes does not undo issues or workflow transitions already accepted by Jira.

## Roles

Configure the three comma-separated lists in `roles.env` with file mode `0600`. Apply membership changes using the bootstrap script. [Cluster role setup](../README.md#roles)

| List | Role | Access |
|---|---|---|
| `ALLOWED` | Member | Use the web app and read project data. |
| `APPROVERS` | Approver | Approve or reject supported actions, shares, and investigations. This list is required when writes are on. |
| `ADMINS` | Admin | Manage browser profiles. Approval requires the separate approver role. |

Approvers and admins must also be members. A mismatch prevents startup with `roles-not-members`.

## CLI approvals and decisions

Approval and stop decisions take place on the signed-in page or the signed-in CLI. CLI decisions are off by default and require explicit opt-in with `RFACTORY_CLI_APPROVALS=1` (forwarded by `deploy/pod.sh` only when set to `1`, independent of desktop flags).

### Prerequisites and gate

- **Project scope:** CLI decisions are enabled only on project-scoped deployments (`projects.allow`).
- **Proxy contract:** The identity proxy must preserve the CLI's `Authorization: Bearer` header to the web app and overwrite any caller-supplied identity header with the authenticated member email. Verify this live against the deployed proxy before enabling `RFACTORY_CLI_APPROVALS=1`.
- **Route boundary:** Only nine routes, namely the eight decision routes (`approve` and `reject` for `actions`, `shares`, and `investigations`; `stop` for `shares` and `investigations`) and `POST /api/investigations` (which only proposes, needs the `approver` role and a running call, and takes no page request), accept `X-RFactory-Action: cli` with absent `Origin`, `Content-Type: application/json`, no `Cookie`, and no cross-site fetch metadata. Browser requests still require matching `Origin` and `X-RFactory-Action: 1`.
- **Token verification:** The web app verifies the `Bearer` token with `jose` against the pinned Keycloak `factory` realm JWKS (`RS256`, audience `rfactory`, required `exp`, `typ: Bearer`, `azp: rfactory-cli`, and a non-empty `email` matching the proxy-authenticated member).

### Roles, audit fields, and refusals

- **Roles:** `approve` and `reject` require the `approver` role (`admin` alone confers no approval); `stop` requires the `member` role.
- **Audit fields:** Accepted manual decisions record `source` (`page` or `cli`), `decision` (`approve`, `reject`, or `stop`), normalized `approved_by`, `rejected_by`, or `stopped_by`, `id`, `hash`, and `project_id` in the transition log. Automatic stops and expiry remain distinct.
- **Refusals:** Requests fail closed (`401`/`403`/`409`/`400`) when `RFACTORY_CLI_APPROVALS` is not `1`, the token or headers fail validation, the caller lacks the required role, the hash is stale, or the target belongs to another project. The CLI maps these to exit `3` (auth/forbidden/disabled), `4` (refusal/stale/cross-project), `2` (usage), and `1` (unexpected).

### Rollback

Remove or unset `RFACTORY_CLI_APPROVALS=1` and restart the web deployment to disable CLI decisions immediately. Existing audit rows, pending proposals, device sign-in (`rfactory login`), and signed-in page access remain intact. Disabling CLI decisions cannot undo an operation that was already dispatched.

## Troubleshooting calls

| Symptom | Checks |
|---|---|
| Meet refuses admission | Read the call state and join-failure lines. A refusal (`denied`, `cant-join`) differs from failure to reach the call controls (`no-call-ui`). RFactory retries denials within its join budget. The Chromium sandbox fix allowed admission in the recorded check, where a fresh VM still needed a second attempt. [Admission issue](https://github.com/olafkfreund/RFactory/issues/49) · [Recorded check](https://github.com/olafkfreund/RFactory/issues/67#issuecomment-7218821382) |
| Factory misses the first Meet captions question | Wait for **Hearing: captions** and Factory's greeting. If the question is missed, compare its time with the last captions on/off line and the next `captions heard` summary in the call log. The recorded check confirmed the first question after the greeting was answered. [Caption diagnostics](hearing.md#when-the-bot-starts-to-hear-meet-captions) · [Recorded check](https://github.com/olafkfreund/RFactory/issues/56#issuecomment-7227871685) |
| Own transcription hears nothing | Check the **Hearing** line. `stt-not-configured` means the web service lacks the configured service URL or its mounted credential file. For **no audio received**, check that a participant is present and speaking. An `stt failed` status indicates a transcription request failure. Meet own transcription was verified in the recorded check. [Configuration and diagnostics](hearing.md) · [Recorded check](https://github.com/olafkfreund/RFactory/issues/67#issuecomment-7218821382) |
| Captions garble a request or a Meet dialog blocks the view | Check the **Call** log for the recognised request and compare it with what was said. If the log shows captions arrived without a question, check how the sentence starts. A garbled repository name or card key can prevent the intended action or lookup. The “Captions and translation” dialog and these recognition problems are tracked together. The live check is pending. [Caption recognition issue](https://github.com/olafkfreund/RFactory/issues/80) · [Recorded captions results](https://github.com/olafkfreund/RFactory/issues/52#issuecomment-7228637873) |

For an authorised multi-participant check, use the [test runbook](multi-participant-test.md).

> **Do not make the proxy inject `Authorization`.** RFactory treats a decision request that carries an `Authorization` header as a CLI request (#26). If oauth2-proxy were configured to set `Authorization` on browser requests, every approve, reject and stop from the page would be refused. Keep `injectRequestHeaders` to `X-Forwarded-Email` only.

### Confluence standup notes

**Activation is blocked on the owner.** The current writer has no verified tenant permission tuple. The REST fixtures are derived from public documentation. Before release, capture sanitized parent and space-operation responses for the named approver with and without permission to create a page. Separately verify the issuance screen shows a scoped Confluence token with exactly `read:page:confluence`, `read:space:confluence` and `write:page:confluence`. Mount that issuance in an absolute, regular mode-0600 file containing only the token.

One Factory entry in `projects.allow` may have a `confluence_notes` object with `cloud_id`, canonical HTTPS `site`, decimal string `space_id` and `parent_page_id`, normalized `approver_email` and absolute `token_file`. The owner must be a current project workspace member with the approver role. The email identifies the signed-in approver and the token’s Basic username. Give the credential its own file and value. Notes must be enabled and the feature switch is `RFACTORY_CONFLUENCE_NOTES=on`. Keep it off pending release verification. The repository publication key is independent.

Run one active publisher on the persistent actions journal. After approving notes, the bound approver reviews the frozen Markdown, page title, parent, space and audience notice before confirming. Readers follow Confluence permissions. RFactory has not verified the audience.

If the result is uncertain, use **Check Confluence status**. A dispatch marker permits read-only reconciliation against the title, destination and approved payload. Keep the 90-day journal through restarts and rollback. To disable publication, turn off the switch and remove the token mount. Reconcile outstanding attempts read-only against the original destination. Published pages remain under the site's editorial controls.
