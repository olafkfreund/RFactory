---
status: draft
issue: 28
intent: intent/2026-12-12-28-card-descriptions.md
---

# Spec: Approve durable card descriptions from the call

## Design

- Add optional `description` only to `create_card` and `update_card` in `core/src/actions/allowlist.js` and the Claude action prompt. A description alone qualifies as an update. Accept a well-formed, nonblank string up to 4,096 UTF-16 code units, with line feeds and tabs allowed and other control characters rejected. Preserve whitespace and line breaks. Omission preserves the existing behavior. The prompt drafts the full replacement from the request and omits the field when the request supplies no description. Keep the existing redaction check, and reject description strings altered by the redactors used on the action page and record.
- In `web/actions.js`, use the existing fresh, in-scope card read to capture the current description and issue reference (nullable), along with the existing card timestamp and repository binding. Require a usable timestamp and a complete, safe preview for an update. Put the preview fields and proposed `args.description` in the existing immutable, hashed payload. Keep preview fields separate from the MCP arguments. On approval, use the current fresh card check to compare the approved timestamp, description, issue reference and existing repository binding. A difference or unavailable read expires the proposal with a fixed message before dispatch. The proposal and result may name the card and say a description is included. Speak neither old nor new description text and use fixed description-result messages.
- In `web/public/app.js`, render the exact existing and proposed description in labelled plain-text blocks before Approve. Show an empty prior description explicitly. For a linked card, identify the linked issue as text and say that the new text replaces the visible issue body when synced, including any sections the approver leaves out. For create and unlinked cards, explain that CFactory stores the description on the card and includes it if it opens an issue. Disclose the existing 90-day action record. Use the same preview on initial load and live updates, keep the existing generic payload view for other arguments, and retain the current permission checks.
- In `core/src/sinks/cfactory-write.js`, use the existing write switch, separate key and tool names. For description writes, confirm the negotiated create/update tool advertises a string-capable `description` input before sending. Treat missing capability or unreadable discovery as unavailable and send no write. Keep discovery within the existing write deadline and scope it to description writes. Forward the approved arguments unchanged once. Handle the fixed CFactory `description_conflict` and `description_not_saved` reasons with safe messages. A conflict returns 409 and calls for a fresh proposal. Since the same conflict reason can follow a successful issue write and failed card update, the conflict message also asks the approver to check the issue. A transport failure or unrecognizable reply after dispatch is uncertain. Never retry or fall back to sending a description-free write. Report an indicated issue sync error without claiming that both destinations saved the text. The existing elevation callback and its final check immediately before `callTool` stay in place.
- The pinned CFactory #585 contract stores the description locally for an unlinked or sync-off card. It inserts the text between CFactory metadata and acceptance criteria on issue creation. A linked update replaces the visible issue body after checking the last mirrored text and preserves CFactory's hidden issue-create recovery marker. An already-matching issue body is a no-op at the host. The card/issue link is supplied by CFactory, never by the model. [Merged CFactory #585 contract](https://github.com/olafkfreund/CFactory/commit/ebf1471d145d3521e4cbf0cb77abd20a4340ee45)

## Alternatives rejected

- Put extra prose into the title or acceptance criteria. Those fields serve different purposes and leave the description empty.
- Show only a summary, a diff with omitted lines, or a redacted preview. The approval needs the complete current and proposed text.
- Send an expected revision as an MCP argument or add a separate issue write. The shipped CFactory contract accepts no caller revision and owns issue synchronization.

## Risks

- CFactory checks the issue body against its current mirrored description and offers no caller-supplied compare-and-set. A card change after RFactory's last read can escape that check. GitHub and GitLab issue edits between CFactory's fetch and write can also race. A conflict can follow a successful issue write if the card changed during CFactory's operation. This slice rejects detectable stale updates and reports the limits of confirmation.
- A linked update replaces the visible issue body, including any previous headings and inline acceptance criteria omitted from the new text. The page shows the whole replacement. An old or unsupported backend can refuse a description write. Issue creation or sync can also fail after the card already exists.
- `web/actions.js` is shared with the dispatch-elevation slice. Keep the presentation and protocol logic in the UI and write sink and preserve the existing grant checks, action claim and lifetime logic.

## Verification

- O1 — Core tests check text validation, unchanged wire arguments on create and update, capability refusal, issue sync outcomes, and one send. Action-manager tests cover approval and record persistence with a description, no prior write, and the existing writes-off and elevation paths.
- O2 — UI tests exercise reload and live proposals, exact old/new multiline text, hostile HTML rendered literally, write destination and retention copy, and an approval carrying the displayed proposal hash. Manager tests keep the old and new description out of spoken proposal and result text and refuse a preview altered by redaction.
- O3 — Action-manager tests change timestamp, description and issue reference independently after preview and verify 409 with zero sends. Sink and manager tests cover a CFactory issue conflict, a provider refusal, possible partial save and an uncertain result, with no retries or false success.
- O4 — The manager verifies an approved create and update against a disposable card and its issue in the test call, then changes the card or its issue between preview and approval and verifies the stale action is refused.
