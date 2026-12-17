---
status: approved
issue: 51
author: olafkfreund
---

# Intent: Count quoted sentences in spoken answers

## Problem

In the #51 live check, a title ending in `fail."` ran into the next sentence when Factory counted sentences. Listeners heard about four sentences despite the three-sentence limit.

The other finding, a missed first Meet question, was addressed by [#56's caption readiness change](../plan/2026-11-27-56-first-question-captions.md), merged in PR #70. The bot waits for captions before inviting questions. The first question after the greeting was answered in the [recorded live check](https://github.com/olafkfreund/RFactory/issues/56#issuecomment-7227871685).

## Proposed outcome

- **O1.** A quoted or bracketed sentence counts toward the three-sentence spoken lookup limit, with its closing punctuation intact. The single-provider answer on the page stays complete.

## Affected users and systems

Call participants hearing lookup answers and users comparing two providers' answers.

## Constraints

Keep the existing sentence limits and lookup settings. Caption handling is outside this slice.

## Open questions

None.
