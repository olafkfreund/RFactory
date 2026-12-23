---
status: approved
issue: 28
spec: spec/2026-12-12-28-card-descriptions.md
coders:
  1: codex # Heavy end-to-end approval, concurrent update and MCP protocol work.
tiers:
  1: "heavy — binds the exact approved text to a remote write and handles concurrent card and issue edits"
reviewers: [codex, agy]
# codex checks approval binding and concurrency.
# agy checks the upstream contract, grant boundaries and exact preview.
files:
  - core/src/actions/allowlist.js
  - core/src/actions/effects.js
  - core/src/brains/claude-action-system-prompt.txt
  - core/src/sinks/cfactory-write.js
  - core/test/actions.test.js
  - core/test/cfactory-write.test.js
  - core/test/claude-cli.test.js
  - web/actions.js
  - web/public/app.js
  - web/test/actions.test.js
  - web/test/app.test.js
  - graphify-out/** # Generated graph refresh required by the repo.
  - plan/2026-12-12-28-card-descriptions.md
dependencies: []
---

# Plan: Approve durable card descriptions from the call

Ship the description part of the November 27 slice-2 draft using the CFactory #585 contract at `ebf1471d145d3521e4cbf0cb77abd20a4340ee45`. CFactory #584 tracks stop and resume separately. The existing CFactory scope switch, `RFACTORY_WRITES` and separate key control the release. Creation can save a local description before an issue exists. When CFactory opens an issue it includes the description with its generated metadata and acceptance criteria. For an existing linked issue, the replacement is the entire visible body and CFactory preserves its hidden recovery marker. CFactory's last-mirrored-body check has no caller-supplied revision. A card can still change after RFactory's last read, and issue edits can race the provider write. A conflict can follow a successful issue write if the card changed concurrently.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 An approved create or update saves the proposed description on the card and carries it to the issue body when CFactory syncs the card to a supported issue host. | Action-manager and MCP sink fixtures exercise create, update, capability refusal and save outcomes against the pinned contract. | pre-merge |
| O2 Before approval, the page shows the full proposed text and, for an update, the full current description. It identifies the write destination, explains whole-body replacement for a linked issue, and discloses the 90-day action record. The bot can say that a description is included without reading it aloud. | UI and manager tests check multiline text, hash binding, literal rendering, disclosure and spoken output. | pre-merge |
| O3 Approval rejects a description update when the card changed since preview or CFactory reports a conflict with the linked issue. It tells the approver to review the current text and make a fresh proposal. An uncertain or partial result is reported to the approver. | Manager and sink tests exercise stale inputs, upstream conflict, possible partial save and ambiguous replies without retries. | pre-merge |
| O4 In a test call after deployment, the owner can verify an approved description on the card and its linked issue and see a stale update refused. | Manager verifies the board, linked issue, and rejection on the test deployment. | post-merge |

## Steps

1. Implement the description proposal and approval path end to end. Before changing production code, add an action-manager regression that submits a description update, sees both texts in the pending payload, changes the card description while holding its timestamp constant, then expects a 409 and zero writer calls. Record the red result from `node --test --test-name-pattern='description update rejects a changed preview' web/test/actions.test.js`. The current allowlist rejects the fixture at proposal time.
   - `core/src/actions/allowlist.js:4-52`, `core/src/brains/claude-action-system-prompt.txt:1-8` and `core/test/{actions,claude-cli}.test.js`. Add optional `description` to create and update only. Accept exact, nonblank, well-formed strings up to 4,096 UTF-16 code units, allowing LF and tab but no other control characters. Reject null, wrong types, blanks, oversized inputs, malformed Unicode, redaction changes and descriptions containing the literal `[redacted]` placeholder. The call and Claude adapter already redact the request before the model sees it (`web/call.js:737`, `core/src/brains/claude-cli.js:148-152`). Follow the Jira placeholder check in `web/actions.js:195-197`. Exercise a fake model proposal containing a pre-redacted description, with only placeholder text in the model fixture, and verify refusal before enqueue with zero sends. Omission follows the legacy path and a description-only update is valid. The prompt proposes a full replacement using the spoken details and omits the field when the request supplies no description. Keep the same allowed targets and reject extra fields.
   - `core/src/actions/effects.js:9-36` and `core/test/actions.test.js`. For description writes, generate one shared destination message for the page (`web/public/app.js:486`) and speech (`web/actions.js:98-99`). Say card only for an unlinked card that will lack both `ready` status and a pending issue-create attempt. For a linked card, say that CFactory can update the linked issue if sync is enabled for GitHub or GitLab. For an unlinked card that will be `ready` or has a pending issue-create attempt, say that CFactory can open an issue under the same condition. Base this on the approved arguments and card snapshot, as in pinned `github_sync.py:678-715`. A link alone does not establish the provider or sync status. Verify local-only and conditional issue messages, both supported hosts in the copy, the work-start warning, and reuse of the same summary on the page and in speech.
   - `core/src/sinks/cfactory-write.js:81-149` and `core/test/cfactory-write.test.js`. For description writes only, check the negotiated tool schema within the existing timeout for a string-capable `description`. The upstream type is `["string", "null"]`. Unavailable discovery or a missing field refuses the write. After the awaited `listTools`, check both `expired` and the original deadline at the dispatch boundary. Keep the synchronous #22 grant callback adjacent to `callTool` with no intervening await. Test a deferred `listTools` that resolves with the required capability after the write has timed out, flush the continuation, and assert zero `callTool` calls. Pass approved arguments verbatim to the existing tool, once. Carry the typed `description_conflict` and `description_not_saved` results to the manager with fixed messages. Treat conflict as a refusal and require review of the card and issue before proposing again, since the upstream conflict may follow a partial save.
   - In the sink, confirm description persistence on the raw reply before redaction. An update requires the returned `card_key` to equal the approved key. A create requires a valid CFactory-assigned `FCT-<positive integer>` key, since the request supplies none. For a local write, expect `description` to equal the approved text exactly. For replacement on an existing linked issue, require the same issue reference and the exact visible replacement after CFactory's recovery-marker stripping. CFactory returns that stripped host-saved body in `description`, so compare directly to the approved text and preserve every other character. For issue creation on a create or a previously unlinked update, require a new issue reference and expect the exact generated visible body from pinned `github_sync.py:186-203`. It starts with ``_Planned on the CFactory board as `<returned card_key>`._``, two LF characters, then the exact approved text. If criteria are present, append two LF characters, `## Acceptance Criteria`, two LF characters, and the `- [ ] <criterion>` lines joined with LF. Use approved criteria when supplied and the fresh card's existing criteria for an update that omits them. The recovery marker is absent from the returned description. Require the full expected body, including the approved text in its expected position.
   - Add sink fixtures for confirmed local create and update, linked replacement including an already-matching body, and issue creation with and without criteria. Include missing, null and mismatched descriptions, an issue-creating reply with different text or malformed generated sections, a wrong update key and an invalid create key. Report failed confirmation as an uncertain result with fixed copy that says the description save is unconfirmed and directs the approver to check the card and any linked issue. Keep explicit sync errors separate from card persistence. A reply with exact local text and a reported issue sync error can confirm the card only. A lost or malformed response after send is uncertain. Never retry, strip the description from the write, or call an issue-write tool.
   - `web/actions.js:98-99,149-181,325-381` and `web/test/actions.test.js`. For description proposals, reject text redaction would alter in the page or record. For updates, require `found.card.card_key === card_key` on both the preview read and the fresh approval read. `core/src/sources/cfactory.js:197-204` can return an in-scope card with a different key, whereas `lookupCard` checks equality. Require a usable timestamp and a safe, complete prior description and nullable issue reference. Bind them in the existing frozen and hashed payload beside the new description in `args`. At approval, compare the exact description and issue reference on the existing fresh card read, together with the timestamp, target checks and derived effects. If stale or unavailable, expire with 409 and a fixed request for a fresh proposal. Test an in-scope mismatched key at preview and again in a separate fixture at approval while repository, timestamp, description and issue reference match. Verify preview creates no pending proposal, and both cases send zero writes. Extend the hash-tampering pattern in `web/test/actions.test.js:60-64`. Submit a recalculated hash for each independently altered payload: whitespace-only change to proposed text, whitespace-only change to prior text, and issue-reference-only change with timestamp and descriptions fixed. Each returns 409 with zero sends. Independently test an issue-reference-only change on the fresh card itself with timestamp and description fixed.
   - In the manager, map upstream conflicts to 409 with a fixed message that asks the approver to check both destinations. Verify unconfirmed responses use the fixed unconfirmed message on the page and in speech, with no success claim. Indicate description inclusion without reading the description aloud. Keep preview metadata out of MCP arguments. Preserve the claim, work reservation, scope and generation checks, project and repository bindings, record-before-send, and the merged #22 grant paths for `code_card` and `run_card`. Keep these hunks local to description handling because the #22 dispatch-elevation slice also edits this file.
   - `web/public/app.js:472-550` and `web/test/app.test.js`. In the existing card approval renderer, put exact prior and proposed text in labelled plain-text blocks ahead of Approve. Show empty prior text explicitly. Use the shared destination message. Identify the linked issue as text, say that the whole visible issue body is replaced when synced, and disclose the 90-day action record. Keep the current approval hash and permissions. Verify initial load and live update render the same text, including whitespace and literal markup.
   - Verify with `node --test core/test/actions.test.js core/test/cfactory-write.test.js core/test/claude-cli.test.js web/test/actions.test.js web/test/app.test.js web/test/call.test.js web/test/server.test.js`. Run `graphify update .` after the code changes as required by the repo.

   Deps: none.

   Traps: Never pass an expected revision or issue reference to the MCP write tool. CFactory can reject an issue conflict before saving any card fields or dispatching work, but the same reason can follow a partial save. Use fixed result text and preserve the existing single-send and grant behavior. Use stub MCP clients, sources and clocks for these checks.

## Post-merge

1. The manager confirms that the target CFactory advertises #585 on both tools, obtains the owner's deployment approval and announces deployment on the agent bus. In the test Meet, use a disposable card in the configured repository. Approve create and update with distinct multiline descriptions and verify the card and linked issue carry the approved text. Then make a new update proposal, change its card or issue before approval, and confirm the stale approval leaves the newer text in place. Record the observed result for O4 before closing #28.

## Tests

Run the red check first. Run the step's targeted Node suites after implementation and expect all tests to pass, including #22's grant changes, project scope, redaction, and approve-once cases. Use no live credentials for pre-merge checks.

## Rollback

The manager can revert the RFactory change or roll back its image. Existing descriptions remain in CFactory and its issue hosts. Rollback does not issue compensating card or issue writes.

## Deviations

At the pinned CFactory revision, Card.issue_create_attempt reads a private attribute and cfactory_get_card serializes the public model. An absent field on an unlinked backlog update therefore cannot prove that no attempt is pending. The summary discloses possible issue creation in that case. A backlog create or an explicit null attempt on an unlinked backlog card receives the card-only summary.

The diff review extended step 1 to `core/src/sources/cfactory.js` and `core/test/cfactory.test.js`. Action reads verify the complete GitHub or GitLab issue project against the resolved repository, including subgroup paths. Description dispatch rechecks the proposal generation and expiry after discovery. Both preview texts undergo multiline credential checks. Description proposals reject padded criteria before hashing because CFactory strips that whitespace. The spoken sync warning includes any work-start outcome.

The re-review extended the creation preview to resolve CFactory's work-item destination from the read-only connection list. A single connection creates in the repository project. A mixed connection creates in the repository's work-item project on the referenced connection. The repository binding still uses the intake path when configured. A mismatch or unavailable destination refuses the proposal. The payload binds the repository id, connection id, provider, base URL and exact creation project. Approval compares the rebound repository path, and after tool discovery the writer verifies the resolved destination again before sending. A returned issue in a different project leaves the save unconfirmed.

CFactory can resume an attempt using its previously pinned repository, even if the tenant default has since changed. For an unlinked update that could open an issue, an inherited default therefore needs both an explicitly absent pending attempt and a matching current default. A public read that omits the attempt cannot establish this for a default-bound card. Preview validation also checks a newline-only join so it detects configured passphrases whose spaces survive line wrapping.

The whitespace review replaces the two line-join checks for configured secrets. The redactor compares preview text with each configured secret in two forms, with every whitespace run collapsed to one space and with all whitespace removed. The same comparison covers the separately registered CFactory writer key. Both prior and proposed descriptions retain their exact text for approval. The existing pattern checks also cover short dictated lines, including wrapped bearer tokens. This extends step 1 to `core/src/redact.js`.

The follow-up review restored the joined `toModel` check for recognisable credential patterns across short lines and blank lines. The generic Base64 heuristic keeps its normal log-window wrap width so separate short headings remain eligible for preview. Compact configured secrets must still contain at least eight characters after whitespace removal. Shorter compact forms retain exact and word-separated matching.

The credential-rule review moved preview matching into the shared redactor. It checks named credential rules and configured secrets against the literal text, the text with line breaks replaced by spaces, and the text with line breaks removed. Named rules retain the original break positions when scanning wrapped tokens, so a break can both delimit a bearer scheme and wrap its token. Only the literal text receives the generic Base64 check. The AWS rules also recognise temporary ASIA key ids in model and log output.

Preview validation now checks a fourth text view with line breaks and continuation indentation removed. The shared PEM scanner uses that view and maps marker offsets back to the original text, so log windows redact wrapped markers and payloads while preserving line endings and text after a closing marker.

The PEM eviction review extends step 1 to `web/shares.js` and its tests. PEM labels allow optional whitespace after BEGIN or END and compare equally across different wraps. When lines leave the 400-line log window, the share carries the unfinished marker fragment alongside the open label so a split opener still hides the payload and a split closer restores visible output.

The bounded-carry review gives PEM labels one definition with a 64-character limit (whitespace included, wrap breaks and their indentation excluded). The whole-window marker and the eviction carry both use it, so a longer candidate is not a marker in either view and the carried fragment stays at most `-----BEGIN` plus 64 characters. Real PEM labels are under 30 characters. The carry also drops the trailing carriage return of a CRLF log's last evicted line.

## Evidence

- 1 red: `node --test --test-name-pattern='description update rejects a changed preview' web/test/actions.test.js` → 1 failed before production edits. The proposal returned 400 instead of 202.
- 1: `node --test core/test/actions.test.js core/test/cfactory-write.test.js core/test/claude-cli.test.js web/test/actions.test.js web/test/app.test.js web/test/call.test.js web/test/server.test.js` → 390 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='^review:' web/test/actions.test.js core/test/cfactory.test.js` → all 8 diff-review regressions failed on HEAD before the fixes.
- 1: `node --test core/test/actions.test.js core/test/cfactory.test.js core/test/cfactory-write.test.js core/test/claude-cli.test.js core/test/redact.test.js web/test/actions.test.js web/test/app.test.js web/test/call.test.js web/test/server.test.js` → 461 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='^re-review:' core/test/actions.test.js core/test/cfactory.test.js core/test/cfactory-write.test.js web/test/actions.test.js` → all 7 initial re-review regressions failed on 848e33a before production edits.
- 1 red: `node --test --test-name-pattern='an inherited default' core/test/cfactory.test.js` → 1 failed before the default-bound recovery guard. The resolver returned the current default for an unknown pending attempt.
- 1: `node --test core/test/actions.test.js core/test/cfactory.test.js core/test/cfactory-write.test.js core/test/claude-cli.test.js core/test/redact.test.js web/test/actions.test.js web/test/app.test.js web/test/call.test.js web/test/server.test.js` → 469 passed, 0 failed after the re-review fixes.
- 1 red: `node --test --test-name-pattern='^normalised description:' core/test/actions.test.js core/test/cfactory-write.test.js` → 5 failed, 3 passed on 60cbbd3 before production edits.
- 1 red: `node --test --test-name-pattern='still refuses recognisable tokens' core/test/actions.test.js` → 1 failed before restoring short-line bearer detection.
- 1: `node --test core/test/actions.test.js core/test/redact.test.js core/test/cfactory-write.test.js core/test/cfactory.test.js core/test/claude-cli.test.js web/test/actions.test.js web/test/actions-record.test.js web/test/app.test.js web/test/call.test.js web/test/server.test.js` → 491 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='^preview regression:' core/test/actions.test.js web/test/actions.test.js` → all 4 regressions failed on c7b9138 before production edits and passed after the fix.
- 1: `node --test core/test/actions.test.js core/test/redact.test.js core/test/cfactory-write.test.js web/test/actions.test.js web/test/actions-record.test.js` → 164 passed, 0 failed.
- 1: `npm --prefix core test` → full core suite, 520 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='^credential views:' core/test/actions.test.js core/test/redact.test.js` → 9 failed and 30 passed on 43ca0d4 before production edits.
- 1: `node --test core/test/actions.test.js core/test/redact.test.js web/test/actions.test.js web/test/actions-record.test.js` → 181 passed, 0 failed, including the 39 credential-view regressions.
- 1: `npm --prefix core test` → 559 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='indented PEM continuations|wrapped mid-label' core/test/actions.test.js core/test/redact.test.js` → both regressions failed on 1d6bfdb before production edits.
- 1: `node --test core/test/actions.test.js core/test/redact.test.js web/test/actions.test.js web/test/actions-record.test.js` → 183 passed, 0 failed.
- 1: `npm --prefix core test` → 561 passed, 0 failed.
- 1 red: `node --test --test-name-pattern='PEM wrap positions|PEM eviction' core/test/redact.test.js web/test/shares.test.js` → 3 failed on 4c3f0ec before production edits. A wrapped block exposed its short payload, and splitting a marker at eviction either exposed the block or hid later output.
- 1: `node --test core/test/actions.test.js core/test/redact.test.js web/test/actions.test.js web/test/actions-record.test.js web/test/share-desktop.test.js web/test/shares.test.js` → 232 passed, 0 failed.
- 1: `npm --prefix core test` → 562 passed, 0 failed.
- 1: `CHROMIUM_BIN="$(command -v chromium)" npm --prefix web test` → 617 passed, 0 failed, 0 skipped.
- O1: core/test/cfactory-write.test.js
- O2: web/test/app.test.js
- O3: web/test/actions.test.js

- Lead reruns of the last rounds (red = the previous commit's sources with the new tests): 4c3f0ec→086aad1 3 failed, then 70 passed (full suites 1168 passed, 0 failed); 086aad1→27069f0 (including the partial WIP 4aba23f) 5 failed, then 78 passed; both full suites 1176 passed, 0 failed, 1 skipped.
- Not checked: a live share against a desktop; the two doubled-carriage-return cases in #128 (reported by Codex, not reproduced).

## Review triage

- codex r1: 6 findings
- codex r1 F1 [blocker] Key binding at preview and approval => fixed (Step 1 requires key equality and mismatched-read regressions)
- codex r1 F2 [blocker] Deadline after asynchronous discovery => fixed (Step 1 checks the dispatch deadline and tests zero late calls)
- codex r1 F3 [blocker] Confirm the returned description as well as the card key => fixed (Step 1 defines reply expectations and unconfirmed results)
- codex r1 F4 Conditional effects summary => fixed (Step 1 includes the shared formatter and its tests)
- codex r1 F5 Whitespace and issue reference hash coverage => fixed (Step 1 adds three independent tampering cases)
- codex r1 F6 Pre-redacted description => fixed (Step 1 rejects the placeholder and tests a fake proposal)

Lead triage of the diff reviews:

- Codex diff rounds 1-6: description binding, deadline and preview gaps, then secrets wrapped across lines in descriptions and logs => fixed in 848e33a through 086aad1 (four credential views, PEM wraps, eviction carry).
- Codex 99a3c573: P1 CRLF marker at eviction not carried; P2 unbounded carry => fixed in 27069f0.
- Codex 9df751be (on the cancelled run's design): three findings on overlong markers => fixed in 27069f0 by one 64-character PEM label rule.
- Codex 51bad9c0: two P1 cases with doubled carriage returns inside a marker split at eviction => deferred to #128 (needs `\r\r` endings and a split exactly at the 400-line boundary; same class as the six earlier wrap rounds).
- Behaviour change accepted: a PEM label longer than 64 characters is no longer treated as PEM; Base64 and hex rules still catch long payload lines.
