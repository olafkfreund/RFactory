---
status: approved
issue: 58
intent: intent/2026-12-23-58-agreed-card-owner.md
---

# Spec: Keep the owner and the source on a backlog card made from an approved action item

## Design

**Switch.** A new optional boolean scope flag, `agreed_card_details_enabled`, in `core/src/scope.js` beside the agreed-items checks (lines 226-230). A non-boolean value is refused. `true` requires `agreed_items_enabled === true`, which already requires the paired `RFACTORY_AGREED_ITEMS=on`, a CFactory source, projects, notes and writes. There is no new environment variable. Absent or `false` means today's behaviour, byte for byte.

**The text.** A pure builder in `core/src/notes.js` returns the exact description from a stored note and the call's start time:

```
Owner: <owner>
From the standup notes of <YYYY-MM-DD>.
```

The `Owner:` line is present only when the note has an owner that is not blank. The date is the first ten characters of the set's `started_at` (UTC), the same date the approved Markdown shows (`core/src/notes.js:82`). The builder returns nothing if that is not a `YYYY-MM-DD` date. The lines are joined with one LF and there is no trailing newline. There is no due date, assignee or acceptance criterion.

**One source for the card's arguments.** The action manager (`web/actions.js:258-285`) exposes one function that builds and validates the agreed card's arguments from a note: title and `backlog` as today, plus `description` from the builder when the flag is on. It uses the existing allowlist validator (`core/src/actions/allowlist.js:39-71`), which refuses a description that redaction would change, that holds `[redacted]`, a credential pattern or malformed text. Three places use that one function:

- **Eligibility** (`approvedSource`, `web/notes.js:132`). An item whose arguments do not validate is not offered and a direct request for it is refused with no pending action and no journal line. An approved set cannot be edited, so such an item stays without the control; that is the safe result.
- **Page approval hash** (`approvalHash`, `web/notes.js:144`). With the flag on, every action item is bound as `{id, text, description}` instead of `{id, text}`, where `description` is the pure builder's output (a string, or `null` when it builds nothing). The hash does not depend on the validator, so a set that holds an item the validator refuses can still be approved; that item just gets no control. The approved Markdown folds whitespace, so the hash must hold the exact text the card will carry. With the flag off the hash input is unchanged. With the flag on, an item with no built or valid description is never staged as a title-only card.
- **Staging** (`submitAgreedCard`, `web/actions.js:263`). The validated arguments are frozen and hashed in the action payload as today. The notes manager passes the set's start time in the server-side options; the HTTP route still accepts only `{ "what": "agreed_card" }`.

**Before the click.** For an eligible item, the notes list carries `agreed_card_description` with the exact text. The page shows it under **Propose backlog card** with one sentence: proposing keeps this text in the action record for 90 days. Proposing already journals the title; the owner's name is new there.

**Write and confirmation.** Unchanged from #129 and #126. A backlog create with a description is the card-only case (`core/src/actions/effects.js:12-24`): the sink checks that the tool takes a description, runs the binding re-read, then the synchronous approval, access and lifetime check with no await before the send (`core/src/sinks/cfactory-write.js:118-141`). Success needs a valid `FCT-<n>` key, `issue_ref: null` and the exact description in the reply. For an approved-note card, anything else after the send keeps blocking a second create for that item. One case needs a change: CFactory's `description_conflict` reply arrives after the send and today ends as `refused` (`web/actions.js:530`), which the notes manager treats as free to propose again. For an approved-note create it ends as `uncertain` instead. Description updates from a call keep `refused`.

**A capability refusal can be proposed again.** Today the sink's "tool does not support card descriptions, nothing was sent" result ends as `failed`, and `canPropose` (`web/notes.js:139`) blocks a `failed` item for good. The sink adds a reason code to that result, and for an approved-note card the action manager finishes it as `refused`, which the existing rule already treats as a confirmed no-write result. Other callers keep `failed`.

**Expiry wording.** An agreed card with a description that expires keeps the wording the title-only agreed card uses today, not the "check the card and any linked issue" text meant for description updates (`web/actions.js:501-506` during dispatch, `web/actions.js:521-525` before it): there is no card yet.

## Alternatives rejected

- **A `Due:` line** (agy's suggestion). Rejected for this slice: intent decision 8 of 2026-11-27 keeps due dates in the note and the published file.
- **An assignee on create.** Rejected: decision 6, and the create tool has no such field.
- **Let the approver type the description.** Rejected: caller-supplied text on this route would need its own redaction and approval binding. The fixed route body stays.
- **No switch.** Rejected: agreed items are live in production, and a CFactory without the description field would refuse every agreed card.
- **A paired environment switch.** Rejected: it adds the pod runner and the bootstrap pair check (#131) for a flag that grants no new write.
- **Bind only the owner in the hash.** Rejected: binding the built description covers every byte the card will carry, including any later change to the builder.
- **Drop the description when the tool lacks the field and write the title alone.** Rejected: the write would differ from what was approved.

## Risks

- **Approval integrity.** If eligibility, the hash and staging built the text differently, a card could carry text the approver did not see. One function serves all three, and a test changes only the owner's spacing.
- **Privacy.** A person's name, as heard and as the approver left it, goes to the CFactory card and stays 90 days in the action record. It is shown with the retention sentence before proposing and again in the Actions preview.
- **A CFactory that does not echo `issue_ref: null` or the exact description** makes every such create `uncertain`. Post-merge step 1 checks the deployed reply shape on a disposable card before the flag is used.
- **Shared files.** `web/notes.js`, `web/actions.js` and `web/public/app.js` are busy files; other wave 5 teams may touch them. The hunks stay inside the agreed-card code.
- **In-memory sets.** A set approved before a restart is gone, so no stored hash crosses the change.

## Verification

- O1: notes-manager and route tests with the real managers and a fake writer show the exact description in the list, in the pending payload and in the Actions preview, with zero writes; the page test shows the text and the retention sentence beside the control; the Chromium case shows it on the project page.
- O2: a red test stages an approved item with an owner and expects the description (today there is none); a second red test changes only the owner's spacing after the preview and expects the old hash to be refused (today it is accepted). Action tests cover one write with the exact text, mismatched reply, binding drift and expiry during capability discovery, and re-proposal after the capability refusal.
- O3: scope tests for absent, false, true, wrong type and a disabled parent; with the flag absent and with it `false`, the hash, payload, eligibility, download bytes and the bytes sent to the publication fake equal expectations the test computes independently from the legacy rules; an owner holding `[redacted]`, and one that passes redaction but fails the preview check (forty `A`s), hides the control and a direct request returns 409 with no new journal line.
- O4: post-merge, by the lead on the deployed test project.
