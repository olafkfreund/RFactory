---
status: approved
issue: 51
author: olafkfreund
parent: intent/2026-11-26-51-in-call-agents.md
---

# Intent: Gemini as a third answer provider in a call

## Problem

Issue #51 asks for Claude, Codex or Gemini in the meeting, with the provider chosen per call. Today a project can approve Claude and OpenAI answer models (PR #92). Google's Gemini is not available:

- `core/src/scope.js:289-292` refuses any provider other than `anthropic` and `openai`.
- There is no Gemini adapter under `core/src/brains/`.
- "Ask Gemini" is not heard as a provider request (`core/src/call/hearing.js:40`).

A team that pays for Google, or wants a second view from Gemini, cannot use it in a call. The parent intent's decision 6 put Gemini "after Claude and OpenAI", and the provider-choice spec says "Gemini follows in a later slice". This is that slice. It completes outcome 2 of the parent intent.

Outcome 3 of the parent intent (changes from a call) is not part of this. It needs the chosen provider's coding agent in AIFactory and CFactory, which is work outside this repository.

## Proposed outcome

- **O1.** An admin can approve a Gemini model for a project. The configuration refuses to load when the destination or model differs from the approved one, when the environment overrides the destination or key, when the key file is not mode 0600, or when one key file is named for two providers. Configurations without a Gemini entry load and behave as before.
- **O2.** In a call on a project that approves Gemini, a caller can pick Gemini at the start, say "ask Gemini" for one question, or get a second opinion. The answer comes from the same project-bound read-only lookups, is attributed to Gemini in speech and on the page, and its record line holds the provider and model. On a project that does not approve Gemini, no request goes to Google.
- **O3.** A Gemini turn sends only RFactory's own function declarations to the pinned endpoint, with the key in a header. It stays within the existing tool limit, deadline, Stop and call budget. A blocked, malformed, redirected or wrong-model response ends that turn, with no switch to another provider.
- **O4.** In one observed test call on an approved project, a lookup question answered through Gemini shows the attribution, the sources and the recorded spend.

## Affected users and systems

- Meeting participants (who ask), and admins (who approve the provider and install its key).
- `core/src/scope.js`, `core/src/brains/destination.js`, a new `core/src/brains/gemini.js`, `core/src/call/hearing.js`, `web/server.js`, `web/call.js`, `web/public/app.js`, `README.md`.
- The cluster, after the merge: a Gemini API key in the credential broker, egress to `generativelanguage.googleapis.com`, and the project's approved providers in the `rfactory-config` Secret.

## Constraints

- The parent intent's constraints hold. The model is never the boundary: the lookup gateway enforces project scope on every tool call. The answering loop gets no shell, no write, no hosted tool (Google Search, code execution, URL context) and no egress beyond the provider API.
- Call data goes to Google only for projects an admin approved for it. There is no automatic switch to another provider.
- The key comes from the credential broker as a file, never from the server's environment, and never reaches the desktop, the page, the logs or the record.
- Nothing changes for existing deployments until an admin adds a Gemini entry to a project.
- Deploy, the key, egress and the live call are the lead's steps, with the owner's OK.

## Open questions

1. **Which Google terms apply to the key?** Recommended: a paid-tier Gemini API key (Google does not use paid-tier prompts to improve its products), installed by the owner. The code cannot check this, so it is a post-merge step for the owner.
2. **Does "ask Google" mean Gemini?** Recommended: no. Only "ask Gemini" and its common mis-transcriptions route to Gemini, because "ask Google" can mean a web search, which this slice does not offer.
