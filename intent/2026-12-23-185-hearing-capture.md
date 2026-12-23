---
status: approved
issue: 185
author: olafkfreund
---

# Intent: show what the bot heard in an audio call, for test projects only

## Problem

- In live audio standups r8, r10 and r11 (2026-12-23), every scripted turn passes except the follow-up "Hey Factory, and which of those is the oldest?".
- r11 shows the bot was idle for 5 s before the follow-up, STT produced one 2.46 s turn (`stt ms=1443 bytes=78720`, `turn … segments=1`), and no `question` event followed.
- Locally, the same WAV, Opus round trips and 13 text variants are all addressed. The only text that reproduces the drop is a clipped start: without its first 250 ms the WAV gives "factory and which of those is the oldest?", which does not wake by design (`core/src/call/hearing.js:101`: no greeting and no separator).
- Audio mode logs only timings and sizes, never text (`web/call.js:843,904`). Nobody can see what the bot actually transcribed, so the cause cannot be settled and a fix would be a guess.

## Proposed outcome

- **O1.** In an audio-mode call of a project whose `projects.allow` entry has `hearing_capture: true`, the call event stream carries one `heard` event per settled STT turn, with the turn id, its text (redacted, at most 300 characters) and whether the hearing addressed it.
- **O2.** With `hearing_capture` absent or false, in platform-caption calls and in calls with no project, no `heard` event is emitted and nothing else changes. No audio is stored anywhere.
- **O3.** A `hearing_capture` value that is not a boolean makes the scope load fail with `invalid-projects`.
- **O4.** `desktop/verify/callevents.js` timings mode keeps a `heard` event's id and `addressed` flag but never its text; `--full` keeps the text.
- **O5.** On the next live audio standup on the synthetic test project, the lead can read the follow-up's transcribed text and its `addressed` flag, which decides the fix (a hearing rule or something else) in a follow-up.

## Affected users and systems

- `core/src/scope.js` (scope validation), `web/call.js` (audio turn settle), `desktop/verify/callevents.js` (the lead's event reader), `docs/hearing.md`.
- People on the call page of a project with the switch on: they would see unaddressed speech text in the event stream. Only the synthetic test project gets the switch.

## Constraints

- Privacy: transcripts only for projects whose switch is on, never by default; no new environment variable needed, because the scope file is the owner's per-project control.
- The text passes the same redaction as `question` text (`redactor.toModel`, and `[redacted]` when `containsSpokenCredential` matches, `web/call.js:777`).
- No audio or WAV is kept. The event is not replayed to late subscribers and not logged to the pod log.
- Narrow edit in `web/call.js` (other wave-9 teams touch it): `settle()` and the `createHearing` call only.
- No live calls, deploys or scope-file changes in the coding steps; those are the lead's post-merge steps.

## Open questions

- **Fix in this issue?** Recommended answer: no. Ship the capture only; the fix is decided by what the next live run shows. If the text starts "factory and …", the likely fix is option (a), an audio-only rule that accepts a turn starting with "factory" followed by a question word or "and", with a false-wake guard, in a follow-up. Option (b), a spoken lead-in in the harness, would hide a problem a real person also hits, so it is not recommended.
- **Per project or per scope file?** Recommended answer: per project (`projects.allow[].hearing_capture`), so a deployment with real projects can capture for the synthetic one only.
