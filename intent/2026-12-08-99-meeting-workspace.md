---
status: approved
issue: 99
author: "olafkfreund"
---

# Intent: Give every Factory meeting a project workspace

## Problem

A Factory call lives on the project standup page. A teammate who joins late has to find that page and work out which call is running. After the call, the live conversation goes away. Reviewed standup notes are kept in memory for up to 24 hours and can disappear on a restart. Approval and investigation outcomes exist in the project, but the team lacks a meeting link that brings the relevant outcomes together.

The owner wants a meeting experience comparable to Claude Meetings and usable with Claude Code, Codex, and agy. Today RFactory has per-call model choices for some lookups. The meeting itself needs an identity and an approved record that can outlive any one call or provider. See [Claude Meetings](https://claude.com/resources/articles/claude-meetings) and [RFactory #51](https://github.com/olafkfreund/RFactory/issues/51).

## Proposed outcome

- Each project-bound call has a stable meeting link. Factory points people to it from Meet chat. An authorised project member can open or reload it during the call and see the current status, including whether Factory is joining, hearing, or stopped.
- A signed-in project member can ask a read-only question in writing during the call and read the reply in the workspace. The typed exchange stays in the authenticated workspace. Factory handles it only for the intended active meeting. The user gets a clear status if the meeting is no longer active.
- After the call, an authorised project member can reopen the same link and find the approved decisions and action items, with links to relevant approval and work outcomes. The approved recap survives a server restart. The workspace shows whether the recap is awaiting approval or saved, and labels each work outcome with its actual status.
- The same meeting record can later link to a Claude Code, Codex, or agy run. The initial workspace gives those integrations a meeting and project to refer to. Agent dispatch remains tracked in [#51](https://github.com/olafkfreund/RFactory/issues/51).

## Affected users and systems

People on project-bound RFactory calls, project members who review outcomes later, and signed-in approvers. This builds on project binding [#52](https://github.com/olafkfreund/RFactory/issues/52), notes and publication [#58](https://github.com/olafkfreund/RFactory/issues/58), and the existing action, share, and investigation approval flows. Acceptance starts in the test project with a disposable microVM.

## Constraints

- Treat the meeting link as a locator. Check the user's project access and approval role on the server before returning evidence, accepting a question, or allowing a write. The current global member and project allowlists cannot establish a person's access to a particular project. The spec must define how the workspace checks that access. Use the authenticated RFactory identity for typed requests and approvals.
- The workspace retains approved outcomes. Keep raw audio, verbatim captions, and unapproved draft notes out of the durable record. Define a retention and deletion policy in the spec before implementation.
- Keep current call admission and spoken requests working. A typed question or shared link confers no additional connector, repository, or execution permission. Existing approval requirements apply to every action.
- Limit the first slice to the project meeting page and recap. Per-user connectors, live document editing, calendar automation, and transcript search need their own design decisions.

## Open questions

- Confirm project-authorised members as the audience for the live workspace and approved recap. An attendee who lacks that access can request it through the normal sign-in and membership process. Guest sharing would require an explicit design.
- The spec must settle expiration and deletion for the durable recap, including the behaviour of old meeting links. The intent asks for recovery across a restart and leaves the lifetime for the spec.
