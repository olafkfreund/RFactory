---
status: approved
issue: 217
intent: intent/2026-12-25-217-voice-comments.md
---

# Spec: comment on a card by voice (#217)

Drafted before the intent was approved; do not approve it before the intent.

## The CFactory tool (other repository, blocks O6)

`cfactory_add_card_comment`, scope WRITE. This is the contract approved in CFactory #722.

- Input, all required: `repository_id` (integer), `card_key`, `issue_ref`, `body`
  (string, 1 to 2000).
- Refuses with `{ "error": ... }` when the card is not in `repository_id`, or has
  no linked issue, or its `issue_ref` differs from the one given.
- Posts exactly `body` to that issue through the card's git connection, at most
  once per call. It never retries the provider POST.
- Success: `{ "outcome": "posted", "card_key", "issue_ref", "comment_id" }`.
- An ambiguous provider result (timeout, dropped connection, 5xx) answers
  a JSON-RPC error saying the comment may have been posted, never a plain
  refusal. RFactory's MCP client throws on it, which is already `uncertain`.
- GitHub and GitLab only. Azure DevOps, Jira, a GitHub pull request and a GitLab
  text with a line starting with `/` are refused.
- It starts no stage.

CFactory today has `add_comment` only in the vendored `runners/` providers, and
`cfactory/git_providers.py` only reads comments.

## Design

One new action, `comment_card {card_key, body}`, in the existing action manager.

- **Hearing, no model.** A regex in `core/src/call/hearing.js`, like the stop
  command, takes the card key and the rest of the sentence as the body. The words
  are the heard words. The model prompt is not changed.
- **One pending comment per spoken request.** Captions grow and get rewritten.
  A changed body in the same block expires the pending proposal and queues the
  new text; once the first is approved or otherwise handled, nothing more is
  queued.
- **Call speech only.** `validate` accepts `comment_card` only with a `comment`
  flag that this path and its approval re-check pass. A model proposal or an MCP
  agent key is refused.
- **Card with a linked issue only**, in the call's snapshot and one of the call's
  repositories, with the issue in that repository. `issue_ref` is bound into the
  hashed payload.
- **Body:** 1 to 2000 characters, `previewableText`, unchanged by the redactor,
  no `@` followed by a name (mentions, emails) and no line starting with `/`
  (comment commands), so a comment cannot notify people or trigger automation
  that way.
- **Ordinary approval**, no branch-write elevation: it starts no work.
- **Shown:** the body in a `<pre>` on the page and as `args.body` in the CLI. It
  is not in `effects.text`, which is spoken.
- **Send once:** the existing claim, record and no-retry rules. The writer checks
  `listTools` first and sends nothing when the tool is absent. The proposal
  lifetime is re-checked at the send.

## Alternatives rejected

- RFactory posting to GitHub or GitLab itself: a new write credential and a
  second write path around CFactory.
- Letting the model draft the comment: the text could differ from what was said,
  and card or issue text could steer it.
- An idempotency key in the CFactory tool: needs a table and a migration, and
  RFactory never resends an approval.
- Comments stored only on the card: CFactory's thread is imported from the issue.

## Risks

- A pause can cut a long comment. The hold is longer and a later caption
  replaces the pending one. One approved in between keeps the cut text, which
  the approver saw.
- Unrelated speech in the same caption block joins the comment; the approver
  sees it and rejects.
- "Factory" at the start of a sentence inside the body ends the comment there.
  Same protection.
- After "uncertain", asking again can post a second comment. The message says to
  check the issue first.
- Workflows in a target repository that react to any issue comment will run.

## Verification

- O1: hearing, call and page tests.
- O2: page test and CLI projection test.
- O3: web action test: two approvals, one send; unknown reply gives `uncertain`.
- O4: web action tests for another repository, no linked issue, changed link.
- O5: writer test with a tool list lacking the tool.
- O6: live check after both deploys, with the owner's OK.
