---
status: approved
issue: 190
intent: intent/2026-12-23-190-captions-capture.md
---

# Spec: show the raw caption text the hearing receives, for test projects only

## Design

- **D1 Scan callback (hearing).** `createHearing` takes an optional `onScan`. The `dispatch` closure (`core/src/call/hearing.js:94-148`) calls it once at its end, only when `correctionsOnly` is false, with `{ id, text: block.text, dispatched, remainders }`:
  - `remainders` is the `addressed` string of every accepted wake match in the scan, in order (empty strings included, so a bare wake shows).
  - `dispatched` is true when `onAddressed` was called in this scan.
  - A caption block reaches a full `dispatch` only when its text holds the wake and the quiet window has passed since its last change. `heard()` returns early for unchanged text and for the bot's own names, so there is one scan per settled text and none per partial.
  - Audio turns reach it too (`settled: true`). `web/call.js` passes `onScan` only in platform mode, so audio capture keeps the #185 path.
- **D2 Gate (web).** `capture` (`web/call.js:1029`) drops `selected === 'audio' &&`: `!!binding && scope?.projects?.allow?.find((p) => p.id === binding.projectId)?.hearing_capture === true`. In audio mode, platform `heard` lines are already ignored (`web/call.js:956` needs `c.listen === 'platform'`), so audio behaviour is unchanged.
- **D3 Redaction (web).** One helper in `createCallManager`: `captured(text) = containsSpokenCredential(text, redactor) ? '[redacted]' : redactor.toModel(text).slice(0, 300)`. `settle()` uses it in place of its inline expression, with the same result. If the block text is refused, every remainder is `'[redacted]'`: a remainder is a substring and could hold part of a credential that the whole-text check caught.
- **D4 Event (web).** In platform mode, when `c.capture && !c.stopping && !c.closed` (a hearing quiet timer can fire after `stopCall`), `onScan` emits `{ type: 'heard', id: \`caption-${captured(String(id)).slice(0, 64)}\`, text: captured(text), addressed: dispatched, remainders }`. The id is prefixed so it never collides with `audio-N`. It is redacted and capped because the bot's id is untrusted and callevents timings keep it. Not replayed: `heard` stays out of the `current` list (`web/call.js:78`). Not logged.
- **D5 Reader.** `callevents.js` timings already copy only `id` and `addressed`, so `remainders` is dropped. A test pins it. No code change.
- **D6 Docs.** `docs/hearing.md` "Seeing what the bot heard": captions mode, the scan rule, `remainders`.
- **D7 No hearing fix.** The offline sequences (below) show no first-word drop in the hearing. The adjacent partial-dispatch defect is out of scope and goes to a separate issue (intent, open question 2).

Offline evidence (scratch probe on `createHearing`, captionsMode, notes on, quiet 1500 ms): "Hey Factory," → "Hey Factory, share the board." gives share "share the board."; "Hey factory share" → "Hey Factory. Share the board." gives share "Share the board."; also checked "Hey, Factory, …", "Hey Factory… / - / no comma", a quote, "Okay. Hey Factory, …", "Thanks. Hey Factory, …", and the note sentence: none drops a word. "Hey Factory, share" quiet for 2 s, then the full sentence, gives question "share" and then nothing: that is the partial-dispatch defect.

## Alternatives rejected

- **Emit per caption update** (at `web/call.js:958`): floods the stream with partials. The lead asked for at most one event per settle.
- **Emit from `onAddressed`**: misses scans that dispatch nothing (deduped, not accepted, empty). Those are exactly the failures we want to see.
- **A separate scope switch**: one switch is simpler, and the gate is already reviewed. The doc states that it now covers both modes.
- **Capture every caption block, woken or not**: needs a timer per block, and keeps more speech from people who did not address the bot. Not needed for #190.
- **Log the text**: logs are kept longer, and #185 ruled it out.

## Risks

- Privacy: more speech text on the event stream for switched-on projects. Mitigated by the same gate, redaction and cap. The doc says test projects only.
- A block revised many times after settling emits once per settled revision. That is bounded by Meet's edit count and only on test projects.
- A merge conflict with #165/#166 near `web/call.js` event code. The edits stay to the `capture` line, the `createHearing` call and `settle()`'s emit.

## Verification

- O1: `web/test/call.test.js` new test `hearing capture reports a settled caption block once with its remainders` (platform, partial updates then quiet: one event; a credential: `[redacted]`; a long block cut to 300).
- O2: the existing `hearing capture is off …` test, with its platform case flipped: platform now emits when the switch is on, and does not when it is off or there is no project. The audio tests stay unchanged.
- O3: `core/test/hearing.test.js` new test `onScan reports one settled scan per woken caption block`.
- O4: `desktop/verify/verify.test.js` `callevents keeps heard …` extended with `remainders`.
- O5: lead, post-merge, live captions run with `callevents.js <project> --full`.
