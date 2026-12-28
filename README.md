# RFactory

RFactory is a web app where an AI bot named **Factory** joins team calls. Factory runs standups, answers questions, shares the board, and runs read-only investigations. It can propose changes that, after approval, go through PFactory, AIFactory, and TFactory via CFactory.

RFactory accepts **Google Meet** and **Microsoft Teams** links. An additional guest-call platform is available when `RFACTORY_ZOOM_CALLS=1` and a desktop runner is configured. Google Meet still sometimes refuses Factory on the first attempt from a fresh VM (#49, seen again in the #73 live check). That check confirmed that Factory answered the first question using Meet captions (#56) and could hear in Meet `audio` mode (#67). The Teams live rerun (#16) is still unverified.

The [user guide](docs/user-guide.md) covers the available platforms and walks through a call. The [operator guide](docs/operator-guide.md) covers setup and troubleshooting.

Work follows intent -> spec -> plan: see `intent/`, `spec/`, `plan/`.

## Feature list

| Feature | What it does | Status | Live / known faults | Issue |
|---|---|---|---|---|
| Standup (text and voice) | Builds a standup from the board on the web page (`POST /api/standup`). Factory speaks the headline in a call. | shipped | — | #5, #8 |
| Review and board-backed standup | Provides `GET /api/review` and `GET /api/review/<card_key>`, plus board-only standup without AI. In a call, “Factory, what's next?” speaks up to three ready cards from the project standup without an AI call. | partly shipped (slice 1) | Stage results can match another card with the same correlation key until olafkfreund/CFactory#583 is fixed. | #28 |
| In-call read-only lookups | Looks up information in CFactory and configured GitHub repositories. A project can approve Claude, OpenAI and Gemini answer models and offer a choice when a call starts. Write actions are a later slice. | partly shipped (read-only lookups and provider choice) | CFactory reads were verified live (#51). GitHub reads and provider choice still need live verification. Gemini is not yet verified live. | #51 |
| Project-aware calls | Binds the call and page (`/p/<slug>` or the project picker) to an allowed CFactory project. GitHub reads use the individual repositories in that project. Shares, actions, and investigations stay within the project. | partly shipped (slices A and B) | Slice B GitHub reads are still unverified live because no GitHub token was deployed. | #52 |
| Approved actions | Factory proposes board changes in a call. RFactory applies them only after an approver approves them on the page. | shipped | — | #10 |
| Per-call desktop | Gives Factory an isolated KubeVirt desktop VM to drive for each call. | shipped | — | #3 |
| Screen share | Factory shares the board in the call on request after an approver approves. | shipped | — | #12 (includes #63) |
| Investigations | Runs a read-only Claude terminal on the repository in a call after an approver approves. | shipped | — | #18 |
| Talking avatar | Factory's animated face moves when it speaks and blinks when idle. | shipped | — | #13 (includes #20) |
| Own speech-to-text (audio mode) | Uses the `rfactory-stt` service for calls without platform captions. | shipped | Meet `audio` mode was confirmed in the #73 live check after the #67 fix. The Teams live rerun is unverified (#16). | #16 (includes #67) |
| Standalone mode and roles | Provides a read-only standalone core, enforces the `member`, `approver`, and `admin` roles, offers GitHub, GitLab, Linear and local Git web standups without Factory, and opt-in approved issue writes for GitHub and GitLab. A GitHub scope with the `claude-cli` brain can also hold a call (live check pending). | partly shipped (standalone S1, roles, web-github, web-gitlab and web-linear) | Live checks are pending for GitHub, GitLab and Linear standalone reads, for GitHub and GitLab writes, and for standalone calls. | #2, #207, #208 |
| Bot name "Factory" and wake rules | Factory wakes only when addressed at the start of a request. | shipped | — | #62 (includes #65) |
| MCP server | Gives agents scoped reads and human-approved card proposals. | read tools and action proposals | Released with the switch off (`sha-040a0e0`). | #27 |
| Meeting workspace | Gives each enabled project call a stable page with live status, private typed questions, and an approved recap kept for 30 days. | opt-in | Hosted Meet check pending. Enable only with matching web and guest releases. | #99 |
| Standup notes | Captures notes in a call for review and editing on the page. Approvers can propose tasks only during a writable call. After the call ends, approvers can approve the notes and members can download the approved notes as Markdown. | partly shipped (reviewed notes, Markdown download, and task proposals) | Released with the switch off (`sha-040a0e0`). | #58 |
| Jira and Confluence | Shows a read-only standalone Jira Cloud standup (`source.kind: "jira"`), looks up issues during calls with an approved `jira_read` binding, and lets approvers propose and approve Jira issue creation or Done transitions from call notes when opted in with `jira_write`. Confluence child-page publication has offline coverage. Activation is blocked pending owner verification of the named approver’s scoped token and tenant permissions. | partly shipped (standalone reads, in-call lookups, and opt-in approved note follow-ups) | The standalone view was verified against Jira Cloud from a local RFactory server using an admin token (#59). The dedicated read-only account setup is still unverified. In-call lookups and approved Jira follow-ups are off by default; offline tests pass and live verification is pending. | #59 |
| Guest joining on an additional meeting platform | Accepts ordinary guest invites when a desktop runner is configured and `RFACTORY_ZOOM_CALLS=1`. | partly shipped (guest calls, slice A) | Released with the switch off. Live guest admission, hearing, speaking, and leaving still need verification. | [#1](https://github.com/olafkfreund/RFactory/issues/1#issuecomment-7237993130) |
| Elevated calls | With calls enabled and a working bot camera tile, an approver can schedule a meeting and obtain a time-limited grant through portal-verified pairing. Test command under a grant: shipped, off by default; free-form commands and terminals: later. | partly shipped (scheduling, pairing, grants and the test command) | The live pairing check is pending. | [#22](https://github.com/olafkfreund/RFactory/issues/22#issuecomment-7237993352) |
| CLI | `rfactory` signs members in, reads project data, starts and ends calls, and follows what Factory heard. It requires a Keycloak device-flow client and a proxy that accepts its bearer tokens. | partly shipped (sign-in, reads, and call control) | Live sign-in and smoke checks are pending. | [#26](https://github.com/olafkfreund/RFactory/issues/26#issuecomment-7237993756) |

## Standup and review

RFactory reads the configured project's cards from CFactory, read-only. A card counts only when its repository is the configured one and its issue belongs to that repository's project; other cards are left out, and cards whose issue points elsewhere are only counted ("conflicting").

**Standup** (`POST /api/standup`, and "stand up" in a call). The server builds it from the board, with no AI call:

- **done**, newest first;
- **now**: in progress, with the latest stage run;
- **missing**: no acceptance criteria recorded (neither in the field nor under an "Acceptance criteria" heading in the description), or a stage recorded as failed;
- **next**: ready, in CFactory's order;
- **issues**: blocked, failed stages, issue sync errors, board-versus-issue mismatches;
- **unknown**: any other status, shown as it is.

In a call Factory speaks a two- or three-sentence headline built from the counts. The page shows the full lists.
Say “Factory, what's next?” to hear up to three ready cards from the project standup, in board order, without an AI call.

**Freshness.** Issue data is `current`, `stale` or `unavailable`, from CFactory's sync state for the configured repository. A stale or failed read is reported as such, never as a gap.

**Review** (members only, on the page):

- `GET /api/review`: plan, code and test stage counts, failed and active stages.
- `GET /api/review/<card_key>`: the full card, its stages and its issue discussion. Cards outside the project return 404.

Card descriptions, criteria, stage detail and comments appear only in the review. They never reach the AI, the call or the shared board. Stage results can come from another card with the same correlation key until olafkfreund/CFactory#583 is fixed; test cases, branches, pull requests, plan findings and pending approvals aren't in the card data yet.

See the [standalone core S1 results](core/RESULTS.md).

## Without the Factories

RFactory can show a standup of one GitHub repository with no Factory running. It is read-only unless you turn on [approved writes](#approved-writes-github-and-gitlab). Put this in a scope file (the `brain` block is required; see [Brain highlights](#brain-highlights) to use it here):

```json
{
  "name": "my-repo",
  "source": {
    "kind": "github",
    "owner": "my-org",
    "repo": "my-repo",
    "token_file": "/run/secrets/github-token",
    "project": { "owner": "my-org", "number": 1 }
  },
  "mapping": { "board": { "In Progress": "in_progress", "Blocked": "blocked", "Done": "done" } },
  "brain": { "kind": "claude-cli", "home": "/var/lib/rfactory/claude", "approved_hash": "", "destination": "third-party" },
  "writes_enabled": false
}
```

Start `node web/server.js` with `RFACTORY_SCOPE_FILE` (that file), `RFACTORY_ALLOWED_EMAILS`, `GITHUB_MCP_SERVER_BIN` (the path to `github-mcp-server` 1.14.0) and `PORT`. The server listens on `127.0.0.1` and trusts the `X-Forwarded-Email` header, so it must sit behind the identity proxy (`deploy/oauth2-proxy.yaml`).

The token is a fine-grained, read-only token for that one repository. It sits in a file with mode `0600`, and only the `github-mcp-server` child sees it.

In this mode the desktop, shares, lookups, changes and the review panel are off. The server refuses to start if the desktop, shares, lookups or changes are switched on; the review panel has no switch and answers 404. Calls are off unless you switch them on as below.

### Calls

Only a GitHub source with the `claude-cli` brain can hold a call. With any other source or brain, or with changes, investigations, notes, agents or meeting workspaces in the scope, the server refuses to start when `RFACTORY_CALLS=1`.

1. The web server reads the GitHub token from `source.token_file` (mode `0600`), not from `token_env`.
2. In the `brain` block, `home` is the home directory holding the Claude CLI's sign-in and `destination` says where the board text goes. Approve it from the repository root with `node core/bin/rfactory-standup.js approve-destination --scope <file>` and paste the printed hash into `approved_hash`.
3. Start the server with `RFACTORY_CALLS=1`. The host needs `claude`, `xvfb-run`, a browser and a voice.

Only an approver (`RFACTORY_APPROVERS`) can start a call, from the page's **Join** button. In a call Factory answers the standup, what is next and questions from the repository snapshot. This brain adds no page highlights. A live check is still pending.

### Brain highlights

The standup page of any standalone source can ask a model (Ollama, or a remote OpenAI-compatible API) to pick up to five items that need attention. It is off by default. Replace the `brain` block of the scope file and add the switch:

```json
{
  "brain": { "kind": "ollama", "base_url": "http://127.0.0.1:11434/v1", "model": "qwen2.5:7b", "approved_hash": "fd98d72546e3290866cc187d4f441ae018b6bd9b95acfe78919520d82e93c4da", "destination": "rfactory-host" },
  "summary_brain_enabled": true
}
```

Set `RFACTORY_SUMMARY_BRAIN=on` in the server environment as well. To approve a destination, first set the scope switch to `false` and `RFACTORY_SUMMARY_BRAIN=off`. From the repository root run `node core/bin/rfactory-standup.js approve-destination --scope <file>`. Paste the printed hash into `brain.approved_hash`, then switch the scope and environment on.

The model receives ids, states and titles for at most 100 items. Titles are redacted and cut to 120 characters. Item titles reach the approved endpoint. Failures use `destination-changed`, `destination-override`, `destination-redirect`, `summary-timeout`, `summary-invalid` or `summary-unavailable`.

For a remote OpenAI-compatible API, use this `brain` block instead. Item titles then go to that provider.

```json
{
  "brain": { "kind": "openai-compat", "base_url": "https://llm.example.com/v1", "model": "example-model", "key_file": "/etc/rfactory/brain-key", "approved_hash": "fe94473fbbd30a538a3f96179112379221f1b6a5c81888979aa05c9767961bc4", "destination": "other-machine" },
  "summary_brain_enabled": true
}
```

The URL must be `https:`, and `api_key_env` is refused. The `key_file` path is absolute and names a regular file, not a symlink, with mode `0600`, holding the key alone (8 to 512 printable ASCII characters, no spaces). The key must differ from every source credential. The server reads it once at start-up, so restart after rotating it. Approve the destination as above; that command sends the key to the endpoint. The `standup` and `ask` commands do not use this brain.

### Jira

RFactory can also show a read-only standup of one Jira Cloud project with no Factory running. Put this in a scope file (the `brain` block is required; see [Brain highlights](#brain-highlights) to use it here):

```json
{
  "name": "team-abc",
  "source": {
    "kind": "jira",
    "cloud_id": "11111111-2222-3333-4444-555555555555",
    "project": "ABC",
    "email": "rfactory-reader@example.com",
    "token_file": "/run/rfactory/jira-token",
    "flagged_field": "customfield_10021"
  },
  "mapping": { "status": { "Waiting for customer": "blocked" } },
  "brain": { "destination": "rfactory-host" },
  "writes_enabled": false
}
```

Start `node web/server.js` with `RFACTORY_SCOPE_FILE` (that file), `RFACTORY_ALLOWED_EMAILS` and `PORT`. The server listens on `127.0.0.1` and trusts the `X-Forwarded-Email` header, so it must sit behind the identity proxy (`deploy/oauth2-proxy.yaml`).

Use a dedicated Jira account with *Browse projects* on the one project only, and a scoped API token with a read scope only (if the token screen offers it) and an expiry date. Put the token in a file with mode `0600` and never in the environment; renewing it means replacing the file and restarting the server.

Every signed-in member sees every issue that account can read in the project, including issues Jira would hide from that member.

Status rules (first match wins):

| Rule | Condition | State |
|---|---|---|
| J0 | the status name is not a non-empty string | `unknown` |
| J1 | the status name is an own key of `mapping.status`, mapped to one of the five states | the mapped state |
| J2 | category `done` | `done` |
| J3 | category `new` or `indeterminate`, `flagged_field` set in the scope, and the issue's value for it is a non-empty array | `blocked` |
| J4 | category `indeterminate` | `in_progress` |
| J5 | category `new` | `left` |
| J6 | anything else | `unknown` |

`mapping.status` lets an admin override specific status names; Jira's `done` category includes statuses such as "Won't do", and flags are read only when `flagged_field` names the field.

In this mode calls, the desktop, shares, lookups, changes, the review panel and links to Jira are off.

#### Approved Jira follow-ups from call notes

In a Factory (`source.kind: "cfactory"`) deployment, a project with `jira_read` can also opt into approved Jira follow-ups from call notes by adding a sibling `jira_write` binding alongside `writes_enabled: true` (`RFACTORY_WRITES=on`) and `notes_enabled: true` (`RFACTORY_NOTES=on`). Writes stay off by default and standalone Jira remains read-only.

- **Credential provisioning:** Use a dedicated Jira write account granted only *Browse Projects*, *Create Issues*, and *Transition Issues* on the single configured Jira project. Mount its `write-account-email:api-token` pair in a separate regular mode-`0600` file (no reuse or aliasing of read or CFactory credentials, and never in environment variables or inline in the scope). Configure `RFACTORY_APPROVER_DISPLAY_NAMES` as a JSON map of lowercase approver emails to display names so Jira payloads carry only the email-free attribution line `Approved in RFactory by <display name>`.
- **Safe renewal:** Create a new API token on the write account, replace the mode-`0600` credential file, restart the server, and then revoke the old token.
- **Uncertain results:** RFactory never retries a dispatched Jira POST automatically. If a decision ends as `uncertain`, compare the redacted action journal (`/var/lib/rfactory/actions`) against Jira issue history before making any manual change.

See [Jira follow-ups](docs/operator-guide.md#jira-follow-ups) in the operator guide for exact fields, failure behaviour, and rollback.

### Linear

Opt in to a read-only standup for one Linear team with this scope file.

```json
{
  "name": "my-linear-team",
  "source": {
    "kind": "linear",
    "team_id": "11111111-2222-3333-4444-555555555555",
    "token_file": "/run/rfactory/linear-key"
  },
  "brain": { "destination": "rfactory-host" },
  "writes_enabled": false
}
```

Use your team's lowercase UUID. To follow a project, replace `team_id` with `project_id` and the project's lowercase UUID. Give the personal API key **Read** permission only, with access to the chosen team or all participating project teams. Put the key in a regular mode-`0600` file at the absolute path in `token_file`. Credentials are file-only. Start `node web/server.js` behind the identity proxy with `RFACTORY_SCOPE_FILE`, `RFACTORY_ALLOWED_EMAILS` and `PORT`. Each member sees the issues visible to that key.

Each standup reads fresh, non-archived issues. Completed issues count as done, started issues as in progress, and triage, backlog and unstarted issues as left. Canceled, duplicate, missing and unfamiliar workflow types count as unknown. Blocked stays zero. The page shows the newest retained issue update. An empty result shows zero counts. When five pages or 500 raw rows leave issues unread, the summary flags the partial count. Live verification is pending.

### GitLab

RFactory can also show a standup of one `gitlab.com` project (including nested subgroups) with no Factory running. Put this in a scope file (the `brain` block is required; see [Brain highlights](#brain-highlights) to use it here):

```json
{
  "name": "my-gitlab-project",
  "source": {
    "kind": "gitlab",
    "project": "group/project",
    "token_file": "/run/rfactory/gitlab-token",
    "status_label_prefix": "status::"
  },
  "mapping": {
    "labels": {
      "status::in-progress": "in_progress",
      "status::blocked": "blocked",
      "status::done": "done"
    }
  },
  "brain": { "destination": "rfactory-host" },
  "writes_enabled": false
}
```

Start `node web/server.js` with `RFACTORY_SCOPE_FILE` (that file), `RFACTORY_ALLOWED_EMAILS` and `PORT`. The server listens on `127.0.0.1` and trusts the `X-Forwarded-Email` header, so it must sit behind the identity proxy (`deploy/oauth2-proxy.yaml`).

It is read-only unless you turn on [approved writes](#approved-writes-github-and-gitlab). For `token_file`, use a project-scoped `read_api` token (or a dedicated read-only account token) in a file with mode `0600` and never in the environment; renewing it means replacing the file and restarting the server.

State rules (first match wins): mapped labels under `mapping.labels` (unmapped labels starting with `status_label_prefix` or conflicting mapped labels become `unknown`), closed-unmerged merge requests (`unknown`), closed issues or merged merge requests (`done`), exact `blocked` label (`blocked`), failing `head_pipeline` (`failed` or `canceled`) on an open merge request or linked open merge request (`blocked`), open merge request or linked open merge request via `Closes` (`in_progress`), open issue (`left`), and anything else (`unknown`).

In this mode calls, the desktop, shares, lookups and the review panel are off, and changes are off unless approved writes are on.

### Approved writes (GitHub and GitLab)

With writes on, an approver can propose a change on the page, and a change is sent only after an approver approves it. The four operations are: open an issue, comment on an issue, close an issue and reopen an issue. Labels, edits, assignees, board moves, merge and delete are left out, as are writes to Jira, Linear and local Git.

Set `"writes_enabled": true` in the scope, start with `RFACTORY_WRITES=on`, and add three fields under `source`:

- `write_token_file`: a second token in a `0600` file, different from `token_file` (the read token stays read-only). GitHub: a fine-grained token for that repository with Issues read and write and Metadata read. GitLab: a project access token or dedicated account token with the `api` scope and at least the Reporter role.
- `write_origin`: the exact origin people use for the page, for example `https://standup.example.com` (no path). Proposals, approvals and rejections from any other origin are refused.
- `write_identities`: approver email (lower case) to that person's GitHub login or numeric GitLab user id, as an object such as `{ "<approver email>": "octo-login" }` for GitHub or `{ "<approver email>": 1234 }` for GitLab.

The identity map is your declaration of who is who; RFactory does not verify it with OAuth. Immediately before each send it asks the source whether that account may write (GitHub `write` or `admin`; an active GitLab member at Reporter or above), and re-reads the issue. If the issue changed, nothing is sent. An approver without a mapping cannot approve.

Titles are 1 to 200 characters and text at most 4000, both trimmed. Text that looks like a credential, lines starting with `/` (GitLab quick actions), control characters other than newline and tab, and format or other invisible characters (including the joiners inside some emoji) are refused.

Each approval sends once and is never retried. If the result is `uncertain`, check the source before you propose it again. The action record is in `RFACTORY_ACTIONS_DIR` (default `/var/lib/rfactory/actions`), which the service user must be able to write.

The server trusts the `X-Forwarded-Email` header, so **any local process on the host can forge the identity header** (and `Origin`) and approve writes. Run it only on a host where you trust every local process.

To turn writes off, set `writes_enabled` to `false` **and** unset `RFACTORY_WRITES` (or set it to `off`), then restart. Changing only one stops the server from starting. Writes already made stay at the source.

### Local Git

To infer a standup from one offline clone, select this scope on the web host. The service needs Git 2.45.0 or newer on its trusted `PATH`. Use the canonical absolute path to a full clone owned by the service user.

```json
{
  "name": "local-repository",
  "source": {
    "kind": "local-git",
    "repo_path": "/var/lib/rfactory/repos/local-repository",
    "active_days": 7
  },
  "brain": { "destination": "rfactory-host" },
  "writes_enabled": false
}
```

Run `node web/server.js` with `RFACTORY_SCOPE_FILE`, `RFACTORY_ALLOWED_EMAILS` and `PORT` behind the identity proxy. Members can load the page and run a read-only standup. The scope fixes the clone for every request. The server reads it offline without clone credentials. Refresh it separately, keep other writers away, and pause refresh during snapshots. See the [clone requirements in the operator guide](docs/operator-guide.md#local-git-clone).

The page excludes the cached default branch and symbolic aliases. A tip reachable from the default is **done**. Other tips updated within `active_days` (1–365, default 7) are **in progress**, including the exact cutoff. Older tips are **left**, and unusable or future dates are **unknown**. Squashing or cherry-picking alone does not establish ancestry. The summary uses branch activity as inference and has no tracker data.

## How the bot hears

During a call, Factory hears either through the meeting platform's live captions (`platform`) or through RFactory's own speech-to-text service (`audio`), selected by `listen` (`auto`, `platform`, or `audio`) and `language`. See [`docs/hearing.md`](docs/hearing.md) for the `auto` rule, fallback when own transcription is not configured, privacy guarantees, environment and scope settings, and rollback.

For the multi-participant live test runbook, see [`docs/multi-participant-test.md`](docs/multi-participant-test.md).

## Comment on a card by voice

With writes on, say "Factory, comment on FCT-12: the build is red." during a call. Factory queues the heard words as a comment for that card's linked issue, and an approver approves or rejects it on the page or with `rfactory approve action`; both show the exact text. Only speech heard in the call can propose a comment: a typed request, the model and agent keys cannot. The card must be on the call's board, in one of the call's repositories, with a linked issue in that repository. A comment is 1 to 2000 characters and is refused if it holds a credential, an `@name` or email address, or a line starting with `/`. It is sent at most once and never retried; if Factory says it may have been posted, check the issue before asking again. It needs a CFactory with `cfactory_add_card_comment` (GitHub and GitLab issues only); without it nothing is sent. RFactory keeps the comment in the action record for 90 days.

## Change a waiting plan by voice

With writes on, say "Factory, ask for a change to the plan for FCT-12: add a rollback step." during a call ("change the plan for FCT-12: ..." works too). It works only while the card's plan waits for approval. An approver sees the heard words, the plan as it is now and the complete new card description on the page; `rfactory actions` prints the same, and `rfactory approve action` approves it. The new description is the card's current text followed by "Requested plan change:" and the heard words; no model rewrites it, and the whole text can be at most 4096 characters.

After the approval CFactory writes that description to the card, and to its linked issue if sync is on, and PFactory plans again from it. Edits made only in PFactory's plan text are not carried over; the page says so when the two texts differ. **The new plan waits for its own approval in PFactory**: this approval starts no build. If the plan, the card's description or its linked issue changed after the proposal, nothing is sent and you ask again.

The change is sent at most once and never retried. Factory then says one of these:

- The plan was changed and made again, and waits for approval.
- Nothing was changed, with the reason.
- The card has the new text, but its plan was approved or changed meanwhile and was left as it is. A build gets the card's new text.
- It is not sure the plan was changed. Read the plan again before asking once more.

Only speech heard in the call can ask for a plan change: a typed request, the model and agent keys cannot. It needs a CFactory with `cfactory_get_card_plan` and `cfactory_revise_plan`, and a PFactory that checks the plan version on a change; without them nothing is sent. RFactory keeps the change, the plan and the new description in the action record for 90 days.

## Roles

For a cluster deployment, set the three comma-separated email lists in `roles.env` (mode `0600`) and apply them with [`deploy/k8s/bootstrap-secrets.sh`](deploy/k8s/bootstrap-secrets.sh).

- `member` (`ALLOWED`) may use the app. This list is required.
- `approver` (`APPROVERS`) may approve or reject actions, shares, and investigations. This list is required when writes are on.
- `admin` (`ADMINS`) may manage browser profiles. Admins need the approver role to approve requests.

Approvers and admins must also be members. The web app refuses to start if either list includes a non-member (`roles-not-members`).

## Deployment

See the [cluster deployment plan](plan/2026-11-24-33-rfactory-in-cluster.md) and the [operator guide for per-call desktop VMs](deploy/k3d/README.md). Use [`deploy/k8s/bootstrap-secrets.sh`](deploy/k8s/bootstrap-secrets.sh) to apply configuration and credentials from `~/.config/rfactory`. Use `--dry-run` to see what it would write. Keep credentials out of Git.

- To change membership, edit `roles.env` and run the bootstrap script. The deployment restarts.
- Edit the deployment's scope in `scope.cluster.json` in the same configuration directory.
- Atlassian bindings read `atlassian-keys/<name>` (mode `0600`, one file per account and role) from that directory, and name it as `/run/rfactory/keys/atlassian-<name>` in the scope. Dormant bindings need their file too. The cluster's `stage-keys` step must copy `atlassian-*` before the first binding. See the [operator guide](docs/operator-guide.md#cluster-deployment).
- To check the egress limit from the running deployment, run [`deploy/k8s/check-egress.sh`](deploy/k8s/check-egress.sh). It also probes the Keycloak JWKS endpoint used by CLI decision verification. Set `RFACTORY_JWKS_URL` to override the default URL. Use `--baseline` before a policy change.
- To re-seed the shared Claude login, follow `docs/secrets-management.md` in the `factory-gitops` repository, then restart RFactory.
- `deploy/pod.sh` is for development only. The old local pod's images and its `rfactory-actions` volume were gone by the 2026-12-12 cleanup day (#37), so no proof build was run. To start the local pod again, rebuild its images first, and expect an empty records volume. The local pod has not been started since the cleanup.

## Agents (MCP)

- Both key scopes can read through seven MCP tools (`whoami`, `status`, `projects`, `standup`, `review`, `approvals`, `record`).
- A key whose agent entry has `"meetings": true` also gets `meetings { project }`: the project's latest meetings, at most 20, each with only `id`, `state`, `started_at` and `ended_at`. The project needs an entry in `meeting_workspaces`; meeting membership does not apply to agent keys. An older image rejects the field and does not start, so remove it before rolling back.
- To create a key, run `umask 077; printf 'rfk_%s' "$(LC_ALL=C tr -dc A-Za-z0-9 </dev/urandom | head -c 32)" > ~/.config/rfactory/agent-keys/<name>`.
- Add the agent to `agents` in `scope.cluster.json` (`{ "name": "<name>", "scope": "read", "key_file": "/run/rfactory/keys/agent-<name>", "projects": ["repo:<id>"] }`). Set `RFACTORY_AGENTS=on` for RFactory and run [`deploy/k8s/bootstrap-secrets.sh`](deploy/k8s/bootstrap-secrets.sh).
- To allow proposals, set the same agent entry to `"scope": "write"`. With calls and writes enabled, `propose_action` accepts `{ "action": "create_card", "args": { "title": "Fix the build" } }` in an authorized live call. In a multi-repository project, include the numeric `args.repository_id` for creation. A signed-in human approver must approve the queued proposal before it can write. With `stage_stop_enabled` also on, it can propose `{ "action": "stop_stage", "args": { "card_key": "FCT-1", "stage": "test" } }` (`plan`, `code` or `test`) for a queued or running stage; an approver approves it as for a spoken stop. A spoken request in the call can also propose `delete_card` to remove one card of the call's project: it needs page approval, RFactory cannot undo it, the linked issue is left open, and agent keys cannot propose it.
- With calls and investigations enabled, a write key can use `propose_investigation` in an authorized live call. Pass the investigation text as `request`. For a project with multiple repositories, also pass `repository` as an exact path or a unique last path segment. A signed-in approver reviews the request and terms on the page before the investigation runs. A spoken request replaces a pending agent proposal. All agent keys together may propose at most two investigations per call.
- Forward local port `8090` to port `8090` on the RFactory deployment.
- For Claude Code, point the HTTP MCP client at `http://127.0.0.1:8090/mcp` with the key in an `Authorization: Bearer` header. Keep the key out of command lines, shell history, the environment, and Git.
- To revoke a key, remove the `agents` entry and `~/.config/rfactory/agent-keys/<name>`. Set `RFACTORY_AGENTS=off` if it was the last key. Run the bootstrap script and wait for the deployment rollout to finish.
- The agent's model provider receives the data returned by its tools.

## Elevated builds

- By default, `elevated_builds_enabled` (`false`) and `RFACTORY_ELEVATED_BUILDS` (`off`) are off, keeping slice 1 behavior unchanged.
- When both `scope.elevated_builds_enabled: true` and `RFACTORY_ELEVATED_BUILDS=on` (with `scope.writes_enabled: true`) are set, `code_card`, `run_card`, `delete_card` and `create_card` require an active `branch-write` grant (amending slice 1 decision 6), and so do `update_card`, `move_card` and `reprioritise_card` when they set a tier or status or would start the code stage. `plan_card`, `test_card` and other card edits need no grant. Two things create a card without a grant, each still needing an approver: a card from an agreed meeting item, proposed after the call (backlog, no tier), and an approved investigation, which creates a card and starts a read-only run.
- `Revoke`, grant expiry, or leaving the call expires pending elevated proposals immediately and refuses pre-dispatch approvals with `"Needs elevation"`. With `stage_stop_enabled` also on, `Revoke` (only `Revoke`) also stops the stages started under that grant; expiry and call end do not, and a restart forgets them. Stopping a running plan may discard it, which cannot be undone. Check the board when told to.

## Updating the feature list

Any pull request that ships a feature or changes what is available must update the feature list in `README.md` and the affected guide page under `docs/` in the same pull request.

## Licence

RFactory is free software under the GNU Affero General Public License v3.0 only (`LICENSE`). Third-party parts and their licences are listed in `NOTICE.md`; upstream licence texts are in `LICENSES/`. This is not a legal review.
