---
status: approved
issue: 57
spec: spec/2026-12-23-57-synthetic-standup.md
coders:
  2: codex # Independent: a pure module and its test, passes its own check alone.
  3: codex # Heavy and long; depends on steps 1 and 2 and runs after them in the same Codex session.
tiers:
  1: "light — one env name and one pattern in observer.js, with the existing observer test extended"
  2: "standard — new local logic (turn list, classifier guard, event judge) with its own unit test"
  3: "heavy — process groups, signals, and a stop and a discard against the shared call slot of the deployed product"
  4: "light — documentation only"
reviewers:
  - codex (plan) # Plan reviewer by team policy.
  - agy (diff) # Did not implement; checks the judge's rules and the cleanup paths against this plan.
files:
  - desktop/verify/standup.js
  - desktop/verify/standup.test.js
  - desktop/verify/standup.sh
  - desktop/verify/observer.js
  - desktop/verify/verify.test.js
  - docs/multi-participant-test.md
  - graphify-out/**
  - intent/2026-12-23-57-synthetic-standup.md
  - spec/2026-12-23-57-synthetic-standup.md
  - plan/2026-12-23-57-synthetic-standup.md
dependencies: []
---

# Plan: A scripted standup with 5-10 synthetic participants, run and judged by one script

Issue #57 asks for a call where 5-10 participants talk to the bot. PR #79 shipped a readiness check with one observer and deferred "a multi-observer tool". The owner asked on 2026-12-23: "script up a team meeting with 5-10 people … create virtual users and run it for test." This plan adds that tool: three new files under `desktop/verify/` and a small change to `observer.js`. No product code changes (nothing under `bot/`, `web/`, `core/`, `stt/`, `deploy/`). Live calls are the lead's, after the merge.

## Done when

| Outcome | Proven by | When |
|---|---|---|
| O1 standup.js builds the turn list for every N, and every scripted line gets its expected kind from the real classifier | `cd desktop && node --test verify/standup.test.js` | pre-merge |
| O2 the judge turns an events file and a run log into PASS, FAIL, SKIP and NOT CHECKED lines, for a passing run per mode and for each listed failure | `cd desktop && node --test verify/standup.test.js` | pre-merge |
| O3 standup.sh runs offline against fake helpers: refuses a busy slot, runs the turns, stops, discards its notes set and reaps every guest, also after a failed guest or an interrupt | `cd desktop && node --test verify/verify.test.js` | pre-merge |
| O4 the readiness check behaves as before | `cd desktop && node --test verify/` | pre-merge |
| O5 one live run with 6 guests asked for and at least 5 in the call, in captions mode, prints the report | the lead's run, results on issue #57 | post-merge |

## Decisions (the spec, carried over)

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

### Suggestions asked on 2026-12-23 (agent-mcp runs `1bec9d8a` Codex, `85f640d1` agy)

- **Both:** "Our Factory" does not wake the bot; use "Hey Factory". Taken, after checking it with the classifier.
- **Both:** a per-turn end condition, since a note and a leave produce no `answer`. Taken.
- **Both:** keep an unscored warm-up for #56; make the WAVs at run time in one container without network; discard the run's own notes set; fail on any unexpected kind or proposal. Taken.
- **Codex:** take the cursor before the ask; stop scoring after an unanswered turn; word the update check as "no false wake observed"; keep full events temporary; report the answer time as event time. Taken.
- **Codex:** verify WAVs as 22,050 Hz. Taken as mono 16-bit only: the rate belongs to the voice file, and the observer plays what it gets.
- **agy:** `VERIFY_WAV_DIR` to reuse WAVs; wait at least 35 s for a spoken leave; `touch end` before killing guests. Taken.
- **agy:** require `sources` or `snapshot` on an answer, as readiness does. Not taken: a follow-up may carry neither; the failure logs are checked instead.
- **agy:** fail fast when any guest fails to join. Taken in part: the run goes on with at least 5 guests.

## Steps

1. `desktop/verify/observer.js:43` and `:61`: the display name comes from `VERIFY_OBSERVER_NAME` (default `readiness check`, so readiness is unchanged); the ask pattern becomes `/^ask-([a-z0-9-]+)$/`. Extend the observer test at `desktop/verify/verify.test.js:316` with the default name, a named guest and `ask-p1-update` → verify by `cd desktop && node --test verify/verify.test.js`
   Deps: none
   Traps: the name goes to `join()` only, never to a log line. `desktop/` has no lockfile: if `desktop/node_modules` is missing, `npm install --no-package-lock` there, and never commit it.
   Skills: none

2. `desktop/verify/standup.js` (new) and `desktop/verify/standup.test.js` (new): the module of the Decisions. Exports `participants(n)`, `turns(n, mode, joined)`, `manifest(n, mode)`, `speechPause(event)`, `turnState(turn, windowEvents, {mode, askedAt, now, readerAlive})` and `judge(events, runLog, mode)`. CLI: `manifest <n> <mode>`, `turns <n> <mode> <joined ids>`, `state <turn id> <events file> <cursor> <asked_at> <mode>` (prints `pending`, `done` or `failed <reason>`, and the pause in seconds when done), `judge <events file> <run log> <mode>`; exit 2 on bad usage → verify by `cd desktop && node --test verify/standup.test.js`
   Tests to write:
   - N from 5 to 10 and the default 6, all joined: N unique names, unique turn ids matching `/^[a-z0-9-]+$/`, one update and one ask per participant, the follow-up right after the first ask, one note, the leave last, the warm-up only in `platform`. With p1 missing: p1 has no turns, and warm-up, follow-up, note and leave belong to p2. N of 4, 11, 6.5 and `x` throw. `manifest` has a line for every turn any joined set can produce.
   - Every line of `manifest(10, mode)` through `createHearing({ notes: true, stageStop: true, testWatch: true, captionsMode })` from `core/src/call/hearing.js`, in both modes: an update gives no callback; warm-up, ask and follow-up give `question`, `standup` or `next`; the note gives `note`; the leave gives `leave`. Repeat with the comma after "Hey Factory" removed.
   - `turnState` and `judge` on small made-up timelines, the same records through both: a pass in `platform` and in `audio` (speaker `NOT CHECKED`), then one fact changed at a time: the question already in the file before `asked`; a wrong speaker; a question during an update (ambiguous, later turns `SKIP`); a missing question (the run goes on); a question with the wrong phrase (ambiguous, later turns `SKIP`); two questions in one window; a `brain failed` log before the answer; no answer (later turns `SKIP`); a late answer of a failed turn does not pass the next turn; a note that was in the set before the turn; a wrong note owner (reported, not failing); a `question` of kind `action`; an `action-pending` event; the stream ending early; a leave followed by `state: removed`; a leave with `stopped` but no `stopping: asked` log; a leave that needed the fallback; no `limits` event; no notes (discard `SKIP`); the warm-up not heard (no `FAIL`).
   - `speechPause`: 3 s for an empty text, longer with the text, never above 60 s.
   Deps: none
   Traps: require the classifier by relative path (`../../core/src/call/hearing.js`), never through `NODE_PATH`. `judge` prints no question or answer text. Events come from `callevents.js --full`, which drops `roster` and `replay-complete` and adds `received_at` (`desktop/verify/callevents.js:18-21`). Do not invent a `question` event of kind `watch` in a fixture: the product never emits one (`web/call.js:763`).
   Skills: none

3. `desktop/verify/standup.sh` (new), on `lib.sh`, in the order of the Decisions; plus offline tests in `desktop/verify/verify.test.js` with fake `curl`, `node` helpers and `docker`, after the readiness harness at `:132-234` → verify by `cd desktop && node --test verify/verify.test.js && shellcheck verify/standup.sh`
   Red test: "standup refuses a busy call slot and stops only its own generation". The status says `running: true` before the start: the script must die without a `POST` and without a `DELETE`. It fails before this step (no script), and it must also fail against a copy of the script with the idle check removed; record that second red run.
   Tests to write, besides the red test: a passing run with N=5 (the PASS lines, the discard request, every guest and the reader reaped, exit 0); guest 6 of 6 never prints `in-call` (the run goes on with 5, its turns `SKIP`); guest 1 of 6 fails (p2 speaks warm-up, follow-up, note and leave); two guests of 6 fail (the call is stopped with `DELETE` carrying the generation, every started guest reaped, exit 1); an interrupt during a turn after a `notes` event (the `DELETE` and then the discard are sent, no guest or reader process is left, the work directory is gone); an interrupt between the `POST` and the generation (the script prints "check the call page" and sends no `DELETE` without a generation, as `readiness.sh:232`); a run without notes sends no discard; `VERIFY_SERVER_URL` is checked before any side effect; N out of range, and a missing `VERIFY_TTS_IMAGE` without `VERIFY_WAV_DIR`, die before `POST /api/call`.
   Deps: 1, 2
   Traps: the cookie goes through `approver` only (`lib.sh:72`), never into argv or a log. The Meet link reaches the observer through the environment and is never printed. `verify.test.js:442` forbids some words in every `*.sh` here. The reader and every `DELETE` carry the acquired generation. Discard only a set id read from a `notes` event of this generation. Start each guest with `setsid` so its Chrome children die with the group. Run the container as the caller's uid so the WAVs are removable. `--pull never`: a missing image must fail before the call starts. No `kubectl`.
   Skills: none

4. `docs/multi-participant-test.md`: a new section "Synthetic standup" with the command, the environment names, how to read the report, what `NOT CHECKED` means and what stays open on #57; one line in the script's header points to it → verify by `grep -n "Synthetic standup" docs/multi-participant-test.md`
   Deps: 3
   Traps: no link, cookie, project id or image digest in the text.
   Skills: none

## Post-merge

1. Lead: make the deployed `rfactory-web` image available to docker on p620 (docker root `/mnt/build/docker`), and note its tag for `VERIFY_TTS_IMAGE`.
2. Lead: announce on the agent bus, make sure no other call runs for the test project, then one run in captions mode: load `~/.config/rfactory-verify/owner.env` without printing it, set `CHROME_PATH` to Google Chrome, `VERIFY_TTS_IMAGE`, `VERIFY_WAV_DIR` and `VERIFY_KEEP`, and run `xvfb-run -a desktop/verify/standup.sh 6`. No retry on a failure without a found cause.
3. Lead: if the first run is clean, one run with `VERIFY_LISTEN=audio`, reusing `VERIFY_WAV_DIR`.
4. Lead: read the kept events for the `NOT CHECKED` items; post the report on issue #57 with the joined count and the manual findings (no answer text, no names beyond the synthetic ones); delete the kept directory; open one issue per gap found. Two gaps are known now: the `POST /api/call` answer carries no generation, and the event stream has no end-of-speech event. Issue #57 stays open (`Refs #57`).

## Tests

- `cd desktop && node --test verify/` → all pass, the new tests included.
- `shellcheck desktop/verify/standup.sh` → no findings.
- Step 3 red: the red test fails without the script, and against a scratch copy with the idle check removed.
- No live call before the merge.

## Rollback

Revert the commit. The change adds verify tooling only; `observer.js` keeps its default name and still accepts the old ask names.

## Open questions

1. **Discard the run's notes set automatically?** Recommended: yes. It is the run's own synthetic set, and an open set stays for 24 hours.
2. **Fewer than N guests joined: go on?** Recommended: yes with at least 5, the issue's minimum; below that, stop.
3. **Audio mode in the same slice?** Recommended: yes, as a second run of the same script (`VERIFY_LISTEN=audio`), not as a second call inside one run.

## Deviations

1. Step 2 (manager, on Codex's questions before coding): three points the Decisions left open are settled as follows.
   - **Note baseline.** `turnState` also takes `notesBefore`, the note ids in the newest `notes` event before the turn's cursor. The CLI `state` and `judge` read the whole events file and derive it; the run log is unchanged.
   - **Startup checks.** `start`, `generation`, `stream`, `join`, `hearing` and `greeting` are printed live by `standup.sh` with `lib.sh` `pass` and `fail`, as `readiness.sh` does. The judge prints everything from `guests` on.
   - **Which rule wins.** A `question` event of kind `question`, `standup` or `next` where none or another was expected (during an update, a wrong phrase, a second one) is *ambiguous*: wait for one answer and the speech pause, `SKIP` the remaining scored turns, go to the leave turn. A `question` of any other kind that its turn does not expect, or an `action-pending`, `share-*` or `investigation*` event, is *unexpected* and wins: no further turn is spoken, the leave is `SKIP`, and the script stops the call with `DELETE`; that `DELETE` is not a failed leave.
2. Step 3 (manager, after reading the script): `VERIFY_AUDIO_ONLY=1` makes and checks the WAVs and exits without contacting the server, so the one part no offline test covers (real piper synthesis) can be tried before a call. A synthesis failure prints the container's last error line. After a completed spoken leave the script polls for idle up to `VERIFY_STOP_WAIT` before it falls back to `DELETE`; the first version checked once and scored a good leave as failed. `VERIFY_GUEST_STAGGER` (default 4 s) exists so the offline tests need not wait. `VERIFY_KEEP` must name a directory that does not exist yet.
3. Step 2 (diff review): the judge prints `FAIL standup-scored: no scored turn ran` when no ask, follow-up or note was run, so a warm-up that left the call unclear cannot end in exit 0.
4. Tests: `cd desktop && node --test verify/` (Done when O4, Tests) fails on this Node, which takes the directory as a module. The command used is `cd desktop && node --test verify/*.test.js`.
5. Step 2 (Codex): `turns` prints turn id, guest id and WAV id; the manifest holds a WAV per guest for the shared turns (warm-up, follow-up, note, leave), 36 WAVs for N=6.

## Evidence

- 1: `cd desktop && node --test --test-name-pattern=observer verify/verify.test.js` → pass 3, fail 0
- 2: `cd desktop && node --test verify/standup.test.js` → tests 35, pass 35, fail 0
- 3: `cd desktop && node --test verify/verify.test.js` → tests 77, pass 77, fail 0
- 3: `shellcheck desktop/verify/standup.sh` → no findings
- 3 red: `cd desktop && node --test --test-name-pattern='busy call slot' verify/verify.test.js` → before the script existed: pass 0, fail 1 (ENOENT, Codex's run); against a scratch copy with `require_idle` removed (manager's run): pass 0, fail 1, the copy sent `POST /api/call` and two `DELETE /api/call {"generation":7}`
- 4: `grep -n "Synthetic standup" docs/multi-participant-test.md` → 119:## Synthetic standup
- O1: `cd desktop && node --test verify/standup.test.js` → tests 35, pass 35, fail 0
- O2: `cd desktop && node --test verify/standup.test.js` → tests 35, pass 35, fail 0
- O3: `cd desktop && node --test verify/verify.test.js` → tests 77, pass 77, fail 0
- O4: `cd desktop && node --test verify/*.test.js` → tests 120, pass 120, fail 0

## Review triage

- codex-plan r1: 8 findings
- codex-plan r1 F1 [blocker] Step 3 is heavy, and the status read after the POST can pick up a foreign call's generation => fixed (spec/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F2 [blocker] A missed or mistranscribed question can let its unlabelled answer pass the next turn; the warm-up had no end condition and reused a scored question => fixed (plan/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F3 [blocker] In audio mode the next guest can speak while the bot still plays its answer, which the bot drops => fixed (spec/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F4 A leave followed by a removal or a lost stream could pass => fixed (plan/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F5 Step 2's functions lacked the inputs the judge needs: asked time, now, reader status, guest and stop records => fixed (plan/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F6 Partial joins contradicted the leave by p1; an interrupt skipped the discard; a call without notes has no set => fixed (plan/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F7 The unexpected check named a kind the stream never shows (watch) and missed others => fixed (plan/2026-12-23-57-synthetic-standup.md)
- codex-plan r1 F8 O5 proves less than issue #57 asks => fixed (spec/2026-12-23-57-synthetic-standup.md)
- agy-diff r1: 4 findings
- agy-diff r1 F1 A warm-up that ends ambiguous or unanswered skips every scored turn and the run still exits 0 => fixed (desktop/verify/standup.js)
- agy-diff r1 F2 A failing judge was followed by a spurious `FAIL standup-aborted: exit 1` line => fixed (desktop/verify/standup.sh)
- agy-diff r1 F3 A turn that had completed was failed with `event reader exited` when the reader left afterwards => fixed (desktop/verify/standup.js)
- agy-diff r1 F4 An exited guest stays a zombie and stalls the cleanup for 10 s on a partial join => rejected: not reproduced, both partial-join tests finish in about 4 s and bash had reaped the guest
