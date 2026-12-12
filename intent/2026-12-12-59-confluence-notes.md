---
status: approved
issue: 59
author: olafkfreund
---

# Intent: Publish approved standup notes to Confluence

## Problem

Teams that keep their standup records in Confluence have to copy an approved RFactory download there by hand. The publication flow from [#58](../plan/2026-11-29-58-publish-approved-notes.md) targets a repository. Publishing to Confluence is the fourth slice of [#59](2026-11-27-59-jira-confluence.md) and is still absent from main.

## Proposed outcome

- **O1.** The designated project approver can review the exact redacted notes, title and operator-bound Confluence site, space and parent, then approve publication on the page. Unapproved notes, stale approval, a different destination and missing authority yield zero page writes.
- **O2.** Publishing creates one child page per approved standup. Repeating publication returns the existing result when confirmed and sends no second create after an uncertain result.
- **O3.** The destination is off by default and uses a distinct file-backed credential. Publication failures use fixed text, and the action record contains only metadata. Repository publication and Markdown download remain available under their existing settings.
- **O4.** After the owner authorizes the first live write, the lead verifies one disposable page under the intended parent, a repeat that returns the same page, and a refusal for an approver without Confluence create rights.

## Affected users and systems

The designated approver and readers of the bound Confluence space, the RFactory notes panel, project scope and action journal, and one Atlassian Cloud site.

## Constraints

Use one destination for one Factory project per deployment. The operator specifies the site, space and parent before the call, and callers cannot select or edit them. Require page approval of the note set and a separate page confirmation of the exact publication. The approver needs their own Confluence create rights. Use a dedicated scoped token from a mounted file, redact before publishing, and keep provider messages and credential material outside user-visible results and the action record. Create child pages only. Verify offline against recorded REST fixtures and keep the first live mutation with the lead, subject to the owner's OK.

## Open questions

- Which Atlassian identity should own the credential? Recommended: one named RFactory approver provisions their own purpose-scoped Confluence token and uses it only for this binding. This lets Confluence enforce that person's own rights without a shared automation identity or an OAuth rollout.
- How should the page present the approved Markdown? Recommended: render it as escaped, preformatted text in the Confluence page so the approved text is preserved and note content cannot introduce HTML or macros.
