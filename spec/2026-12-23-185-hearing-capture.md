---
status: approved
issue: 185
intent: intent/2026-12-23-185-hearing-capture.md
---

# Spec: show what the bot heard in an audio call, for test projects only

## Design

- **D1 Switch.** An optional boolean `hearing_capture` on a `projects.allow` entry in the scope file. `core/src/scope.js:284` adds it to the allowed keys; a present non-boolean throws `invalid-projects` (the existing error for a bad entry). Absent means off. Only projects mode has it, so a call with no project never captures.
- **D2 Where.** `web/call.js` `start()` sets `c.capture = selected === 'audio' && !!binding && scope?.projects?.allow?.find((p) => p.id === binding.projectId)?.hearing_capture === true`. Platform-caption calls never capture: their text is Meet's or Teams' own captions, already visible to everyone in the call.
- **D3 Addressed flag.** The `onAddressed` callback passed to `createHearing` (`web/call.js:1042`) records `c.lastAddressed = item.id` before calling `addressed(c, item)`. `settle()` (`web/call.js:838-848`) clears it, calls `c.hearing.heard(..., settled: true)`, which dispatches synchronously for a settled block (`hearing.js:149`), and then reads `addressed = c.lastAddressed === id`. One turn can hold several requests; any one makes it `true`.
- **D4 Event.** When `c.capture`, `settle()` emits, after `heard()`: `{ type: 'heard', id: 'audio-<seg>', text, addressed }`. `text` is `'[redacted]'` when `containsSpokenCredential(text, redactor)` matches, otherwise `redactor.toModel(text)` cut to 300 characters (cut after redaction, so a cut never exposes part of a secret). Same pipeline as a `question`'s text (`web/call.js:777,790`).
- **D5 Not kept.** `heard` is not in the `current` replay list (`web/call.js:78`), so a late subscriber does not get old turns, and it is not written to the log. It reaches only `/api/call/events` subscribers, which are already gated per project (`web/server.js:501-503,618-621`) and already receive `question` text. The page (`web/public/app.js:1516`) ignores unknown event types; it is not changed. No audio is stored.
- **D6 Reader.** `desktop/verify/callevents.js` `filter()` timings mode keeps `id` and a boolean `addressed` for `heard`, never `text`; `--full` already keeps every field.
- **D7 Docs.** `docs/hearing.md` gets a short "Seeing what the bot heard" section: the switch, test projects only, what the event holds, how to read it (`callevents.js <project> --full`).
- **D8 Fix deferred.** No hearing rule change here. The next live run decides; the recommended follow-up, if the text starts "factory and …", is an audio-only wake rule for a turn that starts with "factory" followed by "and" or a question word, with a false-wake guard.

## Alternatives rejected

- **Log line with the text** (pod log): logs outlive the call and reach whoever reads cluster logs; the event stream is per project and transient.
- **Keep the segment WAV**: stores voice audio, a bigger privacy footprint, and needs a retrieval path. Text plus the existing `stt ms`/`bytes` lines is enough to tell a clipped start.
- **One scope-wide switch**: would capture every project's calls on a deployment with real projects.
- **New environment variable on top of the scope switch**: the scope file is already the owner's per-deployment control and the switch is per project; a second gate adds a deploy step for no extra safety.
- **Ship option (a) now behind the switch**: a wake rule change without evidence; it could false-wake on "factory floor …" talk and may not even be the cause.
- **Option (b), a spoken lead-in in the harness**: hides a problem a real person hits.

## Risks

- A project left with the switch on shows unaddressed speech to its page viewers. Mitigation: off by default, per project, documented as test projects only; rollback is removing the key.
- A redaction miss would put a spoken credential on the stream. Mitigation: the same two checks as `question` text, with a test for a spoken secret.
- `web/call.js` is edited by other wave-9 teams; the change is confined to `settle()`, the `onAddressed` lambda and one `c.capture` field.

## Verification

- O1: `web/test/call.test.js`: an audio call bound to a project with `hearing_capture: true` emits `heard` with `addressed: true` for "Hey Factory, what changed?" and `addressed: false` for "factory and which of those is the oldest?", text intact; a 400-character turn is cut to 300; a turn with a spoken secret gives `[redacted]`; `heard` is not in `current()`.
- O2: same file: switch absent, switch false, no binding, and platform mode with a caption all emit no `heard`.
- O3: `core/test/scope.test.js`: `hearing_capture: 'true'` → `invalid-projects`; `true` and `false` load.
- O4: `desktop/verify/verify.test.js`: timings keep `id` and `addressed`, drop `text`; `--full` keeps `text`.
- O5: post-merge: the lead sets `hearing_capture: true` on the synthetic test project, deploys, runs an audio standup and reads the follow-up's `heard` event with `callevents.js --full`.
