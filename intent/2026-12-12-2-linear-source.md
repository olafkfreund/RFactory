---
status: approved
issue: 2
author: olafkfreund
---

# Intent: Read-only standalone Linear standup

## Problem

Teams that track work in Linear need a standalone RFactory standup for their issues. The [standalone mode spec](../spec/2026-11-17-2-standalone-mode.md) names Linear in slice S4. The current web app can produce a standup from GitHub, GitLab or Jira, but an operator cannot select Linear.

## Proposed outcome

- **O1.** An operator can configure one Linear team or project in the scope file with a personal API key supplied by an absolute private file reference. Invalid bindings, inline or environment credentials, and unsupported feature switches are refused.
- **O2.** A signed-in member can run a standalone web standup that counts issues from the selected Linear team or project by workflow state type and shows data age and whether the read was truncated.
- **O3.** Every upstream request is a bounded, read-only GraphQL query for the configured scope. Out-of-scope issues, credentials, and raw upstream errors stay out of standup responses.
- **O4.** Linear is opt-in through the existing source selector. The operator guide includes a validated example, and offline regression checks pass for existing source modes.
- **O5.** The lead verifies the first authenticated read on a test scope with Factory services unreachable and compares the displayed counts to the corresponding Linear issues.

## Affected users and systems

- Teams using Linear Cloud and operators running RFactory without Factory services.
- RFactory scope validation, source adapter, redactor, web server, standup page and operator documentation.
- Linear Cloud GraphQL API.

## Constraints

- Use the Jira standalone source as the model for scope, composition and response safety. Keep the Linear source read-only with no brain, call or Factory dependency.
- Use checked-in GraphQL request and response fixtures for offline verification. The lead owns the first credentialed read.
- Keep combined repo-plus-tracker scopes and other #2 slices outside this change.

## Open questions

1. Which identifiers should operators enter? **Recommendation:** Use the UUID of one team or one project. This gives every returned issue a precise membership check.
2. How should issues outside the active workflow count? **Recommendation:** Count completed issues as done, started as in progress, and triage, backlog and unstarted as left. Count canceled, duplicate and unfamiliar types as unknown. Leave blocked at zero because the issue workflow schema has no blocked type.
3. How much Linear data should the page show? **Recommendation:** Show issue identifiers, plain-text titles, workflow status and age through the existing standup page. Leave links, assignees, labels and descriptions out of this slice.
