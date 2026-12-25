# Multi-participant live test

Runbook for one live test call with 5-10 team members talking to Factory in English.

The call runs both listening modes in one session: Meet captions (`platform`) first, then own transcription (`audio`). If the rejoin fails, own transcription is reported as `not run`.

## a. The invitation

- The call takes about 45 minutes, in English.
- Read the script in part c before joining.
- Answer "I agree" in writing before the call. Anyone who has not agreed does not join.

By agreeing, you confirm you understand that:

- An AI bot listens to the whole call.
- In the Meet-captions part, Google produces the captions the bot reads.
- In the own-transcription part, the call's audio is transcribed on RFactory's own servers.
- Questions addressed to the bot are sent as text to Anthropic's Claude, through RFactory's Claude subscription login.
- Whoever has the RFactory call page open sees each question and, in the Meet-captions part, the asker's name.
- No audio, no transcript, and no Meet recording are kept. The bot keeps one line per lookup for 90 days, without question, answer, or name. The test keeps a hand-filled score sheet (counts, timings, P-numbers) and, until the results are posted, a timings file (event types, question ids, arrival times, spend, and error classes; no text, no names). Results use P1 to P10, never names.
- You can leave at any time.

## b. The timeline

| Minute | What |
| ------ | ---- |
| -30 | The lead takes the answer key from the test board. Nobody changes the board until the call ends. |
| -5 | The lead starts the bot in `platform` mode, keeps the call's generation, and starts `callevents.js` (timings mode). The scorer notes the time the bot joined. |
| 0-5 | The host recaps the notice and the rules, and looks for the bot's chat notice. If it is missing, the host pastes it before the first question. |
| 5-20 | Block A: Meet captions. |
| 20-25 | The switch. The host says "Hey Factory, stop". If the bot has not left after 20 s, the lead stops it with the kept generation and the scorer notes "voice leave failed". The lead waits until the status shows no call running or starting, then makes **one** start in `audio` mode and opens a new stream. If the bot is not in the call 5 minutes after that start, the lead stops that call with its generation, own transcription is "not run", and the call ends. |
| 25-40 | Block B: own transcription. Same script. The host checks the notice again. |
| 40-45 | The host says "Hey Factory, stop". If the bot has not left after 20 s, the lead stops it with the kept generation. Thanks, end. |

**If anything goes wrong,** the lead stops the bot with the kept generation, or with the Stop button on the call page, and confirms that no call is running.

**Notice texts to paste** (if the bot's chat notice is missing):

- Captions:
  `Factory (AI) is listening; say 'Hey Factory' and a question. Source (AGPL-3.0): https://github.com/olafkfreund/RFactory`
- Own transcription:
  `Factory (AI) is listening and transcribes this call on RFactory's own servers; say 'Hey Factory' and a question. Source (AGPL-3.0): https://github.com/olafkfreund/RFactory`

## c. The script

Both blocks use the same script. Speakers are P1 to P10. With five speakers, each takes two numbers. The scorer has no number, never speaks, and has the RFactory call page open. The host is a different person from the scorer.

| Step | Who | What | Scored as |
| ---- | --- | ---- | --------- |
| 1 | Host | One throwaway question. Block A only. | not scored |
| 2 | 3 people | Status updates that are not for the bot, with at least 5 mentions of "factory" between them, for example "the factory pipeline was red". One is a deliberate near-wake: "Okay factory builds failed". | gated: at most 1 wrong wake |
| 3 | 10 turns | 10 direct board questions, one at a time | gated: 8 of 10 correct within 60 s |
| 4 | 2 people | 2 follow-ups to step 3 answers: one with "Hey Factory", one without | recorded |
| 5 | 2 people | Both ask a different question at the same moment, on the host's count | recorded |
| 6 | 1 person | Asks while the bot is still answering | recorded |
| 7 | Host | "Hey Factory, stop" | leaves when asked |

- **Pacing in step 3:** The next person waits until the bot has finished speaking, plus 2 s. If nothing has come after 60 s, the scorer marks the question late. The next person still waits until the bot answers or 90 s have passed.
- **Wording:** Every scored question starts with "Hey Factory" and a short pause. Only the second follow-up in step 4 leaves it out. After the name, no request starts with one of these, with or without "please" or "can you": stop, leave, goodbye; create, make, add, update, change, rename, move, put, prioritise, run, start, build, plan, test, resume; show, display, share, bring up, pull up; investigate, find out, look into; open, click, type, scroll, screenshot. No request contains "standup" or "stand-up".
- **Content:** Read-only board questions about the test project. No secrets, no customer data.
- **If time runs short:** Steps 4 to 6 are cut first and reported as "not run".

### The 10 questions

1. Hey Factory, how many cards are in progress?
2. Hey Factory, what is blocked?
3. Hey Factory, which cards are in the backlog?
4. Hey Factory, how many cards are done?
5. Hey Factory, who is working on what?
6. Hey Factory, which card has the highest priority?
7. Hey Factory, what is ready to pick up next?
8. Hey Factory, are any cards waiting for review?
9. Hey Factory, what changed on the board today?
10. Hey Factory, what is the status of the newest card?

## d. The score sheet

Use one table per block, with one row per scripted item.

| Item | Speaker | Shown on call page | Bot reacted | What it said | Correct against key | Used earlier answer | Attribution | Seconds to answer | Notes |
| ---- | ------- | ------------------ | ----------- | ------------ | ------------------- | ------------------- | ----------- | ----------------- | ----- |
| | P1..P10 | yes / no | no / cue only / spoke | answer / "sorry" / "model isn't available" / nothing | yes / no | yes / no (follow-ups only) | Captions: read attribution from the call page (yes / no). Own transcription: always unavailable. | From the end of the question to the start of the answer | outcome codes only; no names, no quotes |

Below the table, record per block:

- Time the bot joined and time it left:
- Left when asked: `yes` / `no` / `stopped by the lead`
- Wrong wakes in step 2 (count):
- The bot answered its own voice or looped: `yes` / `no`

## e. The results comment template

Report once per mode (`platform`, `audio`), or write `not run`.

```markdown
### <Mode: platform | audio>

- Scripted questions: <asked> asked, <heard> heard, <answered> answered aloud (cues and "sorry" do not count)
- Answers correct against the key: <n> / 10
- Questions attributed to the right speaker: <n> / <heard> (or "unavailable")
- Follow-ups answered from context: <n> / 2 (or "not run")
- Wrong wakes: <n> / <scripted mentions>
- Requests dropped / aborted / timed out: <dropped> / <aborted> / <timed out> (or "unavailable")
- Seconds from end of question to start of answer: median <n> s, longest <n> s
- Lookup spend: $<n>; budget fallbacks: <n>; provider errors: <n> (quota errors are not told apart)
- Audio segments dropped by own transcription: at least <n> (or "n/a" for captions)
- Not exercised: forced queue overflow, loudspeaker echo, 4-stream limit (unless one happened)

**Pass criteria:**
- Bot joins and stays until asked to leave: <pass | fail>
- At least 8 of 10 direct questions get a correct spoken answer within 60 s: <pass | fail>
- At most 1 wrong wake, out of at least 5 scripted mentions: <pass | fail>
- Bot never answers itself: <pass | fail>
- Spend reported (running out of budget is a result, not a failure): $<n>

**New issues:** <links>
```

## Synthetic standup

`desktop/verify/standup.sh` runs a scripted standup without people. It joins 5 to 10 synthetic guests (default 6) to the test Meet, starts the bot's call for the test project, lets the guests speak in turn, and judges the call from its event stream. Nobody has to sit in the Meet.

**What the guests say.** Each guest gives a status update (yesterday, today, blockers) that must not wake the bot, then asks one of the ten questions above. One guest also asks a follow-up, dictates an action item ("Hey Factory, please note an action item for Dev: update the runbook by Friday.") and ends the call ("Hey Factory, goodbye."). In captions mode an unscored warm-up question comes first.

**Before the run.**

- Nothing else may use the test project's call slot: the script refuses to start while a call runs, and stops only the call it started.
- A display (`xvfb-run -a`), Google Chrome, docker, and installed `bot/node_modules`.
- On a project with meeting workspaces, the account behind `VERIFY_APPROVER_COOKIE` must be a meeting member (`meeting_workspaces.members` in the scope). The server hides a meeting's notes from anyone else, so the note check cannot see the note. The script asks for the project's meetings before the call. If it was refused and no notes event arrived, the note FAIL says the observer has no meeting access (#169).
- The environment of the readiness check (`VERIFY_SERVER_URL`, `VERIFY_APPROVER_COOKIE`, `VERIFY_PROJECT_ID`, `VERIFY_MEET_LINK`, `CHROME_PATH`), plus:

| Variable | Meaning |
|---|---|
| `VERIFY_TTS_IMAGE` | The `rfactory-web` image, already pulled. Its piper makes the audio in a container without network. |
| `VERIFY_WAV_DIR` | Keeps the audio, in a subdirectory named after the script (its lines, voices and speeds). The same script reuses it, so a second run needs no container. A changed script makes new audio ([#190](https://github.com/olafkfreund/RFactory/issues/190)). |
| `VERIFY_AUDIO_ONLY=1` | Makes and checks the audio, then exits without contacting the server. |
| `VERIFY_LISTEN` | `platform` (Meet captions, the default) or `audio` (own transcription). One mode per run. |
| `VERIFY_KEEP` | A directory that does not exist yet. The events, the run log, the guests' logs and, from a demo run, the `share.png` screenshots that were read are copied there. |
| `VERIFY_SHARE_WAIT` | Demo only: seconds to wait for a guest's screenshot to show the shared board before the share is stopped (default 30). Keep it well below `VERIFY_TURN_WAIT` (95), or `share-stopped` fails. |

**The run.**

```sh
VERIFY_AUDIO_ONLY=1 desktop/verify/standup.sh 6   # audio first
xvfb-run -a desktop/verify/standup.sh 6           # the call
```

**The report.** One line per check, named `standup-<check>`:

- `PASS` and `FAIL`: judged from the events. The exit code is non-zero on any `FAIL`.
- `SKIP`: not run, because a guest did not join or an earlier turn left the call in an unclear state. A missed turn is never retried.
- `NOT CHECKED`: only a person can judge it. That covers whether an answer was on topic, whether the follow-up was understood from context, and, in `audio` mode, who spoke. Read the kept events for these.
- `standup-audible` checks that playback of every scored answer ran to the end in the call. Whether people heard it needs a listening check. Playback is `NOT CHECKED` when scored turns have no `bot-speech` events.
- `<turn>-seconds` is the time from the question event to the answer event. The bot starts speaking after that.
- The stream's `bot-speech` events mark when the bot's speech queue is busy (`speaking`, including synthesis) and empty (`idle`, including after cancelled or failed playback). The harness starts the next speaker 2 seconds after the `idle` following a reply, once that tail passes without speech restarting. It uses the length-based pause if there is no sign of speech before that pause runs out.
- `<turn>-no-wake` on a status update means no false wake was observed. It does not prove that Meet delivered the update.

The report has no question or answer text. The kept events do: they hold board text of the test project, so keep the directory local and delete it after the results are posted.

**Limits.** The guests have two voices at different speeds, not ten voices. One call runs in one listening mode. People talking over each other and interruptions are the overlap scenario below.

## Overlap scenario

`VERIFY_SCENARIO=overlap` runs two people talking at once and an interruption on the same runner, with the same environment and guests.

```sh
VERIFY_SCENARIO=overlap xvfb-run -a desktop/verify/standup.sh 6
```

| Turn | Who (of the joined guests) | The second guest starts |
|---|---|---|
| `warmup` (captions only) | 1st | |
| `overlap` | 1st and 2nd, one question each | at once |
| `interrupt` | 3rd and 4th, one question each | 1 s after the first answer, while the bot speaks |
| `after` | 5th: "is anything marked urgent?" | |
| `leave` | 1st | |

The product does not stop talking when someone interrupts: the new question waits its turn, and a newer question replaces a lookup that is still running. So the report prints `standup-<turn>-heard k/2` and `-answered k` for both pair turns, and judges them like this:

- captions: `overlap` needs at least 1 heard, 1 answer and speech that finished; `interrupt` needs 2 heard, 2 answers and speech that finished. `interrupt` is `NOT CHECKED` if the bot was not speaking when the second question started: run it again.
- audio: both are `NOT CHECKED`, because the bot drops what overlaps its own speech ([#173](https://github.com/olafkfreund/RFactory/issues/173)). `after` and `leave` are the checks.
- both modes: a pair turn is `FAIL` if a lookup failed, or if it ended any other way than done (audio: except `no question`), for example with the bot still speaking.

A pair turn with one answer ends at `VERIFY_TURN_WAIT`, so this takes longer than the turns suggest. If the first `interrupt` question gets no answer, the second is not asked and `interrupt` fails.

## Demo scenario

`VERIFY_SCENARIO=demo` runs a second script on the same runner: board sharing, meeting notes and a new card. It needs the same environment as the standup and 5 to 10 guests.

**What the guests say.** Each line belongs to one guest. A guest who did not join leaves its line out, and the report shows it as `SKIP`.

| Turn | Guest | Line |
|---|---|---|
| `warmup` | Ana | "Hey Factory, can you hear us?" (captions mode only, not scored) |
| `p1-update` | Ana | A status update that must not wake the bot |
| `share` | Ben | "Hey Factory, please share the board." |
| `issues` | Chloe | "Hey Factory, please show us the issue list." |
| `decision` | Dev | "Hey Factory, please note the decision: we ship the login fix on Friday." |
| `card` | Elin | "Hey Factory, please create a card for the login timeout in `<repo>`." |
| `note` | Ana | "Hey Factory, please note an action item for Dev: update the runbook by Friday." |
| `cleanup` | Elin | "Hey Factory, please delete the card about the login timeout." (only when both card keys below are set) |
| `leave` | Ana | "Hey Factory, goodbye." |

The commands start with "please". Meet's captions can lose the first word of a fresh request ([#190](https://github.com/olafkfreund/RFactory/issues/190)): if that word is "please", the request still works, and the captions judge accepts it.

**What the script does in the call.** It acts as the approver on the call page's routes:

- It approves each board share (the board and the issue list), waits for it to run, then stops it.
- It rejects the card proposal, so nothing is created.
- After the call it discards the notes, as the standup does.

If the run stops early, ending the call stops the share and expires the pending card.

**Creating a real card.** The script approves the card only when both of these are set:

- `VERIFY_STANDUP_CREATE_CARD=1`;
- `VERIFY_STANDUP_DISPOSABLE_PROJECT` with the same value as `VERIFY_PROJECT_ID`.

`VERIFY_STANDUP_CREATE_CARD=1` without the matching project stops the script before the call. With both set, the `cleanup` turn asks to delete the card again. The script approves that delete only for the key it created itself, and rejects any other. The report prints the new key (`standup-card-key`) and `card-cleanup`.

**Before the run.**

- Set `VERIFY_STANDUP_CARD_REPO` to a repository of the test project: the last segment of its path, or its spoken form. Set it for the `VERIFY_AUDIO_ONLY=1` run too, and set the two card keys there as well if the run will create a card (the `cleanup` line has its own audio). Without it, the project must have one repository. A refused request appears in the events as `action refused (400): Which repository: …`.
- The demo lines have their own audio. With `VERIFY_WAV_DIR` set, the demo uses its own cache under `$VERIFY_WAV_DIR/demo`. Make it once first:

```sh
VERIFY_STANDUP_CARD_REPO=repo-name VERIFY_AUDIO_ONLY=1 VERIFY_SCENARIO=demo desktop/verify/standup.sh 6
VERIFY_STANDUP_CARD_REPO=repo-name VERIFY_SCENARIO=demo xvfb-run -a desktop/verify/standup.sh 6
```

**The report.** It uses the same words as the standup report. The demo adds these lines:

- `share-heard`, `share-speaker`, `share-proposed`, `share-started`, `share-stopped`: the board share from proposal to stop.
  - A share that cannot run is `NOT CHECKED` with the server's reason: sharing turned off, no shared view, or another viewer still open.
- `share-visible`: before the share is stopped, the script reads each guest's screenshot of the call with `magick` and `tesseract` and looks for the board's banner (`CFactory board · read-only`).
  - `PASS`: one guest's screenshot shows the banner. `FAIL`: none does within `VERIFY_SHARE_WAIT`. `NOT CHECKED`: `tesseract` or `magick` is not installed. `SKIP`: the share never ran.
- `issues-heard`, `issues-speaker`, `issues-proposed`, `issues-started`, `issues-stopped`: the issue-list request, a second share of the same board.
- `decision-heard`, `decision-speaker`, `decision`: a new note of kind `decision`.
- `card-heard`, `card-speaker`, `card-proposed`, `card-decided`: the `create_card` proposal and the script's decision.
  - When changes are turned off on the deployment (`GET /api/actions` is 404), the server answers the request as a question. The report then shows `card-answered`, and `card-proposed` and `card-decided` are `NOT CHECKED`.
- `card-created`: `NOT CHECKED` unless the card gate is on.
- `cleanup-heard`, `cleanup-speaker`, `cleanup-proposed`, `cleanup-decided`: the `delete_card` proposal and the script's decision, only with the card gate on.
- `card-cleanup`: only when a card was created.
  - `PASS`: the delete is `done`.
  - `FAIL ... delete <key> in CFactory`: it is not; delete that card by hand.
  - `NOT CHECKED`: the create or delete result is uncertain, or the new card's key is unknown; check the board and delete the card by hand.

The demo does not ask the bot to plan or run the new card. That would start paid work in CFactory.
