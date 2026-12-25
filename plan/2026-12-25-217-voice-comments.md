---
status: approved
issue: 217
spec: spec/2026-12-25-217-voice-comments.md
tiers:
  1: "standard — new routing regex with table tests"
  2: "heavy — security: what text and who may be written to an issue"
  3: "heavy — send-once write and result classification"
  4: "heavy — approval, project scope and concurrency"
  5: "heavy — concurrency: replacing a pending comment from a live call"
  6: "standard — page and CLI preview with tests"
  7: "light — documentation"
reviewers:
  - agy  # diff review: external write and approval security; Codex is out of quota until 2026-12-27
files:
  - core/src/call/hearing.js
  - core/src/actions/allowlist.js
  - core/src/actions/effects.js
  - core/src/sinks/cfactory-write.js
  - core/src/rfactory-client.js
  - web/actions.js
  - web/call.js
  - web/public/app.js
  - core/test/hearing.test.js
  - core/test/actions.test.js
  - core/test/cfactory-write.test.js
  - core/test/rfactory.test.js
  - web/test/actions.test.js
  - web/test/call.test.js
  - web/test/app.test.js
  - README.md
  - docs/user-guide.md
  - graphify-out/**
  - intent/2026-12-25-217-voice-comments.md
  - spec/2026-12-25-217-voice-comments.md
  - plan/2026-12-25-217-voice-comments.md
dependencies: []
---

# Plan: comment on a card by voice (#217)

"Factory, comment on FCT-12: <text>" queues `comment_card {card_key, body}`; an
approver confirms on the page or CLI; it is sent once through CFactory.
There is no `coders:` entry: the steps are sequential and stay with the manager.

## Precondition (blocks every step)

CFactory `origin/dev` has `cfactory_add_card_comment` (scope WRITE), input
`{repository_id, card_key, issue_ref, body}`, success
`{outcome:'posted', card_key, issue_ref, comment_id}`, refusal `{error}`,
ambiguous provider result a JSON-RPC error (the client throws), no provider
retry, starts no stage. GitHub and GitLab only (CFactory #722). Check with `git -C ../../CFactory show origin/dev:apps/backend/cfactory/mcp.py | grep -n cfactory_add_card_comment`.
It does not exist at 74fe3e0. If the shipped shape differs, stop and re-plan.

## Fixed rules (from the spec)

- Call speech only; never the model or an MCP agent key.
- Only a card in the call's snapshot and repositories, with a linked issue in
  that repository.
- Body 1 to 2000, `previewableText`, unchanged by `redactor.toModel`, no
  `/@[\p{L}\p{N}_-]/u`, no line matching `/^\s*\//m`.
- No elevation, no work, no retry. The body is never in `effects.text` or speech.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 pending action shows exact text, card, issue | steps 1, 4, 5, 6 tests | pre-merge |
| O2 approve or reject on page and CLI with the text | step 6 tests | pre-merge |
| O3 at most one send, unknown never retried | steps 3, 4 tests | pre-merge |
| O4 project and linked-issue scope | step 4 tests | pre-merge |
| O5 missing tool sends nothing | step 3 test | pre-merge |
| O6 comment appears once on the issue | live check | post-merge |

## Steps

Run every test as `node --test <file>` from the repository root, red before the
change. Never run `npm install` or `npm ci` in a worktree (it can empty the main
checkout's `node_modules`); link `node_modules` as other worktrees do.

1. `core/src/call/hearing.js`: beside `STOP` (about line 35) add

   ```js
   const COMMENT = new RegExp(ASK + String.raw`(?:comment|add\s+a\s+comment)\s+(?:on|to)\s+(?:card\s+)?${FCT_KEY}(?![\p{L}\p{N}'’])(?:\s*[:,.;—–]+\s*|\s+-+\s+|\s+)(?=[\s\S]*[\p{L}\p{N}])([^\s:,.;—–][\s\S]*)$`, 'iu');
   const COMMENT_UNCLEAR = new RegExp(ASK + String.raw`(?:comment|add\s+a\s+comment)(?=\s+(?:on|to)\b|\s*[.!?…:,]*$)`, 'i');
   ```

   The boundary after the number stops `\d+` from backtracking into the body
   ("comment on FCT-12" must not mean card FCT-1, body "2").
   - `kind` chain (lines 118-120), after `stop-clarify` and before `notes`:
     `comment` when `COMMENT` matches, else `comment-clarify`.
   - A `comment` passes `target: { card_key: 'FCT-<n>', body, slot }` (body
     trimmed, punctuation kept; `slot` is `slot.identity ??= {}`).
   - Once per slot, not by the history prefix rule: `canDispatch` for `comment`
     is `slot.commented !== n`, set on dispatch. A grown or rewritten caption
     dispatches again, and step 5 replaces the pending one. An earlier
     `comment-clarify` in the slot does not block it.
   - Add `kind === 'comment'` to the bare-wake `accepted` test (line 122).
   - Line 172: also hold `quietMs * 3` any unsettled block whose last request
     matches `COMMENT_UNCLEAR` (it covers `COMMENT`).

   Red tests (`core/test/hearing.test.js`, routing table about line 495, fake
   clock for the timed ones):
   - "Factory, comment on FCT-12: the build is red." is `comment` with that card
     and body; "add a comment to card fct 12, please check" is `comment`.
   - "comment on FCT-12", "comment on FCT-12.", "comment on FCT-12:",
     "comment on FCT-12's build" and "comment on the login card" are
     `comment-clarify` with no target.
   - "add a comment box to the login card" and "add a comment thread feature to
     the backlog" stay `action`; "add a note: x" stays `note`.
   - captionsMode "Factory comment on FCT-12 the build is red" is `comment`.
   - The key, then the body after more than `quietMs` and less than three times
     it: one `comment`, no clarify.
   - A body that grows, gains a second sentence, or has a word rewritten after
     dispatch dispatches again with the same `slot`; a punctuation-only edit does
     not.

   → `node --test core/test/hearing.test.js`. Deps: none.
2. `core/src/actions/allowlist.js`: add `comment_card` to `ACTIONS`,
   `FIELDS.comment_card = ['card_key','body']`; `hasAllowedFields` takes a fourth
   argument `comment` and refuses `comment_card` unless it is `true` (the
   `stop_stage` pattern, line 38); `validate` passes it through and, for this
   action, requires both args and the body rules above.
   `core/src/actions/effects.js` `deriveEffects`: early branch like
   `delete_card` (line 50) returning `{startsWork:false, stages:[], github:true,
   text: "Add a comment to FCT-12, '<title>', on its linked issue <issue_ref>."}`.
   Red test (`core/test/actions.test.js`): accepted only with the flag; refused
   for empty, 2001 characters, "@name", "a@b.com", "/approve", a credential,
   a control character; effects text has the issue and not the body; no
   elevation from `cardWriteNeedsElevation`.
   → `node --test core/test/actions.test.js`. Deps: none.
3. `core/src/sinks/cfactory-write.js`: `TOOLS.comment_card =
   'cfactory_add_card_comment'`. In `apply` (line 156 on): a branch like
   `stopWrite` that calls `listTools` and, without the tool, returns
   `{outcome:'failed', detail:'CFactory cannot add a comment here. Nothing was sent.', card:null}`.
   Tool args are `args` as given (`repository_id, card_key, issue_ref, body`).
   Classify before the `card_key` check (line 273): `Internal error` →
   `uncertain` with detail "The comment may have been posted. Check the issue
   before asking again."; other `error` → `failed`
   with `safe(error)`; `posted` with equal `card_key` and `issue_ref` and a
   `comment_id` → `done`, detail "Comment added."; anything else → `uncertain`.
   `started` is null, `card` is null.
   A timeout, a thrown JSON-RPC error or `isError` returns the shared `uncertain` object (lines 162-163,
   returned at 208-223) before any new branch, so give that object the "may have
   been posted" detail when the action is `comment_card`.
   Red test (`core/test/cfactory-write.test.js`): each case above; `callTool`
   runs at most once; missing tool never calls it.
   → `node --test core/test/cfactory-write.test.js`. Deps: 2.
4. `web/actions.js`:
   - `submit` (line 378): new option `comment = false`, passed to `validate`.
     After the card read (line 439 on), for `comment_card` require
     `before.issue_ref`, else 409 "FCT-12 has no linked issue, so there is
     nowhere to comment."; require `parseIssueRef(issue_ref)` and
     `previewableText(issue_ref)`, and with repositories its `project` equal to
     the card's repository path, else "I can't do that.". Put `issue_ref` and
     `repository_id` (`repositoryId ?? scope.source.repository_id`) into the
     frozen payload.
   - `approve`: pass `comment` to `validate` (line 741); expire when
     `found.card.issue_ref !== entry.payload.issue_ref`; add comment to
     `dispatchCheck` (line 765) and, like `describing` at line 789, finish a
     `proposal-expired` refusal as `expired` "This action has expired." (without
     this it falls through to `uncertain`); call `writer.apply('comment_card',
     {repository_id, card_key, issue_ref, body}, before, dispatchCheck, checkBinding)`.
   - Result speech (line 832 on): done → "Comment added to FCT-12."; uncertain →
     the writer's detail. Use the same detail for `comment_card` in
     `recoverActions` (line 90) and the `apply` catch (line 779).
   - New `withdraw(id)`: if the entry is a `pending` `comment_card`,
     `await expire(entry)` and return true; else false. Export it beside `reject`.
   Red test (`web/test/actions.test.js`, template "a delete waits for approval,
   is sent once", about line 2430): pending with `args.body`, one send after two
   concurrent approvals; reject sends nothing; refused: no linked issue, card of
   another repository, link changed before approval, expired at send, without the
   `comment` option, `submitAgent`, and a model proposal through `request`;
   unknown reply, thrown writer and recovery → `uncertain` with the "may have
   been posted" detail, no second send; `withdraw` expires a pending comment and
   returns false once it is approved.
   → `node --test web/test/actions.test.js`. Deps: 2, 3.
5. `web/call.js`: in `requestAction` (line 611) handle `comment` like `stop`:
   submit `{action:'comment_card', args:{card_key, body}}` with
   `{generation, snapshotKeys, defaultRepositoryOnly:false, comment:true}`;
   without `actions` say "Comments aren't available here.". Keep a per-call map
   `target.slot` → `result.action.id`. If the slot already has one, first
   `actions.withdraw` it (requests run one at a time through `drain`, so the
   earlier submit has returned); when that is false, say "The earlier comment was
   already handled, so I did not queue another." and submit nothing. In the
   credential refusal (line 807) also withdraw the slot's earlier one. Line 697:
   `comment` goes to `requestAction`; `comment-clarify` speaks "Please name the
   card, for example: comment on FCT-12: the build is red.".
   Red test (`web/test/call.test.js`): a spoken comment reaches `submit` with the
   exact body and no `brain.propose`; a longer caption in the same slot leaves one
   pending action with the full text; after approval it queues nothing more; an
   unclear one gets the hint. Regression guard, green before and after (#132): a
   credential split by spaces is refused and never submitted.
   → `node --test web/test/call.test.js`. Deps: 1, 4.
6. `web/public/app.js` (line 528 block): for `a.args.body`, leave it out of the
   JSON dump and show "Comment" in a `<pre class="action-payload">`, "Posts to
   <a.issue_ref>." and "RFactory retains the comment in the action record for 90
   days.". `core/src/rfactory-client.js` line 52: add `body` to the action `args`
   fields. Red tests (`web/test/app.test.js`, `core/test/rfactory.test.js`): the
   full multi-line body appears on the page as text (no HTML parsing) and in
   `rfactory actions` output.
   → `node --test web/test/app.test.js core/test/rfactory.test.js`. Deps: 4.
7. `README.md` (near line 275) and `docs/user-guide.md` (near line 111): the
   phrase, that only call speech can propose it, the refused content, approval,
   send-once and the CFactory version needed. Then `graphify update .`.
   → `node --test core/test/readme.test.js`. Deps: 4, 5, 6.

## Post-merge

1. After CFactory with the tool is deployed, bump RFactory in factory-gitops
   (merges only push images) and, with the owner's OK, approve one comment on a
   test card; it appears once on the issue (O6).

## Left out

Comment by issue number without a card, cards with no linked issue, proposals
from MCP agents or typed model requests, mentions, editing or deleting comments,
deduplicating two separate proposals.

## Tests

`node --test` on each file named in the steps; all pass.

## Rollback

Revert the merge and redeploy. Pending proposals die with the restart. Posted
comments stay on the issue.

## Deviations

- Step 1 to 5: line numbers in the steps were stale after #207 to #220; code was found by name.
- Step 3: `COMMENT_UNCONFIRMED` lives in `core/src/actions/effects.js` so the writer and `web/actions.js` share it.
- Step 5 (added): a queued comment of the same slot is replaced in the queue, because the queue limit
  could otherwise drop the newest text and leave a cut one pending. A credential refusal also removes the
  queued one, and withdraws one whose submit is still running (`c.latestComments`).
- Step 5: the withdrawn id is forgotten before the resubmit, so a refused resubmit is not later reported as "already handled".
- Step 6: `rfactory actions` already prints `args` unfiltered; the `rfactory-client.js` field list only
  shapes the `heard` event stream, so its test is in the `heard` test.
- Step 1 (review r1): a card number followed by "," or "." and a digit asks again; the earlier
  lookahead and the body `.trim()` did nothing and are removed.
- Step 4 (review r1): the unused `COMMENT_UNCONFIRMED` choice in the approve catch is removed.
- Step 5 (review r1): a newer caption of a pending or submitting comment skips the batch and queue limits.
  An id withdrawn right after its submit is not kept.

## Evidence

Each step's tests were run with `node --test <file>`, red before the change and green after.

| Step | Red | Green |
|---|---|---|
| 1 `core/test/hearing.test.js` | 61 pass, 4 fail | 65 pass, 0 fail |
| 2 `core/test/actions.test.js` | 78 pass, 2 fail | 80 pass, 0 fail (one run at 79/1: a test input, one long run of x, was read as a credential) |
| 3 `core/test/cfactory-write.test.js` | 43 pass, 2 fail (`write-action-not-allowed`) | 45 pass, 0 fail |
| 4 `web/test/actions.test.js` (`comment\|withdraw`) | 0 pass, 5 fail | 5 pass; whole file 209 pass, 0 fail |
| 5 `web/test/call.test.js` (`comment`) | 0 pass, 5 fail | 6 pass; whole file 208 pass, 0 fail |
| 6 `web/test/app.test.js`, `core/test/rfactory.test.js` | app 1 fail; rfactory `heard` 18 pass, 1 fail | both files 102 pass, 0 fail |
| 7 `core/test/readme.test.js` | docs only | 7 pass, 0 fail |

The queue and in-flight cases of step 5 were added after the code, so they have no red run.

Full suites: `cd core && node --test` 844 pass, 0 fail, 1 skipped; `cd web && node --test` 1070 pass,
0 fail, 2 skipped. `graphify update .` was run. No live call, image build or deploy.

After review r1: red before the fix, `web/test/call.test.js` (`comment|credential`) 11 pass, 2 fail and
`core/test/hearing.test.js` (`comment`) 3 pass, 1 fail; green 13/0 and the whole hearing file 65/0;
`web/test/actions.test.js` (`comment|withdraw`) 5/0. The coverage-only cases have no red run; each was
checked by removing its line, which fails one test. Full suites: core 844 pass, 0 fail, 1 skipped;
web 1073 pass, 0 fail, 2 skipped.

## Review triage

All findings were checked against the code; the regex ones were run in node.

### claude-correct r1

| Finding | Severity | Outcome |
|---|---|---|
| Regex backtracks into the body ("FCT-12" is FCT-1, body "2") | high | fixed: boundary and body rules, step 1; rows added |
| A held or partial clarify blocks the full comment through history | high | fixed: `comment` dedupes on `slot.commented`; hold covers `COMMENT_UNCLEAR` |
| Timeout and `isError` return the generic `uncertain` before the new branch | medium | fixed: step 3 sets the shared object; step 4 covers recovery and the catch |
| `COMMENT_UNCLEAR` swallows "add a comment box ..." | low | fixed: needs `on`/`to` or end of sentence; rows added |
| Credential body replacement is dead code; its test is not red | low | fixed: dropped; test kept as a regression guard |

### claude-secure r1

| Finding | Severity | Outcome |
|---|---|---|
| Regex backtracking and junk bodies | high | fixed: as above |
| A truncated comment stays pending, or a caption rewrite queues a second | high | fixed: same slot redispatches, `withdraw` then resubmit (steps 1, 4, 5); tests added |

### claude-lean r1

| Finding | Severity | Outcome |
|---|---|---|
| Comment with no body matches the wrong card or junk | high | fixed: as above |
| The hold misses a key-only partial and has no test | medium | fixed: step 1 hold and fake-clock test |
| Credential substitution is not needed | medium | fixed: removed; step 5 stays heavy for the replacement |
| Desktop exclusion entry is not needed | low | fixed: removed (that regex cannot match a comment) |
| Bare-wake `accepted` change is untested | low | fixed: captionsMode row |

### claude-correct r1 (diff)

| Finding | Severity | Outcome |
|---|---|---|
| A grown comment is dropped by a full batch or queue while the cut one stays pending | low | fixed: a replacement skips both limits; call test |
| "FCT-1,000 users affected" comments on FCT-1 | low | fixed: a number followed by `,` or `.` and a digit asks again; rows added |

### claude-secure r1 (diff)

| Finding | Severity | Outcome |
|---|---|---|
| A replacement of a submitted or submitting comment hits the queue-full drop | low | fixed: same change; both states tested |

### claude-proof r1 (diff)

| Finding | Severity | Outcome |
|---|---|---|
| A credential caption during the first submit leaves a withdrawn id; the next clean one says "already handled" | high | fixed: the id is kept only when not refused; the mock now withdraws an id once; test |
| Removing `checkBinding` from the comment send leaves tests green | medium | rejected: `checkBinding` is built only for `entry.authorized` (approved notes and agents), and neither can propose `comment_card`, so it is always unset here. A spoken comment re-checks card, repository and issue_ref at approval, like other call writes. The argument stays for the writer's uniform signature |
| Both `c.comments` deletes are uncovered | medium | fixed: credential and refused-resubmit cases added |
| `c.queue.splice` is uncovered | low | fixed: in-flight case added |
| The issue_ref checks at submit are uncovered | low | fixed: unbound unparsable and credential cases |
| The punctuation-only body lookahead is uncovered | low | fixed: rows added |
| Unneeded lookahead, `.trim()` and catch ternary | low | fixed: removed |
| The relinked-card line at approval is uncovered | low | fixed: kept (without it the state is `refused`, not `expired`); the state is asserted |

### agy-diff r1

| Finding | Severity | Outcome |
|---|---|---|
| Hidden characters (direction overrides, zero width, line separators) pass the text rule, so the approver could see other text than is posted | high | fixed: such text is refused; the test failed first |
| A credential caption after the comment was handled forgets it, so a later clean caption queues a second comment | low | fixed: a handled comment stays known; the test failed first |
| A proposal withdrawn during its submit is still announced as waiting for approval | low | fixed: nothing more is said, the credential refusal was already spoken; the test failed first |
