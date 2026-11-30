---
status: approved
issue: 58
author: olafkfreund
parent: intent/2026-11-27-58-standup-notes.md
---

# Intent: Publish approved standup notes through a pull request

## Problem

Standup notes can be reviewed, approved and downloaded as Markdown. A team that wants the approved notes in its repository still has to copy the file and open a pull request manually. That step can change the reviewed text or select the wrong repository. [Merged notes slice](https://github.com/olafkfreund/RFactory/pull/74)

## Proposed outcome

A signed-in approver selects one repository from the call's recorded project scope and reviews the exact redacted Markdown and its destination on the RFactory page. On approval, CFactory opens a pull request for the single `standups/YYYY-MM-DD.md` file, and the page shows the pull request link. The audit record identifies the approver, destination, result and content hash. Notes remain available as a downloadable file under the existing retention rules.

## Affected users and systems

Standup participants, approvers, RFactory's notes page and the CFactory publishing tool. Repository publishing depends on the CFactory capability and its authorization checks. [CFactory #601](https://github.com/olafkfreund/CFactory/issues/601)

## Constraints

- Bind approval to the exact reviewed bytes, the selected repository and the path. Check project and repository eligibility at publication.
- Use only the CFactory write path and open a pull request. Keep the existing narrow pairing exception for this one approved file.
- Keep note text and credentials out of the audit log. Retain the existing content redaction and expiry for RFactory's local notes.
- Preserve the page download and its approval rules. Leave whole-conversation capture, card comments and Confluence to their existing slices.

## Open questions

If that date already has a notes file or an open notes pull request, should the approver see the existing result and stop, or explicitly approve a second file? Start with the safer default of stopping. Confirm what the CFactory tool can report about an uncertain write before defining a retry.
