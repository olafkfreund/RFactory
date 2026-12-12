---
status: draft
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
   - `core/src/actions/allowlist.js:4-52`, `core/src/brains/claude-action-system-prompt.txt:1-8` and `core/test/{actions,claude-cli}.test.js`. Add optional `description` to create and update only. Accept exact, nonblank, well-formed strings up to 4,096 UTF-16 code units, allowing LF and tab but no other control characters. Reject null, wrong types, blanks, oversized inputs, malformed Unicode and redaction changes. Omission follows the legacy path and a description-only update is valid. The prompt proposes a full replacement using the spoken details and omits the field when the request supplies no description. Keep the same allowed targets and reject extra fields.
   - `core/src/sinks/cfactory-write.js:81-149` and `core/test/cfactory-write.test.js`. For description writes only, check the negotiated tool schema within the existing timeout for a string-capable `description`; the upstream type is `["string", "null"]`. Unavailable discovery or a missing field refuses the write. Pass approved arguments verbatim to the existing tool, once. Carry the typed `description_conflict` and `description_not_saved` results to the manager with fixed messages. Treat conflict as a refusal and require review of the card and issue before proposing again, since the upstream conflict may follow a partial save. Report declared sync errors separately from confirmed card persistence. A lost or malformed response after send is uncertain. Never retry, strip the description or call an issue-write tool. Keep the grant callback immediately before `callTool`.
   - `web/actions.js:98-99,149-181,325-381` and `web/test/actions.test.js`. For description proposals, reject text redaction would alter in the page or record. For updates, require a usable timestamp and a safe, complete prior description and nullable issue reference. Bind them in the existing frozen and hashed payload beside the new description in `args`. At approval, compare the exact description and issue reference on the existing fresh card read, together with the timestamp, target checks and derived effects. If stale or unavailable, expire with 409 and a fixed request for a fresh proposal. Map upstream conflicts to 409 with a fixed message that asks the approver to check both destinations. Indicate description inclusion without reading the description aloud. Use fixed result text for description-specific failures and uncertainty. Keep preview metadata out of MCP arguments. Preserve the claim, work reservation, scope and generation checks, project and repository bindings, record-before-send, and the merged #22 grant paths for `code_card` and `run_card`. Keep these hunks local to description handling because the #22 dispatch-elevation slice also edits this file.
   - `web/public/app.js:472-550` and `web/test/app.test.js`. In the existing card approval renderer, put exact prior and proposed text in labelled plain-text blocks ahead of Approve. Show empty prior text explicitly. Identify the linked issue as text, say that the whole visible issue body is replaced when synced, and disclose the 90-day action record. For create or unlinked updates, explain that the card stores the text and CFactory includes it if an issue is opened. Keep the current approval hash and permissions. Verify initial load and live update render the same text, including whitespace and literal markup.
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

None yet.

## Evidence

## Review triage
