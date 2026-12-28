# RFactory user guide

This guide walks through a call with **Factory**, from opening the project page to leaving the call.

## Open the project page and join a call

Sign in as a member. When project-aware calls are enabled, open your project's page (`/p/<slug>`) or choose a project from the **Project** picker. The page shows the project's repositories. A call stays bound to that project and its repositories until it ends. Standups, review, lookups, shares, actions, and investigations stay within their project. If another project has a call running, your page shows that RFactory is busy.

To bring Factory into a meeting, use the **Call** panel.

1. Paste the meeting invite into **Call link**.
2. Choose a [listening mode](#choose-a-listening-mode).
3. Click **Join**.

The call status changes to `in-call` once Factory is admitted. Factory introduces itself and tries to post a notice in the meeting chat. On Meet in captions mode, both wait until captions are confirmed on.

If Meet refuses admission, Factory retries within its join window. If the page reports a final refusal, ask the meeting host to be ready to admit Factory, then try again. [Meet admission issue](https://github.com/olafkfreund/RFactory/issues/49)

On a standalone GitHub installation with calls on, only an approver can **Join**; others see `Failed: forbidden`. Factory answers the standup, what is next and questions about that repository. It cannot change anything, look things up or share a screen.

## Choose a listening mode

Choose one source from **Listen** before clicking **Join**. The choice lasts for the whole call.

| Selector label | Value | Behaviour |
|---|---|---|
| **Auto** | `auto` (default) | Uses platform captions on Google Meet, and own transcription (`audio`) on other platforms when configured (falling back to captions if not). |
| **Captions** | `platform` | Always reads the meeting platform's live captions. |
| **Own transcription** | `audio` | Always uses RFactory's own speech-to-text service (`rfactory-stt`). Refuses to start with `stt-not-configured` if own transcription is not configured. |

The `Hearing:` status line shows which source Factory uses.

- `Hearing: captions` indicates platform captions.
- On Meet, wait if you see `Hearing: captions are not on yet; Factory cannot hear`.
- `Hearing: own transcription` indicates transcription on RFactory's servers. If the line adds `(no audio received)`, audio has yet to arrive after a participant was detected.
- `(call notice failed)` means the meeting chat notice could not be posted. The spoken greeting is the notice if Zoom guest chat fails.

See [How the bot hears](hearing.md) for audio privacy, language settings, and fallback behaviour.

## Meeting workspace

For a project with the workspace enabled, open the link in Factory's Meet notice or use **Meeting workspace** on the project page. Sign in with an account authorised for that project's workspace. The page shows whether Factory has joined and what it can hear.

Type a read-only question while Factory is in the call. Your question and reply are visible to you in the workspace during that call. The project page lists recent meetings so you can return after leaving Meet. An approver reviews the recap in the existing notes panel. An approved recap remains available for 30 days from the end of the meeting, unless an approver deletes it earlier. Separately published copies follow the destination's retention.

## Avatar and shared view

When an avatar is configured and the call platform supports it, Factory's camera tile shows an animated portrait. The mouth moves and the head nods as Factory speaks. The mouth closes when Factory finishes and the portrait blinks while idle.

When an approved board share starts, Factory says “Sharing the board” and shows the project's board in the meeting. Cards in a multi-repository view include the repository name. An investigation requested with a shared log can use the shared view when it is free. Members can click **Stop** in the **Share** panel to end a running share.

## Address Factory in a call

Start a new sentence with “Hey Factory” and a short pause, then say the request. A sentence that opens with “Factory,” also works. A casual mention in the middle of a sentence does not wake it. If Factory hears only “Hey Factory”, it says “Yes? I didn't catch the rest.”: say the whole request again, starting with “Hey Factory”.

## Common requests during a call

The examples use the fictional repository `alpha-service` and card `ALPHA-12`.

### Standup

Say “Hey Factory, give us the standup.”

Factory speaks a short headline from the project's board. The page shows the full lists. Use **Refresh** for a fresh standup without speaking in the call.
Say “Hey Factory, what's next?” and Factory speaks up to three ready cards in board order without calling a model.

### Read-only lookup

Say “Hey Factory, which pull requests are open in alpha-service?”

When lookups are enabled, Factory can read current CFactory data and GitHub data for repositories with a configured connection. Name the repository if it matters to your question. If a GitHub connection is missing, that repository's GitHub data is unavailable. Use the call page to see the answer and any source links. [Project-aware calls, slice B](https://github.com/olafkfreund/RFactory/pull/76)

Factory remembers the last 3 spoken questions and answers of the current call, so a follow-up such as “why is that one blocked?” can be understood. They are sent again to the project’s approved answer provider, shared by everyone in the call, never saved, and gone when the call ends. Typed workspace questions are not included. An answer that looks like it holds a credential is not remembered.

You can also ask Factory to review a card's code, for example “Hey Factory, review the code for FCT-12”. It reads only the pull request linked to the card's issue (from this repository, not a fork, and targeting the default branch), answers with up to three findings with file and line, says when it read only part of the change, and posts nothing. It needs lookups and a GitHub connection.

### Read-only investigation

Say “Hey Factory, investigate why the checkout test is failing in alpha-service.”

In a multi-repository project, name the target repository. Factory asks which one you mean if it cannot resolve a single repository. The request appears in the **Investigation** panel.

An approver checks the target and clicks **Approve** or **Reject**. Approval creates a tracking card and starts a read-only Claude investigation against the repository. Look in the panel for the report and test results.

### Screen share

Say “Hey Factory, share the board.” “Show us the issue list” shares the same board.

The proposal appears in the **Share** panel. An approver clicks **Approve** to open the project board in the shared view.

Unapproved share proposals expire after 10 minutes. A running board share stops after 30 minutes or when the call ends.

### Proposed board changes (actions)

Say “Hey Factory, move card ALPHA-12 to ready” or “Hey Factory, create a card in alpha-service for the login timeout.”

If changes are enabled, Factory adds a proposal to **Pending actions**. In a multi-repository project, name a repository when requesting a new card. For an existing card, RFactory checks that it belongs to the selected project and repository.

An approver checks the proposal's target and effects, then clicks **Approve** or **Reject** on the page. RFactory rechecks the target at approval time. Pending proposals expire after 10 minutes or when the call ends.

## Leave the call

Say “Hey Factory, stop” or click **Leave** on the project page. When asked by voice, Factory tries to say “Leaving now” before disconnecting. Use **Leave** if Factory cannot hear you.

## Roles and permissions

Decisions on proposals and running work happen on the signed-in page or the signed-in CLI when CLI approvals are enabled for the deployment.

| Role | What you can do |
|---|---|
| `member` | Open the project page, read the board and review, join or leave calls, and stop a running share or investigation on the signed-in page or signed-in CLI. |
| `approver` | Approve or reject proposed actions, shares, and investigations on the signed-in page or signed-in CLI. Approve notes when enabled. Schedule a meeting and request or revoke an elevated grant where pairing is available. |
| `admin` | Manage browser profiles. Approval requires the separate `approver` role. |

Every `approver` and `admin` must also be listed as a `member`.

To comment on a card's linked issue, say "Factory, comment on FCT-12: the build is red." during a call. An `approver` sees the exact text, card and issue, then approves or rejects it. Only call speech can propose a comment. It needs writes on and a CFactory that offers `cfactory_add_card_comment` (GitHub and GitLab issues only). Comments with an `@name`, an email address, a credential, a line starting with `/` or more than 2000 characters are refused. A comment is sent once and never retried; if Factory says it may have been posted, check the issue first. If Factory heard the sentence wrong, reject it and say it again.

To change a plan that waits for approval, say "Factory, ask for a change to the plan for FCT-12: add a rollback step." during a call. An `approver` sees the heard words, the plan as it is now and the complete new card description, then approves or rejects it. After the approval the card (and its linked issue, if sync is on) gets that description and PFactory plans again. The new plan needs its own approval in PFactory; nothing is built by this one. Only call speech can ask for it. It is sent once and never retried: if Factory is not sure the plan was changed, read the plan before asking again. If Factory says the card has the new text but the plan was left as it is, the plan was approved or changed meanwhile, and a build gets the card's new text. It needs writes on, a CFactory that offers `cfactory_revise_plan` and a PFactory that checks the plan version.

When elevated builds are enabled for a deployment, `code_card`, `run_card`, `delete_card` and `create_card` require an active `branch-write` grant, and so do `update_card`, `move_card` and `reprioritise_card` when they set a tier or status or would start the code stage. Without a grant, Factory refuses the proposal or approval with `"Needs elevation"`. `plan_card`, `test_card` and other card edits need no grant. Two things create a card without a grant, each still needing an approver: a card from an agreed meeting item, proposed after the call (backlog, no tier), and an approved investigation, which creates a card and starts a read-only run. Clicking **Revoke**, letting the grant expire, or ending the call expires pending elevated proposals and blocks unapproved dispatches. With `stage_stop_enabled` also on, **Revoke** (only Revoke) also stops the stages started by actions approved under that grant; expiry and call end do not. Stopping a running plan may discard it, which cannot be undone. A restart forgets which stages those were. Check the board when told to.

### Run tests under a grant

When the deployment enables elevated commands, an approver with an active `tests` (or `branch-write`) grant sees **Run tests** for each repository of the call's project. The button proposes one run of the repository's configured test command; approve it on the same page. A Claude agent starts it in an investigation sandbox and reports the result, and the page shows the exit code, the counts and the last 20000 characters of output. RFactory does not record or speak the output, or give it or the run's report to agent keys; AIFactory keeps its own copy of the output tail and report. The run stops when the grant is revoked or expires, or the call ends. Limits: project calls only, one test run per approval, no other command and no terminal, no approval from the CLI, at most 30 minutes, 2 M tokens and 200 turns, and each run creates a card.

## CLI approvals and decisions

When the deployment enables `RFACTORY_CLI_APPROVALS=1`, signed-in users can list pending proposals and submit decisions from the `rfactory` CLI for a specific project (`--project <id-or-slug>` or `RFACTORY_PROJECT`). Add `--json` to any command for machine-readable output.

1. Sign in and find your project:
   - `rfactory login`
   - `rfactory projects`
2. List pending proposals and running work to get the proposal `id` and 64-character SHA-256 `hash`:
   - `rfactory actions --project <id-or-slug>`
   - `rfactory shares --project <id-or-slug>`
   - `rfactory investigations --project <id-or-slug>`
3. Submit a decision against the reviewed target:
   - `rfactory approve <action|share|investigation> <id> --hash <sha256> --project <id-or-slug>` (`approver` role)
   - `rfactory reject <action|share|investigation> <id> --hash <sha256> --project <id-or-slug>` (`approver` role)
   - `rfactory stop <share|investigation> <id> --project <id-or-slug>` (`member` role; `stop action` is refused)

An `approver` can also propose an investigation into the running call:

- `rfactory investigate --project <id-or-slug> [--repo <name>] "<request>"`

It only proposes: the proposal is pending until an approver approves it, on the page or with `rfactory approve investigation`. It needs a running call for that project (otherwise exit 4). `--repo` is needed when the project has more than one repository. The page and `rfactory investigations` show it as proposed from the CLI.

`approve` and `reject` require the exact `--hash` from the reviewed proposal; the CLI never fetches a newer hash for you. `stop` returns the server's result even when termination is not confirmed yet (`Stop not confirmed yet.`).

If a command is refused, check the exit code and message:

- Exit `2`: invalid arguments, unsupported kind (such as `stop action`), missing or malformed `--hash`, or missing `--project` / `RFACTORY_PROJECT`.
- Exit `3`: not signed in, expired or wrong-server session, CLI approvals disabled on the deployment, or missing required role (`approver` for `approve`/`reject`, `member` for `stop`).
- Exit `4`: stale hash or proposal state, unknown or already-finished target, or target belongs to a different project.

## Platforms and listening modes

| Platform | Listening mode | Code status | Live verification status |
|---|---|---|---|
| **Google Meet** | `platform` (Captions) | Supported | Confirmed in the `#73` live check ([first-question captions #56](https://github.com/olafkfreund/RFactory/issues/56)). Note: Meet still sometimes refuses Factory on the first attempt from a fresh VM ([Meet admission #49](https://github.com/olafkfreund/RFactory/issues/49)). [Caption recognition #80](https://github.com/olafkfreund/RFactory/issues/80) live check is pending. |
| **Google Meet** | `audio` (Own transcription) | Supported | Confirmed in the `#73` live check after the [#67](https://github.com/olafkfreund/RFactory/issues/67) fix. |
| **Microsoft Teams** | `platform` or `audio` | Accepts Teams links and offers both modes. | Anonymous guests could not reliably use Teams captions. The live rerun with own transcription remains pending. [#16](https://github.com/olafkfreund/RFactory/issues/16) |
| **Zoom** (guest calls, slice A) | `platform` or `audio` | Accepts ordinary browser guest invites with the desktop runner and `RFACTORY_ZOOM_CALLS=1`. The switch is off in the recorded release. | Guest admission, hearing, speaking, and leaving still need a live check. That check starts with captions. [#1](https://github.com/olafkfreund/RFactory/issues/1#issuecomment-7237993130) |

For spoken commands (notes, shares and card changes), choose `audio` where you can. Meet's captions can lose the first word of a fresh request, and that word may be the command. [How the bot hears](hearing.md#captions-or-audio-for-spoken-commands) · [#190](https://github.com/olafkfreund/RFactory/issues/190)

Per-repository GitHub reads remain unverified live on the deployment. The slice B live check did verify approved changes and project isolation. [Slice B live results](https://github.com/olafkfreund/RFactory/issues/52#issuecomment-7228637873)
