---
status: approved
issue: 208
intent: intent/2026-12-25-208-standalone-writes.md
---

# Spec: approved writes to the source in standalone mode

Written while the intent is still a draft; its open questions are answered here
with the bracketed defaults. Revisit this file if the approval changes one.

## Design

### Switches and configuration (GitHub and GitLab only)

Writes are on only when `scope.writes_enabled` is true, `RFACTORY_WRITES=on`,
and `scope.source` has all three:

- `write_token_file`: absolute path, regular file, mode exactly `0600`. A
  different file (inode) and a different value from the read token.
- `write_origin`: the exact `Origin` the page is served from, e.g.
  `https://rfactory.example.com`.
- `write_identities`: non-empty map of approver email (lower case) to the source
  account: a GitHub login string, or a numeric GitLab user id.

`writes_enabled: true` with any of them missing is `invalid-scope`. With writes
off the fields are not read. Writes are still refused for Jira, Linear and local
git, and GitHub with writes on refuses `projects`, `agents`,
`investigations_enabled` and `notes_enabled`.

### Operations

`issue_create` (title, body), `issue_comment` (number, body), `issue_close`
(number), `issue_reopen` (number). Fixed list; any other name or extra argument
is refused. `number` is a positive integer. Text is trimmed before it is frozen.
Title 1 to 200 characters on one line, body and comment at most 4000. Text must
pass `previewableText`, be unchanged by the redactor, and have no format
(including bidi and zero-width), Unicode line/paragraph separator or control
characters, except newline and tab in body and comment. A line that starts
with `/` (after spaces) is refused: GitLab runs such lines as quick actions
(`/label`, `/merge`, `/assign`), and some GitHub bots do too.

### Proposing

A form on the page posts `POST /api/actions`. Approvers only. The server reads
the issue fresh with the write credential, refuses a pull request, a close of a
closed issue or a reopen of an open one, and freezes the payload with the
issue's title and `updated_at`.

### Approval and sending

The existing engine in `web/actions.js` is reused: record before pending, SHA-256
of the frozen payload, ten-minute lifetime, five pending, approver role,
synchronous claim, `approved` and `executing` rows before the send, `uncertain`
on restart. The writer then, in order:

1. asks the source for the approver's permission (GitHub
   `GET /repos/{o}/{r}/collaborators/{login}/permission`, `admin` or `write`;
   GitLab `GET /projects/{id}/members/all/{user_id}`, `active` and
   `access_level >= 20`);
2. re-reads the issue and refuses a changed `updated_at`;
3. checks the proposal is still live;
4. sends one request, `redirect: 'error'`, with a timeout;
5. reports `done` only if the reply matches what was sent; `failed` on 400, 401,
   403, 404, 410, 422 or 429; otherwise `uncertain`. Never retried.

An approver with no `write_identities` entry gets 403 and the proposal stays
pending for another approver.

### Cross-origin protection

The server trusts `X-Forwarded-Email`. A DNS-rebinding page is same-origin to
itself and could set that header, so propose, approve and reject also require
`Origin === write_origin`.

### Credentials

GitHub: fine-grained token for the one repository, Issues read and write (plus
Metadata read, which every such token has). GitLab: writing needs the `api`
scope, which is broad; use a project access token or a dedicated bot account with
the Reporter role. The token is added to the redactor's secrets and given only to
the writer.

## Alternatives rejected

- OAuth account linking for the authority check: a sign-in flow, token storage and a database for one check. The declared map is weaker (the operator asserts the link) but the source still decides the permission.
- A second, standalone-only approval manager: duplicates the claim, expiry and record rules that must stay identical.
- Writing through `github-mcp-server` without `--read-only`: exposes many write tools; four REST calls are smaller and pinned.
- A model that proposes from text: no standalone caller needs it.
- Labels and board moves: a label can start a build; GitHub Projects needs another token and API.

## Risks

- No idempotency key or conditional write is used: a change between the re-read and the send is not caught, and after `uncertain` a person must look before proposing again.
- Any local process on the server host can forge the identity header and `Origin`. Same trust boundary as today's page, now with a write behind it; documented.
- A comment or new issue can trigger repository workflows and `@` mentions notify people. The approver sees the exact text.
- A wrong `write_identities` entry lends one person's source permission to another. Operator-controlled.
- The approval branch sits in `web/actions.js`, shared with CFactory writes: a payload with `kind` or `operation` would break recovery or be treated as Jira.

## Verification

- O1: `scope.test.js` and `server.test.js`: writes off reads no write file, `/api/actions` is 404.
- O2: `server.test.js`: propose then approve with a fake source; nothing sent before approval; tampered hash, non-approver, wrong Origin refused.
- O3: `source-write.test.js`: permission refused, changed `updated_at`, timeout gives `uncertain` with one request; `actions.test.js`: second approve sends nothing, restart marks `uncertain`.
- O4: `scope.test.js`: mode, same file and same value refused; token is redacted and absent from records and replies.
- O5: `readme.test.js` and review.
- O6: manual check after merge by the owner.
