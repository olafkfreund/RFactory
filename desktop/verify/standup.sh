#!/usr/bin/env bash
# Synthetic standup. Use a display and exclusive access to the test call slot.
# Env: VERIFY_SERVER_URL VERIFY_APPROVER_COOKIE VERIFY_PROJECT_ID VERIFY_MEET_LINK CHROME_PATH.
# Set VERIFY_TTS_IMAGE to synthesize audio, VERIFY_WAV_DIR to cache it, and VERIFY_KEEP to save logs.
# How to run it and read the report: docs/multi-participant-test.md, "Synthetic standup".
# Set VERIFY_AUDIO_ONLY=1 to prepare and check the WAVs without contacting the call server.
# VERIFY_SCENARIO=demo runs the share, notes and card scenario; VERIFY_STANDUP_CREATE_CARD=1 approves its card only when
# VERIFY_STANDUP_DISPOSABLE_PROJECT equals VERIFY_PROJECT_ID (docs/multi-participant-test.md, "Demo scenario").
# VERIFY_STANDUP_CARD_REPO names the repository in the demo card line; needed when the project has several.
# VERIFY_SCENARIO=overlap has two guests speak at once, then one interrupt the bot (docs, "Overlap scenario").
set -euo pipefail
umask 077
# shellcheck source=desktop/verify/lib.sh disable=SC1091
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
trap verify_exit EXIT
trap 'exit 130' INT TERM

need_cmds node
audio_only=${VERIFY_AUDIO_ONLY:-0}
if [[ $audio_only != 1 ]]; then
  need_cmds curl jq setsid
  need_env VERIFY_SERVER_URL VERIFY_APPROVER_COOKIE VERIFY_PROJECT_ID VERIFY_MEET_LINK CHROME_PATH
  VERIFY_SERVER_URL=$(verify_origin -- "$VERIFY_SERVER_URL") || die 'invalid VERIFY_SERVER_URL'
  valid_cookie "$VERIFY_APPROVER_COOKIE" || die 'invalid session cookie'
  [[ -x $CHROME_PATH ]] || die 'CHROME_PATH is not executable'
  [[ -d "$ROOT/bot/node_modules/@vibeconferencing/calls" ]] || die 'install bot/node_modules first'
fi
n=${1:-6} mode=${VERIFY_LISTEN:-platform}
[[ $# -le 1 && $n =~ ^([5-9]|10)$ ]] || die 'usage: standup.sh [N], N is 5 to 10'
[[ $mode == platform || $mode == audio ]] || die 'invalid VERIFY_LISTEN'
scenario=${VERIFY_SCENARIO:-standup}
[[ $scenario == standup || $scenario == demo || $scenario == overlap ]] || die 'invalid VERIFY_SCENARIO'
export VERIFY_SCENARIO=$scenario
# it goes into a tab-separated manifest line
[[ ${VERIFY_STANDUP_CARD_REPO:-} =~ ^[A-Za-z0-9._\ -]{0,100}$ ]] || die 'invalid VERIFY_STANDUP_CARD_REPO'
if [[ ${VERIFY_STANDUP_CREATE_CARD:-} == 1 ]] && [[ $scenario != demo || -z ${VERIFY_PROJECT_ID:-} ||
    ${VERIFY_STANDUP_DISPOSABLE_PROJECT:-} != "$VERIFY_PROJECT_ID" ]]; then
  die 'VERIFY_STANDUP_CREATE_CARD needs VERIFY_SCENARIO=demo and VERIFY_STANDUP_DISPOSABLE_PROJECT=VERIFY_PROJECT_ID'
fi
for wait_var in VERIFY_JOIN_WAIT VERIFY_ANSWER_WAIT VERIFY_TURN_WAIT VERIFY_LEAVE_WAIT VERIFY_SETTLE VERIFY_STOP_WAIT VERIFY_GUEST_STAGGER VERIFY_SHARE_WAIT; do
  [[ ! -v $wait_var || ${!wait_var} =~ ^(0|[1-9][0-9]{0,5})$ ]] || die "invalid $wait_var"
done

verify="$ROOT/desktop/verify"
work=$(mktemp -d)
ev="$work/events.jsonl" run="$work/run.jsonl"
: >"$ev"
: >"$run"
gen='' starting=false reader='' spoken_leave=false fallback=false idle=false discard_attempted=false
declare -A guests=()
joined=()

is_idle() {
  jq -es 'length == 1 and (.[0] | .running == false and .starting == false and .busy == false)' >/dev/null
}

poll_idle() {
  local status remaining deadline=$1
  while (( (remaining = deadline - SECONDS) > 0 )); do
    if status=$(WEB_MAX=$remaining approver GET "$status_path") && is_idle <<<"$status"; then idle=true; return 0; fi
    sleep 0.1
  done
  return 1
}

close_call() {
  local status response remaining stop_wait=${VERIFY_STOP_WAIT:-30}
  local deadline=$((SECONDS + stop_wait))
  [[ -n $gen && $idle == false ]] || return 0
  if [[ $spoken_leave == true && $fallback == false ]]; then
    if poll_idle "$deadline"; then return 0; fi
    # Give the fallback its own timeout after exhausting the spoken-leave wait.
    deadline=$((SECONDS + (stop_wait > 0 ? stop_wait : 1)))
  elif status=$(WEB_MAX=$stop_wait approver GET "$status_path") && is_idle <<<"$status"; then
    idle=true
    return 0
  fi
  fallback=true
  remaining=$((deadline - SECONDS))
  if (( remaining > 0 )) &&
    response=$(WEB_MAX=$remaining approver DELETE /api/call "$(jq -nc --argjson generation "$gen" '{generation:$generation}')") &&
    jq -e '.ok == true' <<<"$response" >/dev/null; then
    poll_idle "$deadline"
    return $?
  fi
  return 1
}

discard_notes() {
  local set response ok=false
  [[ $idle == true && $discard_attempted == false ]] || return 0
  set=$(jq -rs --argjson gen "$gen" '[.[] | select(.type == "notes" and .generation == $gen)
    | .set | select((.notes | length) > 0) | .id | strings | select(test("^[a-zA-Z0-9_-]{1,64}$"))] | last // empty' "$ev" 2>/dev/null) || return 1
  [[ -n $set ]] || return 0
  discard_attempted=true
  if response=$(approver POST "/api/notes/$set/discard?project=$project" '{}') &&
    jq -e '.text == "Discarded." or .text == "Discarded, but the record could not be written."' <<<"$response" >/dev/null; then ok=true; fi
  jq -nc --arg set "$set" --argjson ok "$ok" '{rec:"discard",$set,$ok}' >>"$run"
  [[ $ok == true ]]
}

extra_cleanup() {
  local id pid running deadline
  [[ -d $work ]] || return 0
  trap '' INT TERM
  if [[ $starting == true && -z $gen ]]; then
    echo 'check the call page; a call may be running'
  fi
  close_call || fail standup-cleanup 'check the call page; a call may be running'
  discard_notes || fail standup-notes-discard 'discard not confirmed'
  for id in "${!guests[@]}"; do touch "$work/$id/end"; done
  deadline=$((SECONDS + 10))
  while (( SECONDS < deadline )); do
    running=false
    for pid in "${guests[@]}"; do
      if kill -0 -- "-$pid" 2>/dev/null; then running=true; fi
    done
    [[ $running == true ]] || break
    sleep 0.1
  done
  for pid in "${guests[@]}"; do kill -KILL -- "-$pid" 2>/dev/null || true; done
  if [[ -n $reader ]]; then kill -KILL "$reader" 2>/dev/null || true; fi
  for pid in "${guests[@]}" "$reader"; do
    if [[ -n $pid ]]; then wait "$pid" 2>/dev/null || true; fi
  done
  if [[ -n ${VERIFY_KEEP:-} ]]; then
    if mkdir -m 700 -- "$VERIFY_KEEP"; then
      cp -- "$ev" "$run" "$VERIFY_KEEP/"
      for id in "${!guests[@]}"; do cp -- "$work/$id/observer.log" "$VERIFY_KEEP/$id.log"
        [[ ! -f $work/$id/share.png ]] || cp -- "$work/$id/share.png" "$VERIFY_KEEP/$id-share.png"
      done
    else
      fail standup-keep 'cannot create log directory'
    fi
  fi
  rm -rf -- "$work"
}

node "$verify/standup.js" manifest "$n" "$mode" >"$work/manifest"
wavs="$work/wavs"
cache=''
if [[ -n ${VERIFY_WAV_DIR:-} ]]; then
  wav_dir=$VERIFY_WAV_DIR
  # the demo lines get their own cache, so a filled standup cache is never taken for them
  if [[ $scenario == demo ]]; then wav_dir=$VERIFY_WAV_DIR/demo; fi
  # #190: WAVs are named by turn id, so key the cache by the script (text, voice, speed); a changed line makes new audio
  need_cmds sha256sum cut
  wav_dir=$wav_dir/$(sha256sum -- "$work/manifest" | cut -c1-16)
  mkdir -p -- "$wav_dir"
  wavs=$(cd -- "$wav_dir" && pwd)
fi
shopt -s nullglob dotglob
cached=("$wavs"/*)
shopt -u nullglob dotglob
if (( ${#cached[@]} == 0 )); then
  need_env VERIFY_TTS_IMAGE
  need_cmds docker
  mkdir -p "$work/wavs"
  docker run --rm --pull never --network none --user "$(id -u):$(id -g)" -v "$work:/work" \
    --entrypoint /bin/bash "$VERIFY_TTS_IMAGE" -eu -c '
      while IFS=$'"'"'\t'"'"' read -r wave voice scale text; do
        printf "%s\n" "$text" | /opt/piper/bin/piper --model "/opt/voices/$voice.onnx" \
          --length-scale "$scale" --output_file "/work/wavs/$wave.wav"
      done </work/manifest' >/dev/null 2>"$work/synthesis.err" || {
    detail=$(tail -n 1 "$work/synthesis.err" | node -e '
      const text = require("node:fs").readFileSync(0, "utf8").replace(/[\p{Cc}\p{Cf}]/gu, "");
      process.stdout.write(Array.from(text).slice(0, 200).join(""));
    ')
    die "audio synthesis failed${detail:+: $detail}"
  }
  if [[ $wavs != "$work/wavs" ]]; then cache=$wavs; wavs="$work/wavs"; fi
fi

node - "$work/manifest" "$wavs" 2>/dev/null <<'JS' || die 'missing or invalid mono 16-bit WAV'
const fs = require('node:fs');
const path = require('node:path');
for (const row of fs.readFileSync(process.argv[2], 'utf8').trimEnd().split('\n')) {
  const data = fs.readFileSync(path.join(process.argv[3], row.split('\t')[0] + '.wav'), { flag: 'r' });
  if (data.length < 12 || data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WAVE' ||
      data.readUInt32LE(4) + 8 !== data.length) process.exit(1);
  let format = false, samples = false;
  for (let at = 12; at + 8 <= data.length;) {
    const kind = data.toString('ascii', at, at + 4);
    const size = data.readUInt32LE(at + 4);
    at += 8;
    if (at + size > data.length) process.exit(1);
    if (kind === 'fmt ' && size >= 16) format = data.readUInt16LE(at) === 1 &&
      data.readUInt16LE(at + 2) === 1 && data.readUInt16LE(at + 14) === 16;
    if (kind === 'data') samples = size > 0 && size % 2 === 0;
    at += size + size % 2;
  }
  if (!format || !samples) process.exit(1);
}
JS
if [[ -n $cache ]]; then cp -- "$wavs/"*.wav "$cache/"; fi
if [[ $audio_only == 1 ]]; then
  pass standup-audio
  exit 0
fi

project=$(jq -nr --arg p "$VERIFY_PROJECT_ID" '$p | @uri')
status_path="/api/call/status?project=$project"
require_idle() {
  local status
  if ! status=$(approver GET "$status_path") || ! is_idle <<<"$status"; then
    fail standup-start 'call slot is busy or status unavailable'
    exit 1
  fi
}
require_idle
# #169: a meeting's notes are hidden from an observer who is not a meeting member; record whether it is one
probe_meetings() {
  local file="$work/meetings.json" access
  WEB_STATUS=
  approver GET "/api/meetings?project=$project" >"$file" 2>/dev/null || true
  access=$(node "$verify/standup.js" access "${WEB_STATUS:-}" "$(head -c 65536 "$file")" 2>/dev/null) || access=unknown
  [[ $access == true || $access == false ]] || access='"unknown"'
  printf '{"rec":"meetings","access":%s}\n' "$access" >>"$run"
}
probe_meetings
# #57 demo: a 404 means the deployment has no actions or shares manager; the judge reports those checks NOT CHECKED
probe_features() {
  local name status pair=()
  for name in actions shares; do
    WEB_STATUS=
    approver GET "/api/$name?project=$project" >/dev/null 2>&1 || true
    status=${WEB_STATUS:-0}
    [[ $status =~ ^[0-9]{3}$ ]] || status=0
    pair+=("$name=$status")
  done
  VERIFY_FEATURES=$(IFS=,; echo "${pair[*]}")
  export VERIFY_FEATURES
  jq -nc --arg f "$VERIFY_FEATURES" '{rec:"features",features:$f}' >>"$run"
}
if [[ $scenario == demo ]]; then probe_features; fi
starting=true
body=$(jq -nc --arg l "$VERIFY_MEET_LINK" --arg m "$mode" --arg p "$VERIFY_PROJECT_ID" '{link:$l,listen:$m,project_id:$p}')
if ! response=$(approver POST /api/call "$body") || ! jq -es 'length == 1 and .[0].ok == true' <<<"$response" >/dev/null; then
  fail standup-start 'call start not confirmed'
  exit 1
fi
pass standup-start
# #165: the call is named by its own POST reply; gen (which arms the reader and the cleanup DELETE) is set only once status agrees
if ! post_gen=$(jq -er '.generation | select(type == "number" and . > 0 and . <= 9007199254740991 and . == floor)' <<<"$response"); then
  fail standup-generation 'check the call page; a call may be running'
  exit 1
fi
if ! status=$(approver GET "$status_path") || ! jq -es --argjson gen "$post_gen" 'length == 1 and (.[0] |
    keys == ["busy","generation","running","starting"] and .running == true and .starting == false and .busy == false
    and .generation == $gen)' <<<"$status" >/dev/null; then
  fail standup-generation 'check the call page; a call may be running'
  exit 1
fi
gen=$post_gen
starting=false
pass standup-generation
VERIFY_SERVER_URL=$VERIFY_SERVER_URL node "$verify/callevents.js" "$VERIFY_PROJECT_ID" "$gen" --full >"$ev" 2>"$work/reader.log" &
reader=$!

wait_event() {
  local name=$1 expression=$2 limit=$3 deadline=$((SECONDS + $3))
  while (( SECONDS <= deadline )); do
    kill -0 "$reader" 2>/dev/null || break
    if jq -es "$expression" "$ev" >/dev/null 2>&1; then pass "$name"; return; fi
    sleep 0.1
  done
  fail "$name" "event not confirmed within ${limit}s"
  exit 1
}

wait_event standup-stream 'length > 0' 15
wait_event standup-join 'any(.[]; .type == "state" and .state == "in-call")' "${VERIFY_JOIN_WAIT:-240}"
expected=captions
if [[ $mode == audio ]]; then expected=own; fi
wait_event standup-hearing "[.[] | select(.type == \"hearing\")] | last | .state == \"$expected\"" "${VERIFY_JOIN_WAIT:-240}"

names=(Ana Ben Chloe Dev Elin Farid Grace Hugo Ines Jonas)
for ((i=1; i<=n; i++)); do
  id=p$i
  mkdir "$work/$id"
  VERIFY_OBSERVER_NAME=${names[i-1]} VERIFY_MEET_LINK=$VERIFY_MEET_LINK setsid node "$verify/observer.js" \
    "$CHROME_PATH" "$work/$id" >"$work/$id/observer.log" 2>&1 &
  guests[$id]=$!
  if (( i < n )); then sleep "${VERIFY_GUEST_STAGGER:-4}"; fi
done

wait_event standup-greeting 'any(.[]; .type == "greeting" and .result == "done")' "${VERIFY_JOIN_WAIT:-240}"
deadline=$((SECONDS + ${VERIFY_JOIN_WAIT:-240}))
for ((i=1; i<=n; i++)); do
  id=p$i
  while ! grep -Fxq in-call "$work/$id/observer.log" && kill -0 "${guests[$id]}" 2>/dev/null && (( SECONDS < deadline )); do
    sleep 0.1
  done
  ok=false
  if grep -Fxq in-call "$work/$id/observer.log"; then ok=true; joined+=("$id"); fi
  jq -nc --arg id "$id" --argjson joined "$ok" '{rec:"guest",$id,$joined}' >>"$run"
done
sleep "${VERIFY_SETTLE:-5}"

unsafe_since() {
  if [[ $scenario == demo ]]; then
    # the same rule as standup.js unexpected(): a turn owns its kind's events; elsewhere only updates of proposals seen before
    jq -es --argjson from "$1" --arg expected "${2:-}" '
      def side: if (.type | test("^share-")) then "share" elif (.type | test("^action-")) then "action" else null end;
      def key: side as $s | if $s == null then null else $s + ":" + ((if $s == "share" then .share else .action end).id // "" | tostring) end;
      . as $all | [$all[:$from][] | key | select(. != null)] as $seen |
      any($all[$from:][]; (.type | test("^investigation"))
        or (side != null and side != $expected and (
          (.type | IN("share-pending","share-unavailable","action-pending"))
          or (.type == "action-result" and ([$seen[] | select(startswith("action:"))] | length) == 0)
          or (.type != "action-result" and (key as $k | $seen | index([$k]) | not))))
        or (.type == "question" and .kind != $expected and (.kind | IN("question","standup","next") | not)))' "$ev" >/dev/null 2>&1
    return
  fi
  tail -n "+$(($1 + 1))" "$ev" | jq -es --arg expected "${2:-}" '
    any(.[]; .type == "action-pending" or (.type | test("^(share-|investigation)"))
      or (.type == "question" and .kind != $expected and (.kind | IN("question","standup","next") | not)))' >/dev/null 2>&1
}

# #187: while the share runs, read each guest's screenshot for the board's banner
share_visible() {
  local seen=null until id text
  if command -v tesseract >/dev/null && command -v magick >/dev/null; then
    seen=false until=$((SECONDS + ${VERIFY_SHARE_WAIT:-30}))
    while :; do
      for id in "${joined[@]}"; do
        cp -- "$work/$id/view.png" "$work/$id/share.png" 2>/dev/null || continue
        # upscaled: tesseract cannot read the banner at Meet's size
        text=$(magick "$work/$id/share.png" -colorspace gray -resize 300% png:- </dev/null 2>/dev/null | tesseract - - 2>/dev/null) || text=''
        if grep -qiE 'CFactory board.{0,8}read.?only' <<<"$text"; then seen=true; break 2; fi
      done
      (( SECONDS < until )) || break
      sleep 1
    done
  fi
  jq -nc --argjson seen "$seen" '{rec:"share-view",$seen}' >>"$run"
}

# #57 demo: send one approval call that standup.js decide asked for, and record it
send_decision() {
  local turn=$1 verb=$2 kind=$3 id=$4 hash=${5:-} path body reply='' card ok=false
  [[ $kind =~ ^(shares|actions)$ && $id =~ ^[A-Za-z0-9_-]{1,64}$ ]] || return 1
  if [[ $verb == stop && $kind == shares ]]; then
    path="/api/shares/stop?project=$project" body=$(jq -nc --arg id "$id" '{id:$id}')
  elif [[ $verb =~ ^(approve|reject)$ && $hash =~ ^[0-9a-f]{64}$ ]]; then
    path="/api/$kind/$id/$verb?project=$project" body=$(jq -nc --arg h "$hash" '{hash:$h}')
  else
    return 1
  fi
  if reply=$(approver POST "$path" "$body" 2>/dev/null); then ok=true; fi
  # an approved card's key, kept for the cleanup line even if the stream misses the result
  card=$(jq -r '.action.card.card_key // empty | strings | select(test("^[A-Za-z][A-Za-z0-9]*-[0-9]+$"))' <<<"${reply:-}" 2>/dev/null) || card=''
  jq -nc --arg turn "$turn" --arg kind "$kind" --arg id "$id" --arg verb "$verb" --argjson ok "$ok" --arg card "$card" \
    '{rec:"decision",$turn,$kind,$id,$verb,$ok} + (if $card == "" then {} else {$card} end)' >>"$run"
  [[ $ok == true ]]
}

reader_early() {
  ! kill -0 "$reader" 2>/dev/null && ! jq -es 'any(.[]; .type == "ended")' "$ev" >/dev/null 2>&1
}

ambiguous_pause() {
  local from=$1 expected_kind=$2 until=$((SECONDS + ${VERIFY_TURN_WAIT:-95})) seconds
  while (( SECONDS < until )); do
    unsafe_since "$from" "$expected_kind" && return 1
    reader_early && return 1
    if seconds=$(tail -n "+$((from + 1))" "$ev" | node -e '
      const fs = require("node:fs");
      const { speechPause } = require(process.argv[1]);
      const events = fs.readFileSync(0, "utf8").split("\n").filter(Boolean).map(JSON.parse);
      const reply = events.slice(events.findIndex(e => e.type === "question") + 1).find(e => e.type === "answer");
      if (!reply) process.exit(1);
      console.log(Math.max(0, Math.ceil((Date.parse(reply.received_at) - Date.now()) / 1000 + speechPause(reply, process.argv[2]))));
    ' "$verify/standup.js" "$mode" 2>/dev/null); then
      while (( seconds-- > 0 )); do sleep 1; unsafe_since "$from" "$expected_kind" && return 1; done
      return 0
    fi
    sleep 0.1
  done
  return 0
}

# the current turn's observer of guest $1 printed line $2
wait_log() {
  local deadline=$((SECONDS + ${VERIFY_JOIN_WAIT:-240}))
  while ! grep -Fxq "$2" "$work/$1/observer.log"; do
    if unsafe_since "$cursor" "$expected_kind" || reader_early || ! kill -0 "${guests[$1]}" 2>/dev/null || (( SECONDS >= deadline )); then return 1; fi
    sleep 0.1
  done
}

# #57 overlap: play a pair turn's second line, at once or 1s after the first answer; 1 = it was not played
ask_second() {
  if [[ $after == answer ]]; then
    local limit=$((SECONDS + ${VERIFY_TURN_WAIT:-95}))
    until tail -n "+$((cursor + 1))" "$ev" | jq -es 'any(.[]; .type == "answer")' >/dev/null 2>&1; do
      if unsafe_since "$cursor" "$expected_kind" || reader_early || (( SECONDS >= limit )); then return 1; fi
      sleep 0.1
    done
    sleep 1
  fi
  cp -- "$wavs/$wav2.wav" "$work/$id2/$turn.wav" || return 1
  touch "$work/$id2/ask-$turn"
}

if (( ${#joined[@]} >= 5 )); then
  node "$verify/standup.js" turns "$n" "$mode" "${joined[@]}" >"$work/turns"
  scored=true scanned=0
  while IFS=$'\t' read -r turn id wav id2 wav2 after; do
    [[ $scored == true || $turn == leave ]] || continue
    unsafe_since "$scanned" && break
    reader_early && break
    cursor=$(wc -l <"$ev")
    expected_kind=''
    case $turn in
      note|leave) expected_kind=$turn ;;
      decision) expected_kind=note ;;
      share|issues) [[ $scenario == demo ]] && expected_kind=share ;;
      card|cleanup) [[ $scenario == demo ]] && expected_kind=action ;;
    esac
    dir="$work/$id"
    cp -- "$wavs/$wav.wav" "$dir/$turn.wav"
    touch "$dir/ask-$turn"
    second_at='' second=false played=true
    if [[ -n $id2 ]] && ask_second; then
      second=true
      if wait_log "$id2" "asking $turn"; then second_at=$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ); fi
    fi
    wait_log "$id" "asked $turn" || played=false
    if [[ $second == true ]] && ! wait_log "$id2" "asked $turn"; then played=false; fi
    asked_at=$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)
    if [[ $played == true ]]; then
      while :; do
        if [[ $scenario == demo ]]; then
          decision=$(node "$verify/standup.js" decide "$turn" "$ev" "$cursor" "$run" "$mode") || decision='wait'
          if [[ $decision != wait ]]; then
            read -r -a step <<<"$decision"
            [[ ${step[0]} != stop ]] || share_visible
            if ! send_decision "$turn" "${step[@]}"; then result='failed decision'; break; fi
          fi
        fi
        result=$(node "$verify/standup.js" state "$turn" "$ev" "$cursor" "$asked_at" "$mode")
        [[ $result == pending ]] || break
        if reader_early; then result='failed event reader exited'; break; fi
        sleep 0.1
      done
    elif unsafe_since "$cursor" "$expected_kind"; then result='failed unexpected'
    else result='failed playback'
    fi
    if [[ $result == 'failed ambiguous' ]] && ! ambiguous_pause "$cursor" "$expected_kind"; then result='failed unexpected'; fi
    if [[ $turn == leave && $result == 'done '* ]]; then spoken_leave=true; fi
    ended_at=$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)
    scanned=$(wc -l <"$ev")
    jq -nc --arg id "$turn" --argjson cursor "$cursor" --arg asked_at "$asked_at" --argjson end_cursor "$scanned" \
      --arg ended_at "$ended_at" --arg second_at "$second_at" '{rec:"turn",$id,$cursor,$asked_at,$end_cursor,$ended_at}
        + (if $second_at == "" then {} else {$second_at} end)' >>"$run"
    case "$result" in
      done*|'failed no question') ;;
      'failed unexpected'|'failed playback'|'failed event reader exited'|'failed decision') break ;;
      *) scored=false ;;
    esac
  done <"$work/turns"
fi

early=false
if reader_early; then early=true; fi
if ! close_call; then fail standup-stop 'check the call page; a call may be running'; fi
jq -nc --argjson fallback "$fallback" --argjson idle "$idle" '{rec:"stop",$fallback,$idle}' >>"$run"
jq -nc --argjson exited_early "$early" '{rec:"reader",$exited_early}' >>"$run"
discard_notes || true
judge_rc=0
node "$verify/standup.js" judge "$ev" "$run" "$mode" || judge_rc=$?
# Read by verify_exit in lib.sh.
# shellcheck disable=SC2034
if (( judge_rc == 1 )); then REPORTED=1; fi
extra_cleanup
if (( judge_rc != 0 )); then exit "$judge_rc"; fi
finish
