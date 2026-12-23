---
status: approved
issue: 57
intent: intent/2026-12-23-57-synthetic-standup.md
---

# Spec: A scripted standup with 5-10 synthetic participants, run and judged by one script

## Design

Three new files under `desktop/verify/` and a small change to `observer.js`. No product code changes.

### The standup (`standup.js`, pure)

- Participants `p1` to `pN` (default 6, 5 to 10) with fixed fictional first names (Ana, Ben, Chloe, Dev, Elin, Farid, Grace, Hugo, Ines, Jonas). The Meet display name is the first name.
- `turns(n, mode, joined)` gives the ordered turns for the guests that joined:
  - `warmup` (captions mode only): the first joined guest says "Hey Factory, can you hear us?" Never scored (#56: captions miss the first question).
  - For each joined participant: `p<i>-update`, a status with yesterday, today and blockers that never addresses the bot; then `p<i>-ask`, one of the ten questions in `docs/multi-participant-test.md:65-74`.
  - `followup`, right after the first joined guest's ask, by the same guest: "Hey Factory, and which of those is the oldest?"
  - `note`, after the last participant, by the first joined guest: "Hey Factory, action item for Dev: update the runbook by Friday."
  - `leave`, last, by the first joined guest: "Hey Factory, goodbye."
- **Every addressed line starts with "Hey Factory, ".** "Our Factory, …" does not wake the bot: `core/test/hearing.test.js:107` lists it as non-waking, and the real classifier returned nothing for it on 2026-12-23. "You can go, thanks" is classified as a question; "goodbye" is a leave.
- Voices: the image has two piper voices, `en_US-ljspeech-medium` and `en_US-joe-medium`, one speaker each. Participant i gets voice `i mod 2` and a `--length-scale` from 0.85 to 1.15. That is two timbres at different speeds, not ten voices. Nothing measures voice identity: in captions mode the speaker is the Meet display name, and in audio mode it is always "Participant" (`web/call.js:829`).

### Records

The script writes one run log, `run.jsonl`, next to the events file (`callevents.js --full`, one JSON line per event with `received_at`):

- `{rec:"guest", id, joined}`: one per requested guest.
- `{rec:"turn", id, cursor, asked_at, end_cursor, ended_at}`: `cursor` and `end_cursor` are line counts of the events file; times are ISO strings.
- `{rec:"stop", fallback, idle}`: whether `DELETE /api/call` was needed, and whether the status said idle.
- `{rec:"reader", exited_early}`.
- `{rec:"discard", set, ok}` or none when the call made no notes.

A turn's window is the events from its `cursor` to its `end_cursor`. `turnState(turn, windowEvents, {mode, askedAt, now, readerAlive})` returns `pending`, `done` or `failed` with a reason. The script polls it through `node standup.js state`; the judge calls it once per recorded turn with `now` set to `ended_at`. One rule set, used twice.

### Each turn's end condition

The script takes the cursor before it touches `ask-<turn>`: `asked` means playback ended, so the question may already be in the file. Phrase matching is against the event's `text`, which is the request after the wake phrase (`core/src/call/hearing.js:140`), ignoring case and punctuation.

| Turn | Done when | Wait |
|---|---|---|
| update | the observer printed `asked`, then a quiet window passed with no `question` event | `VERIFY_SETTLE` (5 s) |
| warm-up, ask, follow-up | exactly one `question` event, of kind `question`, `standup` or `next`, with the turn's phrase; then the first `answer` after it; then the speech pause | heard: `VERIFY_ANSWER_WAIT` (60 s) after `asked`; answered: `VERIFY_TURN_WAIT` (95 s) |
| note | exactly one `question` of kind `note`; then a `notes` event of this generation with a note whose id was not in the set at the cursor, of kind `action`, containing "runbook"; then the speech pause | as for ask |
| leave | exactly one `question` of kind `leave`; then a `log` event `stopping: asked` (`web/call.js:246`); then `state: stopped` | `VERIFY_LEAVE_WAIT` (45 s: the bot speaks the notes headline for up to 15 s first, `web/call.js:811`) |

**The speech pause.** The `answer` event comes before the bot speaks, and the stream has no end-of-speech event. In audio mode the bot drops what it hears while it plays (`bot/run.js:157`). So after an answer the script waits `3 s + one second per 12 characters of the answer's text`, at most 60 s, and after a note 8 s, before the next guest speaks. This is an estimate. The missing end-of-speech event is reported as a gap.

### What the judge reports

Names are `standup-<check>`; per-turn checks carry the turn id.

- `start`, `generation`, `stream`, `join` (the bot is in the call), `hearing`, `greeting`: as in `readiness.sh`.
- `guest-p<i>`: the guest printed `in-call`. `guests` gives `joined/N`.
- `<turn>-heard`: the turn's one question event arrived with the expected kind and phrase.
- `<turn>-speaker` (captions mode): the event's `speaker` equals the display name. In audio mode: `NOT CHECKED`.
- `<turn>-answered`: an `answer` followed, with no `brain failed` or `source failed` log between. `<turn>-seconds`: from the question event to the answer event. This is event time, not what a listener waits.
- `<turn>-no-wake` for updates: no `question` event in the window. The line says "no false wake observed"; silence cannot prove that Meet delivered the update.
- `warmup`: heard yes or no; never a `FAIL`.
- `note`: the action item is in the notes set. `note-owner`: the note's owner contains "Dev"; reported, not gating (the model fills the owner).
- `leave`: the spoken leave ended the call, with `stopping: asked` seen. A removal, an error, the stream ending without that log, or a fallback `DELETE` is a `FAIL`.
- `unexpected`: a `question` event whose kind is not the one its turn expects, or any event of type `action-pending`, `share-*` or `investigation*`. It fails and ends the turns at once. A recognised `watch` makes no `question` event (`web/call.js:763`), so it is listed under `NOT CHECKED`.
- `spend`: `spent_usd` of the last `limits` event, or "unavailable".
- `notes-discard`: the run's set was discarded, or `SKIP` when the call made no notes.
- `NOT CHECKED`, always printed: answers on topic; the follow-up resolved from context; the answers audible in the call; a misheard `watch`; overlap and interruption (not scripted); in audio mode, who spoke.

### When a turn fails

- No question event by the wait: `FAIL <turn>-heard`, and the script goes on.
- A question event that does not match (wrong phrase, or a second one in the window), or a question during an update: `FAIL <turn>-heard` or `FAIL <turn>-no-wake` with "ambiguous". The bot is now answering something the script cannot name, and an `answer` event carries no question id (`web/call.js:505`). The script waits for one answer and the speech pause; the remaining scored turns are `SKIP`; it goes to the leave turn.
- Heard but not answered in the wait: `FAIL <turn>-answered`, the remaining scored turns are `SKIP`, and the script goes to the leave turn.
- A guest that did not join: `FAIL guest-p<i>`; `turns()` leaves its turns out and they are printed as `SKIP`. With fewer than 5 guests in the call the script stops the call and scores nothing.
- A missed scored turn is never retried.

### The script (`standup.sh`), in order

1. Checks before any side effect: `lib.sh` `need_env` and `need_cmds`, the origin check, N in range, `CHROME_PATH`, `bot/node_modules`, the listening mode (`VERIFY_LISTEN`: `platform`, the default, or `audio`; one mode per run).
2. Audio: `node standup.js manifest N <mode>` writes one line per possible turn (id, voice, length scale, text). One container makes all WAVs before the call starts: `docker run --rm --pull never --network none` on `VERIFY_TTS_IMAGE` (the deployed `rfactory-web` image), as the caller's uid, `/opt/piper/bin/piper` called directly so a failure is loud, the text on stdin. Each WAV is checked: non-empty RIFF, mono, 16-bit. `VERIFY_WAV_DIR`, when set and filled, is used instead; when set and empty, it is filled.
3. **Owning the call.** `GET /api/call/status` must say `running: false`, `starting: false`, `busy: false`, or the script dies without a `POST`. Then `POST /api/call`, then the status again for the generation, validated as in `readiness.sh:241-249`. The `POST` answers only `{ok:true}`, so a call started by someone else between the two requests cannot be told apart. The guard is exclusive use: the lead runs live calls one at a time and announces the run on the agent bus. The reader and every `DELETE` carry the acquired generation, so a later call is never stopped.
4. `callevents.js <project> <generation> --full`. Bot in the call, hearing state, then the guests: one `observer.js` per guest, each with its own directory (profile, WAVs, log), started 4 s apart, each in its own process group (`setsid`). Then the greeting and a settle.
5. The turns, strictly one at a time.
6. Stop: the leave turn; the status must say idle. Then `POST /api/notes/<set id>/discard?project=<id>` for the set id seen in a `notes` event of this generation (`web/server.js:393-425`; it is refused while the call runs).
7. `node standup.js judge` prints the report. The exit code is non-zero on any `FAIL`.
8. The exit trap, also on interrupt: `DELETE /api/call` with the generation if the call may still run; once the status says idle, the same discard when a set id was seen; `touch end` in every guest directory, wait up to 10 s, then kill the surviving process groups and the reader; remove the work directory.

The report holds check names, synthetic first names, counts and seconds. It holds no question or answer text, no link and no cookie. `VERIFY_KEEP=<dir>` copies the events file, the run log and the observer logs there (mode 0700) so a person can judge the `NOT CHECKED` items. The events hold board text of the test project, so the directory stays local and is never committed.

### Host load

A guest is a headed Chrome on one Xvfb display. p620 has 128 cores and about 135 GB of free memory, so 10 guests fit. The default stays 6 because the unknown is Meet, not the host.

### What stays open on #57

This slice gives the first multi-speaker baseline. Still open afterwards: both modes in one call, people talking over each other, an interruption, answers judged on topic, follow-ups judged from context, more than two voice timbres, and cost per call beyond lookup spend. The PR says `Refs #57`.

## Alternatives rejected

- Committed WAV fixtures: about 30 binary files that change with every script edit.
- `kubectl exec` into the pod for piper: it loads the production pod and needs cluster access the earlier plan ruled out.
- Downloading more piper voices: a new download and pin for something nothing measures.
- Both listening modes in one run, overlap and interruption turns: they make a first failure hard to read. Later slices.
- Judging in bash with jq: the rules would exist twice, and only the node copy could be unit-tested.
- Requiring `sources` or `snapshot` on an answer, as readiness does: a follow-up may carry neither. The failure logs are checked instead.
- Failing the whole run when one guest does not join: a live run is costly to repeat; the run goes on with at least 5.
- A product change that puts the generation in the `POST` answer or adds an end-of-speech event: out of scope here; both are reported as gaps.

## Risks

- **A foreign call is stopped.** Only if someone starts a call for the same project between the script's idle check and its status read. Guard: exclusive use and the generation on every `DELETE`. p620 only.
- **Guests left running.** N Chromes survive a crash of the script. Guard: process groups, the exit trap, and a test that interrupts a run.
- **A real write is proposed.** A misheard line could be classified as an action. Guard: the classifier test on the script's text, the `unexpected` check, and no approval by the script; a proposal expires.
- **Meet throttles or challenges 6 anonymous guests from one address.** The run reports `joined/N`; it cannot fix it.
- **Captions merge two speakers' lines.** The settle after every turn is the guard; a merge shows as a failed `speaker` or `heard` check.
- **The speech pause is too short.** In audio mode the next question is then lost; it shows as a failed `heard`, never as a false pass.
- **The discard fails.** A synthetic notes set stays open for 24 hours (`web/notes.js:105`); the script prints its id.

## Verification

- O1: `cd desktop && node --test verify/standup.test.js` — the turn list for every N and joined set, and every line's kind from `createHearing` in both modes.
- O2: the same command — the judge on made-up timelines: a pass per mode, then each failure in "When a turn fails" and in the report list.
- O3: `cd desktop && node --test verify/verify.test.js` — `standup.sh` with fake `curl`, `node` helpers and `docker`: a pass, a busy slot, a guest that fails, an interrupt.
- O4: `cd desktop && node --test verify/` — every existing test still passes.
- O5: the lead's live run after the merge; the report on issue #57.
