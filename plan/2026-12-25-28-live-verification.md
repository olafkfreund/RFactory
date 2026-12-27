---
status: approved
issue: 28
---

# Plan: verify #28 live, no code change

## Why

The lead brief of #28 needs no repository code. What is left is enabling two switches and proving the built outcomes live.

## Proposed outcome

Stage stop (stage-stop O6, #154 O5), review attempts and card descriptions (O4) are recorded on #28 as passed or open.

## Design

The live checks are run by the lead, one at a time, in the synthetic project `5d78d4b9-35f9-4445-92c1-78f3ff60a494`, with two scripts
kept in the session scratchpad (`w14/28/flags.sh`, `w14/28/stop-call.sh`). Voice checks need the `owner.env` of rfactory-verify,
`CHROME_PATH` and `VERIFY_TTS_IMAGE`. A disposable card is made in repository 2.

## Steps

1. C1 enable: `flags.sh on --dry-run` (current config only), then `flags.sh on`. Deployment approval and bus announcement first.
2. C2 stop and restart (stage-stop O6): `stop-call.sh stop` (start the build, stop it, "Nothing is queued or running" on asking again,
   "Factory, stop" leaves). Run it a second time on the same card: the board must show a new `run_id`; it ends stopped again.
   O6 names the tests stage; the build stage is used instead because a test stage needs a completed build. Record that on #28.
3. C2b accepted stop (#154 O5): `stop-call.sh plan` on a second card. Passes only with "not confirmed yet", then "was stopped" once,
   and the action row going `stop accepted` to `stopped` (the lead also watches the page). PFactory cannot interrupt a plan, so the
   board may not show it stopped within two minutes; then O5 stays open and is recorded as such.
4. C3 review attempts: `GET /api/review/FCT-<m>?project=...&attempts=1`; compare per stage with `cfactory_get_workitem`.
5. C4 descriptions (card-descriptions O4): `stop-call.sh describe`. At each LEAD pause check the card and its linked issue
   (`cfactory_get_card`, `cfactory_sync_card_github` if there is no issue yet). The stale approval must be refused.
6. C5 disable (optional): `flags.sh off`.
7. Delete the disposable cards, close their issues and any branch or PR they made.

#28 can close when steps 2 to 5 are recorded and the unbuilt outcomes are filed as follow-ups or declared out of scope: comments by
voice, plan/code/PR control by voice, "what changed" code review, upstream stop of a plan, stop proposals for MCP agents.

## Tests

The live checks above. Before them: `bash -n` and shellcheck on both scripts, and the spoken lines classified by
`core/src/call/hearing.js` (action, stop and leave as intended). The scripts have not been run live.

## Rollback

`flags.sh off` (restarts `deploy/rfactory`). Card and issue writes are undone by deleting the disposable cards and issues.

## Evidence

Run on production on 2026-12-25; details are on #28.

- 2: `stop-call.sh stop` → passed twice on FCT-171 (runs e24ff3bf and 143244a7)
- 3: `stop-call.sh plan` → planning started and stopped by voice on FCT-173; the stop was confirmed at once, so #154 O5 was not exercised and stays open there
- 4: `GET /api/review/FCT-174?attempts=1` → one plan attempt, the same as `cfactory_get_workitem`
- 5: `stop-call.sh describe` → passed: create, update, and an outdated approval refused
- 7: `cfactory_delete_card` → the disposable cards are deleted

## Review triage

claude-plan:

- C3 omitted `attempts=1`: confirmed (`web/server.js` reads attempts only with it). Fixed in step 4.
- C2 could not prove #154: confirmed (an immediate "was stopped" passed). Fixed: C2 claims O6 only; `plan` mode is step 3.
- No check for card-descriptions O4: confirmed. Added as step 5 (`describe` mode).
- O6 second request, leave and restart missing: confirmed. Added to step 2.
- `flags.sh on --dry-run` does not test the new values: confirmed. Accepted as documented (current config only; run `off` if `on`
  fails); the web app validates the flags at startup and step 1 reads its log.
