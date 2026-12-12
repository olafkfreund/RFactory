---
status: approved
issue: 68
author: olafkfreund
---

# Intent: Reduce the wait for the desktop bot to enter Meet

## Problem

On November 27 the bot reached in-call on attempt two in both captions and audio calls. Later that day an ordinary observer also saw refusals after repeated anonymous joins from one network, while another bot call succeeded first try. The meeting owner experiences the entire wait, including VM startup and admission. The issue has no live breakdown from the timing capture shipped November 30 in PR #93.

## Proposed outcome

- **O1.** The lead can account for the wait from call acceptance through admission on the current release, including failed calls and time before the first submission.
- **O2.** The lead can decide whether having the pinned launcher images available before a call reduces time to in-call under comparable conditions, with a measured saving or an explicit reason to leave the deployment alone.

## Affected users and systems

Meeting hosts, the desktop test operator, the project-scoped web service, the desktop runner and its KubeVirt launcher node.

## Constraints

Use the existing diagnostic opt-in and isolated Meet scope. Keep host admission, participant notice, the Chrome sandbox, resource limits and network controls in force. Use disposable infrastructure for cold-cache tests.

## Open questions

Which cost should this slice target first? Recommend the boot path, starting with live evidence and a comparison using existing image caching if pulls delay startup.
