'use strict';
// Offline tests for the step 15 verification helpers (no root, no VM, no network): callstream.js, fixture.js's login page, and the lib.sh
// functions that keep heartbeats, join a call and build the pod environment. `cd desktop && node --test`.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { PassThrough } = require('node:stream');
const { spawn, spawnSync } = require('node:child_process');
const { join } = require('./callstream');

const LIB = path.join(__dirname, 'lib.sh');
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');

test('callstream retries a refused stream, writes the link first and forwards the worker lines', async () => {
  const sock = new PassThrough();
  const written = [];
  sock.write = (chunk) => { written.push(String(chunk)); return true; };
  let calls = 0;
  const client = { openCall: async () => { if (++calls < 3) throw new Error('call-refused-404'); return sock; } };
  const out = new PassThrough();
  const seen = [];
  out.on('data', (c) => seen.push(String(c)));
  const done = join({ client, id: 'ab', link: 'https://meet.google.com/x', out, sleep: async () => {} });
  await new Promise((r) => setTimeout(r, 20));
  sock.emit('data', Buffer.from('{"type":"state","state":"in-call"}\n'));
  sock.emit('close');
  await done;
  assert.equal(calls, 3);
  assert.deepEqual(written, ['https://meet.google.com/x\n']);
  assert.match(seen.join(''), /"state":"in-call"/);
});

test('callstream gives up after its tries', async () => {
  const client = { openCall: async () => { throw new Error('call-refused-404'); } };
  await assert.rejects(join({ client, id: 'ab', link: 'l', out: new PassThrough(), tries: 3, sleep: async () => {} }), /call-refused-404/);
});

const NOW = new Date('2026-11-27T10:00:00Z');
test('callevents filter in timings mode keeps no text and no names', () => {
  const { filter } = require('./callevents');
  const events = [
    { type: 'question', id: 'q1', speaker: 'Ann', text: 'secret', kind: 'ask' },
    { type: 'answer', text: 'secret', snapshot: { a: 1 }, sources: ['s'] },
    { type: 'limits', budget_usd: 5, spent_usd: 1.5, exhausted: false, name: 'x' },
    { type: 'hearing', state: 'own', dropped: 3 },
    { type: 'state', state: 'in-call', code: 'Bad Code!' },
    { type: 'project', id: 'p', name: 'N', repositories: ['r'] },
    { type: 'roster', names: ['Ann'] },
    ...['dropped question: queue full', 'dropped question: batch full', 'brain failed: x', 'source failed: y', 'chat line failed: z', 'something else']
      .map((message) => ({ type: 'log', message })),
  ];
  const out = events.map((e) => require('./callevents').filter(e, { now: NOW }));
  const bad = ['text', 'speaker', 'sources', 'snapshot', 'message', 'name', 'repositories'];
  for (const o of out.filter(Boolean)) for (const k of bad) assert.ok(!(k in o), k);
  assert.deepEqual(out[0], { received_at: NOW.toISOString(), type: 'question', id: 'q1', kind: 'ask' });
  assert.deepEqual(out[1], { received_at: NOW.toISOString(), type: 'answer' });
  assert.deepEqual(out[2], { received_at: NOW.toISOString(), type: 'limits', budget_usd: 5, spent_usd: 1.5, exhausted: false });
  assert.equal(out[3].dropped, 3);
  assert.deepEqual(out[4], { received_at: NOW.toISOString(), type: 'state', state: 'in-call' });
  assert.equal(out[5], null);
  assert.equal(out[6], null);
  assert.deepEqual(out.slice(7, 12).map((o) => o.class), ['dropped-queue-full', 'dropped-batch-full', 'brain-failed', 'source-failed', 'notice-failed']);
  assert.equal(out[12], null);
  assert.equal(filter({ type: 'state', state: 'error', code: 'meet-denied' }, { now: NOW }).code, 'meet-denied');
  assert.equal(filter({ type: 'hearing', state: 'captions-off' }, { now: NOW }).state, 'captions-off');
  for (const word of ['absent', 'cleared', 'no-banner']) {
    assert.deepEqual(filter({ type: 'log', message: `captions notice: ${word}` }, { now: NOW }),
      { received_at: NOW.toISOString(), type: 'log', class: `captions-notice-${word}` });
  }
});

test('callevents keeps heard id and addressed but never text', () => {
  const { filter } = require('./callevents');
  const event = { type: 'heard', id: 'audio-3', text: 'factory and which of those is the oldest?', addressed: false, remainders: ['which of those'] };
  assert.deepEqual(filter(event, { now: NOW }), { received_at: NOW.toISOString(), type: 'heard', id: 'audio-3', addressed: false });
  assert.equal(filter(event, { now: NOW, full: true }).text, event.text);
  assert.deepEqual(filter(event, { now: NOW, full: true }).remainders, event.remainders); // #190
  assert.deepEqual(filter({ type: 'heard', id: 7, addressed: 'yes', text: 'x' }, { now: NOW }), { received_at: NOW.toISOString(), type: 'heard' });
});

test('callevents timings keep only known bot-speech states and results', () => {
  const { filter } = require('./callevents');
  const base = { received_at: NOW.toISOString(), type: 'bot-speech' };
  for (const result of ['done', 'cancelled', 'failed']) {
    assert.deepEqual(filter({ type: 'bot-speech', state: 'idle', result, text: 'x' }, { now: NOW }),
      { ...base, state: 'idle', result });
  }
  assert.deepEqual(filter({ type: 'bot-speech', state: 'speaking', result: 'unknown' }, { now: NOW }),
    { ...base, state: 'speaking' });
  assert.deepEqual(filter({ type: 'bot-speech', state: 'unknown', result: 'unknown' }, { now: NOW }), base);
});

test('callevents filter --full keeps the text but not the roster', () => {
  const { filter } = require('./callevents');
  assert.equal(filter({ type: 'answer', text: 'hi' }, { full: true, now: NOW }).text, 'hi');
  assert.equal(filter({ type: 'roster' }, { full: true, now: NOW }), null);
});

// run the real callevents.js against a local server that answers every request with <status>, <headers> and <body>
async function runEvents(status, headers, body, args = ['p 1']) {
  let url;
  const server = http.createServer((req, res) => { url = req.url; res.writeHead(status, headers); res.end(body); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const child = spawn(process.execPath, [path.join(__dirname, 'callevents.js'), ...args], {
      env: { ...process.env, VERIFY_SERVER_URL: `http://127.0.0.1:${server.address().port}/`, VERIFY_APPROVER_COOKIE: 'c=1' },
    });
    let stdout = '';
    child.stdout.on('data', (c) => { stdout += c; });
    const code = await new Promise((r) => child.on('close', r));
    return { code, stdout, url };
  } finally { server.close(); }
}
const SSE = { 'content-type': 'text/event-stream' };

test('callevents exits 2 on a redirect, 3 on idle, 0 after the stream', async () => {
  assert.equal((await runEvents(302, { location: '/login' }, '')).code, 2);
  const idle = await runEvents(200, SSE, 'data: {"type":"idle"}\n\n');
  assert.deepEqual([idle.code, idle.stdout], [3, '']);
  for (const type of ['starting', 'stale-generation']) {
    const result = await runEvents(200, SSE, 'data: ' + JSON.stringify({ type }) + '\n\n', ['p 1', '7']);
    assert.deepEqual(result, { code: 3, stdout: '', url: '/api/call/events?project=p%201&generation=7' });
  }
  const two = await runEvents(200, SSE, ': hi\ndata: {"type":"state","state":"in-call"}\n\ndata: nope\n\ndata: {"type":"replay-complete"}\n\ndata: {"type":"hearing","state":"own"}\n\n');
  assert.equal(two.code, 0);
  assert.equal(two.stdout.trim().split('\n').length, 2);
});

test('fixture /login reports lengths only and /reset clears them', async () => {
  const [a, b] = [18931, 18932];
  const child = spawn(process.execPath, [path.join(__dirname, 'fixture.js'), String(a), String(b)], { stdio: 'ignore' });
  const get = (p) => new Promise((resolve, reject) => http.get({ port: a, path: p }, (res) => { let t = ''; res.on('data', (c) => { t += c; }); res.on('end', () => resolve(t)); }).on('error', reject));
  try {
    for (let i = 0; i < 50; i++) { try { await get('/hits'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    assert.match(await get('/login'), /id="user"/);
    await get('/login-state?u=5&p=9&secret=hunter2');
    await get('/login-submitted');
    const hits = JSON.parse(await get('/hits'));
    assert.deepEqual(hits.login, { user: 5, pass: 9, submitted: true });
    assert.ok(!JSON.stringify(hits).includes('hunter2'));
    await get('/reset');
    assert.deepEqual(JSON.parse(await get('/hits')).login, { user: 0, pass: 0, submitted: false });
  } finally { child.kill(); }
});

// Run <bash script> with fake curl, kubectl and node so the helpers stay offline.
function bash(script, { node = 'exit 0', env = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-'));
  const logFile = path.join(dir, 'curl.log');
  fs.writeFileSync(path.join(dir, 'curl'), `#!/bin/sh\necho "$@" >> "$CURL_LOG"\necho '{"desktop_id":"abc"}'\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'node'), `#!/bin/sh\n${node}\n`, { mode: 0o755 });
  const r = spawnSync('bash', ['-c', `set -uo pipefail; kubectl() { return 1; }; . "${LIB}"; ${script}`], {
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, CURL_LOG: logFile,
      VERIFY_CERT: 'c', VERIFY_KEY: 'k', VERIFY_CA: 'a', ...env }, encoding: 'utf8', timeout: 20000 });
  const log = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8') : '';
  fs.rmSync(dir, { recursive: true });
  return { out: r.stdout, err: r.stderr, log, status: r.status };
}

// Run the whole readiness script with local command fakes; no browser or server is contacted.
function readiness({ postReply = { ok: true, generation: 7 }, statusGeneration = 7,
  foreign = false, httpCode = 200, refused = false, markStopped = true, live = false, leftAfter = '',
  limits = '2.0', invalidAnswer = false, deleteDelay = 0, statusDelay = 0, stopWait = 30 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-'));
  const verify = path.join(dir, 'desktop', 'verify');
  fs.mkdirSync(verify, { recursive: true });
  fs.mkdirSync(path.join(dir, 'bot/node_modules/@vibeconferencing/calls'), { recursive: true });
  for (const name of ['readiness.sh', 'fixtures', 'origin.js']) fs.symlinkSync(path.join(__dirname, name), path.join(verify, name));
  fs.writeFileSync(path.join(verify, 'lib.sh'), `${read('lib.sh')}
owner_confirm() {
  echo "$1 $2"
  if [ "$1" = 'readiness-platform-${leftAfter}' ]; then
    echo '{"type":"state","state":"left"}' >> "$EV"
  fi
  CONFIRMED=1
  pass "$1"
}
`);
  const chrome = path.join(dir, 'chrome');
  fs.writeFileSync(chrome, '#!/bin/sh\n', { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'curl'), `#!/bin/sh
cat >/dev/null
method= path= body=
while [ "$#" -gt 0 ]; do
  case "$1" in
    -o) shift; output=$1 ;;
    -X) shift; method=$1 ;;
    --data) shift; body=$1 ;;
    --max-time) shift; max=$1 ;;
    http://127.0.0.1:18080/*) path=$1 ;;
  esac
  shift
done
case "$path" in *'/api/call/status?project=dummy-project') route=scoped ;; *'/api/call/status') route=status ;; *'/api/call') route=call ;; *) route=other ;; esac
printf '%s %s %s\n' "$method" "$route" "$body" >> '${dir}/calls.log'
code=200
case "$method $route" in
  'POST call')
    ${refused ? "code=409; echo '{\"error\":\"busy\"}'" : `rm -f '${dir}/stopped'; printf '%s' "$body" | jq -r .listen > '${dir}/mode'; echo '${JSON.stringify(postReply)}'`} ;;
  'DELETE call')
    echo "delete max $max" >> '${dir}/calls.log'
    sleep ${deleteDelay}
    ${markStopped ? `touch '${dir}/stopped'` : ':'}
    echo '{"ok":true}' ;;
  'GET status'|'GET scoped')
    code=${httpCode}
    if [ -f '${dir}/stopped' ]; then
      echo "status max $max" >> '${dir}/calls.log'
      sleep ${statusDelay}
      echo '{"running":false,"starting":false,"generation":${statusGeneration}}'
    else echo '{"running":true,"starting":false,"generation":${statusGeneration},${foreign ? '"project":{"id":"foreign-project"}' : '"busy":false'}}'; fi ;;
esac > "$output"
echo "$code"
`, { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'node'), `#!/bin/sh
case "$1" in
  */origin.js) exec "${process.execPath}" "$@" ;;
  */callevents.js)
    echo "reader $2 $3" >> '${dir}/calls.log'
    if [ '${live}' = false ]; then echo 'stream closed: idle' >&2; exit 3; fi
    trap 'exit 0' TERM
    mode=$(cat '${dir}/mode')
    if [ "$mode" = platform ]; then
      echo '{"type":"hearing","state":"captions-off"}'
    else
      echo '{"type":"hearing","state":"own"}'
    fi
    ${limits === null ? ':' : `echo '{"type":"limits","budget_usd":${limits}}'`}
    echo '{"type":"state","state":"in-call"}'
    if [ "$mode" = platform ]; then sleep 0.5; echo '{"type":"hearing","state":"captions"}'; fi
    echo '{"type":"greeting","result":"done"}'
    while :; do sleep 0.05; done ;;
  */observer.js)
    trap 'sleep 0.2; test ! -d "$3" || echo observer-closed >> "${dir}/calls.log"; exit 0' TERM
    echo in-call
    while :; do
      for ask in "$3"/ask-*; do
        [ -f "$ask" ] || continue
        rm "$ask"
        name=\${ask##*/ask-}
        echo "asking $name"
        echo '{"type":"question"}' >> "$3/events.jsonl"
        if [ "$name" = ask ] && [ '${invalidAnswer}' = true ]; then
          echo '{"type":"log","message":"brain failed"}' >> "$3/events.jsonl"
        fi
        echo '{"type":"answer","sources":[]}' >> "$3/events.jsonl"
        echo "asked $name"
      done
      sleep 0.05
    done ;;
esac
`, { mode: 0o755 });
  try {
    const r = spawnSync(path.join(verify, 'readiness.sh'), [], {
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, VERIFY_SERVER_URL: 'http://127.0.0.1:18080',
        VERIFY_APPROVER_COOKIE: 'dummy-cookie', VERIFY_MEET_LINK: 'dummy-link', VERIFY_PROJECT_ID: 'dummy-project',
        // upper bounds, not delays: a busy machine needs seconds only to start the fakes (#222)
        CHROME_PATH: chrome, TMPDIR: dir, VERIFY_JOIN_WAIT: '30', VERIFY_ANSWER_WAIT: '30', VERIFY_TURN_WAIT: '30',
        VERIFY_SETTLE: '0', VERIFY_STOP_WAIT: String(stopWait), VERIFY_CONFIRM_DIR: '' }, encoding: 'utf8', timeout: 60000,
    });
    return { ...r, log: fs.existsSync(path.join(dir, 'calls.log')) ? fs.readFileSync(path.join(dir, 'calls.log'), 'utf8').trim().split('\n') : [] };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// Standup forks these local fakes through the same entry points as a live run.
function standup({ script = path.join(__dirname, 'standup.sh'), postReply = { ok: true, generation: 7 }, statusGeneration = 7,
  busy = false, args = ['5'], env = {}, missing = [], interrupt = '', noNotes = false, noAnswer = '', wrongAsk = '', audio = '', leaveStatusPolls = 0, cacheAudio = false,
  actionsOff = false, decisionFail = '', leaveExtra = [], seedWavs = [], runs = 1,
  screen = 'Factory (AI) · CFactory board · read-only · as of 12:00', noOcr = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standup-run-'));
  const verify = path.join(dir, 'desktop', 'verify');
  fs.mkdirSync(verify, { recursive: true });
  fs.mkdirSync(path.join(dir, 'bot/node_modules/@vibeconferencing/calls'), { recursive: true });
  const exe = (name, source) => fs.writeFileSync(path.join(dir, name), source, { mode: 0o755 });
  for (const name of ['lib.sh', 'standup.js', 'origin.js']) {
    fs.symlinkSync(path.join(__dirname, name), path.join(verify, name));
  }
  const target = path.join(verify, 'standup.sh');
  if (fs.existsSync(script)) fs.copyFileSync(script, target);
  exe('chrome', '#!/bin/sh\n');
  // #187: the fake screenshots are text, so the fake OCR tools only pass it on
  exe('magick', '#!/bin/sh\ncat "$1"\n');
  exe('tesseract', '#!/bin/sh\ncat\n');
  // the real tools share a PATH directory with bash, so hide one from `command -v` instead
  if (noOcr) exe('no-ocr.sh', 'command() { [[ $1 == -v && $2 == tesseract ]] && return 1; builtin command "$@"; }\n');
  const log = path.join(dir, 'calls');
  exe('curl', `#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
const val = key => args[args.indexOf(key) + 1];
const url = new URL(args.find(arg => arg.startsWith('http://')));
const method = val('-X');
const route = url.pathname;
const marker = '${dir}/running';
fs.readFileSync(0);
fs.appendFileSync('${log}', [method, url.pathname + url.search, args.includes('--data') ? val('--data') : ''].join(' ') + '\\n');
let reply = { ok: true };
if (method === 'GET') {
  const remainingPolls = marker + '-leave-polls';
  if (fs.existsSync(marker) && fs.existsSync(remainingPolls)) {
    const polls = Number(fs.readFileSync(remainingPolls, 'utf8'));
    if (polls === 0) fs.rmSync(marker);
    else fs.writeFileSync(remainingPolls, String(polls - 1));
  }
  const running = fs.existsSync(marker) || ${busy};
  reply = { running, starting: false, busy: false, ...(running && { generation: ${statusGeneration} }) };
}
if (method === 'POST' && route === '/api/call') {
  reply = ${JSON.stringify(postReply)};
  fs.writeFileSync(marker, '');
  if ('${interrupt}' === 'start') process.kill(Number(process.env.STANDUP_TEST_PID), 'SIGTERM');
}
if (method === 'POST' && route.endsWith('/discard')) reply = { text: 'Discarded.' };
if (method === 'DELETE') fs.rmSync(marker, { force: true });
// #57 demo: the decision routes answer and the stream reports what each decision did
let code = 200;
if (method === 'GET' && route === '/api/actions' && ${actionsOff}) code = 404;
const decided = method === 'POST' && new RegExp('^/api/(shares|actions)/(?:[A-Za-z0-9_-]+/(approve|reject)|stop)$').test(route);
if (decided && '${decisionFail}' && route.endsWith('${decisionFail}')) code = 409;
else if (decided) {
  const work = fs.readdirSync('${dir}').map(name => '${dir}/' + name).find(name => fs.existsSync(name + '/events.jsonl'));
  const at = new Date(Date.now() - 10000).toISOString();
  const id = route === '/api/shares/stop' ? JSON.parse(val('--data')).id : route.split('/')[3];
  const share = state => ({ type: 'share-updated', share: { id, view: 'board', state } });
  const act = (state, extra) => ({ type: 'action-updated', action: { id: 'act-1', action: 'create_card', state, ...extra } });
  const del = state => ({ type: 'action-updated', action: { id: 'act-2', action: 'delete_card', card_key: 'TST-9', state } });
  const rows = route === '/api/shares/stop' ? [share('stopping'), share('stopped')]
    : route.startsWith('/api/shares/') ? [share('approved'), share('running')]
      : route.includes('/act-2/') ? [del(route.endsWith('/reject') ? 'rejected' : 'done')]
      : route.endsWith('/reject') ? [act('rejected')] : [act('done', { card: { card_key: 'TST-9' } })];
  if (route.endsWith('/approve') && route.startsWith('/api/actions/')) reply = { text: 'done', action: { card: { card_key: 'TST-9' } } };
  fs.appendFileSync(work + '/events.jsonl', rows.map(row => JSON.stringify({ received_at: at, ...row })).join('\\n') + '\\n');
}
fs.writeFileSync(val('-o'), JSON.stringify(reply));
console.log(code);
`);
  exe('docker', `#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
if ('${audio}' === 'image') {
  console.error('earlier diagnostic');
  console.error('model\\x1b missing ' + 'e'.repeat(210));
  process.exit(1);
}
if ('${audio}' === 'wav') process.exit(0);
fs.appendFileSync('${dir}/docker-runs', 'run\\n');
if (!['--rm', '--pull', 'never', '--network', 'none', '--user'].every(arg => args.includes(arg))) process.exit(1);
const mount = args.find(arg => arg.endsWith(':/work')).slice(0, -6);
const manifest = fs.readFileSync(mount + '/manifest', 'utf8').trim().split(/\\n/);
const wave = Buffer.from('524946462600000057415645666d742010000000010001002256000044ac00000200100064617461020000000000', 'hex');
for (const line of manifest) fs.writeFileSync(mount + '/wavs/' + line.split('\\t')[0] + '.wav', wave);
`);
  exe('fake-node', `#!${process.execPath}
const fs = require('node:fs');
const path = require('node:path');
const [script, arg, work] = process.argv.slice(2);
const record = line => fs.appendFileSync('${log}', line + '\\n');
const marker = '${dir}/running';
const started = new Date(Date.now() - 10000).toISOString();
const events = rows => rows.map(row => JSON.stringify({ received_at: started, ...row })).join('\\n') + '\\n';
if (script.endsWith('/callevents.js')) {
  record('reader ' + arg + ' ' + work + ' ' + process.pid);
  console.log(events([{ type: 'state', state: 'in-call' }, { type: 'hearing', state: 'captions' },
    { type: 'greeting', result: 'done' }]).trimEnd());
  setInterval(() => { if (!fs.existsSync(marker)) process.exit(0); }, 25);
} else {
  const guest = path.basename(work);
  record('guest ' + guest + ' ' + process.pid + ' ' + work);
  if (${JSON.stringify(missing)}.includes(guest)) process.exit(1);
  fs.writeFileSync(path.join(work, 'view.png'), ${JSON.stringify(screen)});
  console.log('in-call');
  const { turns } = require(path.join(path.dirname(script), 'standup.js'));
  const spoken = turns(10, 'platform', [guest], process.env.VERIFY_SCENARIO || 'standup',\n    process.env.VERIFY_STANDUP_CREATE_CARD === '1');
  const actionsOff = /(?:^|,)actions=404(?:,|$)/.test(process.env.VERIFY_FEATURES || '');
  const overlap = process.env.VERIFY_SCENARIO === 'overlap' && turns(10, 'platform', undefined, 'overlap');
  // #57 overlap: one question per guest; the first guest of a pair gets the answer, the second ends the speech
  const pairRows = (turn, first) => {
    const line = first ? turn : turn.second;
    const rows = [{ type: 'question', kind: 'question', speaker: process.env.VERIFY_OBSERVER_NAME, text: line.text.slice('Hey Factory, '.length) }];
    if ('${noAnswer}' === turn.id) return rows;
    if (first) return [...rows, { type: 'bot-speech', state: 'speaking' }, { type: 'answer', text: 'synthetic' }];
    if (turn.after === 'answer') rows.push({ type: 'answer', text: 'synthetic' });
    return [...rows, { type: 'bot-speech', state: 'idle', result: 'done', received_at: new Date(Date.now() + 1000).toISOString() }];
  };
  setInterval(() => {
    if (fs.existsSync(path.join(work, 'end'))) process.exit(0);
    for (const file of fs.readdirSync(work).filter(file => file.startsWith('ask-'))) {
      fs.unlinkSync(path.join(work, file));
      const id = file.slice(4);
      const turn = (overlap || spoken).find(turn => turn.id === id);
      record('turn ' + id + ' ' + guest);
      console.log('asking ' + id);
      if (turn.kind === 'pair') {
        const first = turn.guest.id === 'p' + (['Ana', 'Ben', 'Chloe', 'Dev', 'Elin'].indexOf(process.env.VERIFY_OBSERVER_NAME) + 1);
        // the second voice is heard after the first, as on a real stream
        setTimeout(() => fs.appendFileSync(path.join(path.dirname(work), 'events.jsonl'), events(pairRows(turn, first))), first ? 0 : 200);
      } else if (turn.kind !== 'update') {
        const kind = turn.kind === 'ask' || (turn.kind === 'action' && actionsOff) ? 'question' : turn.kind;
        const rows = [{ type: 'question', kind,
          speaker: process.env.VERIFY_OBSERVER_NAME, text: turn.text.slice('Hey Factory, '.length) }];
        if (id === 'p1-ask' && '${wrongAsk}' === 'ambiguous') rows[0].text = 'a different question';
        if (id === 'p1-ask' && '${wrongAsk}' === 'unexpected') rows.push({ type: 'action-pending' });
        if (kind === 'question') rows.push({ type: 'answer', text: 'synthetic' });
        const shareId = id === 'issues' ? 'share-2' : 'share-1';
        if (turn.kind === 'share') rows.push({ type: 'share-updated', share: { id: shareId, view: 'board', state: 'proposed' } },
          { type: 'share-pending', share: { id: shareId, view: 'board', state: 'proposed', hash: 'a'.repeat(64) } });
        if (kind === 'action') rows.push({ type: 'action-pending', action: { ...(id === 'cleanup'\n          ? { id: 'act-2', action: 'delete_card', card_key: 'TST-9' } : { id: 'act-1', action: 'create_card' }), state: 'pending', hash: 'b'.repeat(64) } });
        if (turn.kind === 'note' && !${noNotes}) rows.push({ type: 'notes', generation: ${statusGeneration},
          set: { id: 'synthetic-set', notes: [id === 'decision' ? { id: 'dec', kind: 'decision', text: 'ship the login fix' }
            : { id: 'new', kind: 'action', text: 'update the runbook', owner: 'Dev' }] } });
        if (turn.kind === 'leave') rows.push(...${JSON.stringify(leaveExtra)}, { type: 'log', message: 'stopping: asked' },
          { type: 'state', state: 'stopped' }, { type: 'ended' });
        fs.appendFileSync(path.join(path.dirname(work), 'events.jsonl'), events(rows));
      }
      if (id === 'leave') {
        if (${leaveStatusPolls}) fs.writeFileSync(marker + '-leave-polls', String(${leaveStatusPolls}));
        else fs.rmSync(marker, { force: true });
      }
      if (id === 'note' && '${interrupt}' === 'note') process.kill(Number(process.env.STANDUP_TEST_PID), 'SIGTERM');
      console.log('asked ' + id);
    }
  }, 20);
}
`);
  exe('node', `#!/bin/sh
case "$1" in
  */callevents.js|*/observer.js) exec "${dir}/fake-node" "$@" ;;
  *) exec "${process.execPath}" "$@" ;;
esac
`);
  try {
    const wavDir = path.join(dir, 'audio-cache');
    for (const file of seedWavs) {
      fs.mkdirSync(path.dirname(path.join(wavDir, file)), { recursive: true });
      fs.writeFileSync(path.join(wavDir, file), 'stale');
    }
    let result;
    for (let run = 0; run < runs; run++) result = fs.existsSync(target) ? spawnSync('bash', [
      '-c', 'export STANDUP_TEST_PID=$$; exec "$@"', 'standup-test', target, ...args,
    ], {
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, VERIFY_SERVER_URL: 'http://127.0.0.1:18080',
        VERIFY_APPROVER_COOKIE: 'dummy-cookie', VERIFY_MEET_LINK: 'dummy-link', VERIFY_PROJECT_ID: 'dummy-project',
        CHROME_PATH: path.join(dir, 'chrome'), TMPDIR: dir, VERIFY_TTS_IMAGE: 'dummy-image',
        VERIFY_WAV_DIR: cacheAudio ? wavDir : '', VERIFY_AUDIO_ONLY: '', VERIFY_KEEP: '', VERIFY_LISTEN: 'platform', VERIFY_SETTLE: '0',
        VERIFY_GUEST_STAGGER: '0', VERIFY_ANSWER_WAIT: '1', VERIFY_TURN_WAIT: '2',
        VERIFY_JOIN_WAIT: '4', VERIFY_STOP_WAIT: '4', ...(noOcr ? { BASH_ENV: path.join(dir, 'no-ocr.sh') } : {}), ...env },
      encoding: 'utf8', timeout: 25000,
    }) : spawnSync(target, args);
    const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [];
    const wavs = fs.existsSync(wavDir) ? fs.readdirSync(wavDir, { recursive: true }).filter(file => file.endsWith('.wav')).sort() : [];
    const dockerRuns = fs.existsSync(path.join(dir, 'docker-runs')) ? fs.readFileSync(path.join(dir, 'docker-runs'), 'utf8').split('\n').length - 1 : 0;
    return { ...result, log: calls, wavs, dockerRuns, workLeft: calls.filter(line => line.startsWith('guest '))
      .some(line => fs.existsSync(line.split(' ')[3])) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('standup refuses a busy call slot and stops only its own generation', () => {
  const result = standup({ busy: true, script: process.env.STANDUP_TEST_SCRIPT });
  assert.ifError(result.error);
  assert.deepEqual(result.log.filter(line => /^(POST|DELETE) /.test(line)), []);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /^FAIL standup-start: .*busy/m);
});

function assertStandupReaped(result, n) {
  assert.equal(result.workLeft, false);
  const guests = result.log.filter(line => line.startsWith('guest '));
  const readers = result.log.filter(line => line.startsWith('reader '));
  assert.equal(guests.length, n);
  assert.equal(readers.length, 1);
  assert.match(readers[0], /^reader dummy-project 7 /);
  for (const line of [...guests, ...readers]) {
    const pid = Number(line.split(' ')[line.startsWith('guest ') ? 2 : 3]);
    assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
  }
}

function assertGenerationRefused(result, check) {
  assert.ifError(result.error);
  assert.deepEqual(result.log.filter(line => /^(reader|DELETE) /.test(line)), []);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.ok(result.stdout.split('\n').includes(`FAIL ${check}-generation: check the call page; a call may be running`), result.stdout);
}

test('standup takes the generation from its own POST', () => {
  assertGenerationRefused(standup({ statusGeneration: 8, interrupt: 'note' }), 'standup');
});

test('standup uses the confirmed POST generation for its reader and interrupt cleanup', () => {
  const result = standup({ postReply: { ok: true, generation: 23, extra: true }, statusGeneration: 23, interrupt: 'note' });
  assert.ifError(result.error);
  assert.equal(result.status, 130, result.stdout + result.stderr);
  assert.deepEqual(result.log.filter(line => line.startsWith('reader ')).map(line => line.split(' ').slice(0, 3)),
    [['reader', 'dummy-project', '23']]);
  assert.deepEqual(result.log.filter(line => line.startsWith('DELETE ')), ['DELETE /api/call {"generation":23}']);
});

for (const generation of [undefined, 0, '7', 9007199254740992]) {
  const postReply = { ok: true, generation };
  test(`standup refuses POST generation ${JSON.stringify(generation)}`, () => {
    assertGenerationRefused(standup({ postReply }), 'standup');
  });
  test(`readiness refuses POST generation ${JSON.stringify(generation)}`, () => {
    assertGenerationRefused(readiness({ postReply }), 'readiness-platform');
  });
}

const standupDiscard = 'POST /api/notes/synthetic-set/discard?project=dummy-project {}';
const standupDelete = 'DELETE /api/call {"generation":7}';

test('standup audio-only fills its WAV cache without contacting the server', () => {
  const result = standup({ cacheAudio: true, env: { VERIFY_AUDIO_ONLY: '1',
    VERIFY_SERVER_URL: '', VERIFY_APPROVER_COOKIE: '', VERIFY_PROJECT_ID: '', VERIFY_MEET_LINK: '', CHROME_PATH: '' } });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^PASS standup-audio$/m);
  assert.ok(result.wavs.some(file => /^[0-9a-f]{16}\/p1-ask\.wav$/.test(file)) && result.wavs.some(file => /^[0-9a-f]{16}\/leave\.wav$/.test(file)));
  assert.deepEqual(result.log, []);
});

// #190: WAVs are named by turn id, so the cache is keyed by the script; a changed line never replays stale audio
test('standup keys its WAV cache by the script and reuses it only for the same script', () => {
  const audioOnly = { VERIFY_AUDIO_ONLY: '1', VERIFY_SERVER_URL: '', VERIFY_APPROVER_COOKIE: '', VERIFY_PROJECT_ID: '', VERIFY_MEET_LINK: '', CHROME_PATH: '' };
  const result = standup({ cacheAudio: true, env: audioOnly, seedWavs: ['stale.wav', 'other/stale.wav'], runs: 2 });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.dockerRuns, 1);
  const fresh = result.wavs.filter(file => !file.endsWith('stale.wav'));
  assert.ok(fresh.length > 0 && fresh.every(file => /^[0-9a-f]{16}\/[\w-]+\.wav$/.test(file)), fresh.join(' '));
  assert.equal(new Set(fresh.map(file => file.split('/')[0])).size, 1);
});

test('standup reports only the last synthesis error line with controls removed and length capped', () => {
  const result = standup({ audio: 'image' });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /^FAIL standup-setup: audio synthesis failed: model missing e{186}$/m);
  assert.doesNotMatch(result.stdout + result.stderr, /earlier diagnostic/);
  assert.deepEqual(result.log, []);
});

test('standup waits for idle after spoken leave without sending DELETE', () => {
  const result = standup({ leaveStatusPolls: 2 });
  assert.ifError(result.error);
  assert.ok(!result.log.includes(standupDelete), result.stdout + result.log.join('\n'));
  assert.match(result.stdout, /^PASS standup-leave$/m);
  assert.equal(result.status, 0);
});

test('standup plays a five-guest standup, discards notes, and reaps its helpers', () => {
  const result = standup();
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  for (const check of ['start', 'generation', 'stream', 'join', 'hearing', 'greeting', 'leave', 'notes-discard']) {
    assert.ok(result.stdout.split('\n').includes(`PASS standup-${check}`), check);
  }
  assert.match(result.stdout, /^standup-guests 5\/5$/m);
  assert.ok(result.log.includes(standupDiscard));
  assert.ok(!result.log.includes(standupDelete));
  assertStandupReaped(result, 5);
});

for (const guest of ['p6', 'p1']) {
  test(`standup continues with five guests when ${guest} does not join`, () => {
    const result = standup({ args: ['6'], missing: [guest] });
    assert.ifError(result.error);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.ok(result.stdout.includes(`FAIL standup-guest-${guest}`));
    assert.ok(result.stdout.includes(`SKIP standup-${guest}-ask-heard`));
    for (const turn of ['warmup', 'followup', 'note', 'leave']) {
      assert.ok(result.log.includes(`turn ${turn} ${guest === 'p1' ? 'p2' : 'p1'}`));
    }
    assertStandupReaped(result, 6);
  });
}

test('standup scores no turns with four guests, then stops its generation', () => {
  const result = standup({ args: ['6'], missing: ['p1', 'p6'] });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^SKIP standup-leave$/m);
  assert.ok(!result.log.some(line => line.startsWith('turn ')));
  assert.deepEqual(result.log.filter(line => line.startsWith('DELETE ')), [standupDelete]);
  assertStandupReaped(result, 6);
});

test('standup reports judge failures without an extra abort line', () => {
  const result = standup({ args: ['6'], missing: ['p1', 'p6'] });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^FAIL standup-guest-p1:/m);
  assert.doesNotMatch(result.stdout, /^FAIL standup-aborted:/m);
});

test('standup interrupt stops its generation before discarding notes and reaping helpers', () => {
  const result = standup({ interrupt: 'note' });
  assert.ifError(result.error);
  assert.equal(result.status, 130, result.stdout + result.stderr);
  assert.ok(result.log.indexOf(standupDelete) >= 0 && result.log.indexOf(standupDiscard) > result.log.indexOf(standupDelete));
  assertStandupReaped(result, 5);
});

test('standup interrupt after POST warns and never deletes without the generation', () => {
  const result = standup({ interrupt: 'start' });
  assert.ifError(result.error);
  assert.equal(result.status, 130, result.stdout + result.stderr);
  assert.match(result.stdout, /check the call page/);
  assert.ok(result.log.some(line => line.startsWith('POST /api/call ')));
  assert.ok(!result.log.some(line => line.startsWith('DELETE ')));
});

test('standup without notes sends no discard', () => {
  const result = standup({ noNotes: true });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^SKIP standup-notes-discard$/m);
  assert.ok(!result.log.some(line => line.startsWith('POST /api/notes/')));
  assertStandupReaped(result, 5);
});

test('standup skips to spoken leave after an ambiguous turn', () => {
  const result = standup({ wrongAsk: 'ambiguous' });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^FAIL standup-p1-ask-heard: ambiguous$/m);
  assert.ok(result.log.includes('turn leave p1'));
  assert.ok(!result.log.includes('turn followup p1'));
  assert.ok(!result.log.includes(standupDelete));
  assertStandupReaped(result, 5);
});

test('standup overlap plays both pair lines and judges them', () => {
  const result = standup({ env: { VERIFY_SCENARIO: 'overlap' } });
  assert.ifError(result.error);
  for (const turn of ['overlap p1', 'overlap p2', 'interrupt p3', 'interrupt p4', 'after p5', 'leave p1']) {
    assert.ok(result.log.includes(`turn ${turn}`), turn);
  }
  for (const line of ['PASS standup-overlap', 'PASS standup-interrupt', 'PASS standup-after-answered', 'PASS standup-leave']) {
    assert.ok(result.stdout.split('\n').includes(line), line + result.stdout);
  }
  assertStandupReaped(result, 5);
});

test('standup overlap skips the second ask when the first interrupt question gets no answer', () => {
  const result = standup({ noAnswer: 'interrupt', env: { VERIFY_SCENARIO: 'overlap' } });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.ok(!result.log.includes('turn interrupt p4'));
  assert.match(result.stdout, /^FAIL standup-interrupt: the second question was not asked/m);
  assert.match(result.stdout, /^PASS standup-after-answered$/m);
  assert.match(result.stdout, /^PASS standup-leave$/m);
  assertStandupReaped(result, 5);
});

test('standup stops on an unexpected event without speaking leave', () => {
  const result = standup({ wrongAsk: 'unexpected' });
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^FAIL standup-unexpected:/m);
  assert.match(result.stdout, /^SKIP standup-leave$/m);
  assert.ok(!result.log.includes('turn leave p1'));
  assert.deepEqual(result.log.filter(line => line.startsWith('DELETE ')), [standupDelete]);
  assertStandupReaped(result, 5);
});

test('standup validates the origin, participant count and audio before starting', () => {
  for (const [options, reason] of [
    [{ env: { VERIFY_SERVER_URL: 'file:///invalid' } }, /invalid VERIFY_SERVER_URL/],
    [{ args: ['4'] }, /usage: standup.sh/],
    [{ env: { VERIFY_TTS_IMAGE: '' } }, /set VERIFY_TTS_IMAGE/],
    [{ audio: 'image' }, /audio synthesis failed/],
    [{ audio: 'wav' }, /missing or invalid mono 16-bit WAV/],
  ]) {
    const result = standup(options);
    assert.ifError(result.error);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, reason);
    assert.deepEqual(result.log, []);
  }
});

test('readiness takes the generation from its own POST', () => {
  assertGenerationRefused(readiness({ statusGeneration: 8 }), 'readiness-platform');
});

test('readiness uses the confirmed POST generation for each reader and cleanup', () => {
  const r = readiness({ postReply: { ok: true, generation: 23, extra: true }, statusGeneration: 23 });
  assert.ifError(r.error);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.deepEqual(r.log.filter(line => line.startsWith('reader ')), ['reader dummy-project 23', 'reader dummy-project 23']);
  assert.deepEqual(r.log.filter(line => line.startsWith('DELETE ')), ['DELETE call {"generation":23}', 'DELETE call {"generation":23}']);
});

test('readiness closes an idle stream and stops each started mode with its generation', () => {
  const r = readiness();
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /FAIL readiness-platform-stream/);
  assert.deepEqual(r.log.filter((line) => line.startsWith('DELETE call')).map((line) => line.includes('"generation":7')), [true, true]);
  assert.ok(r.log.includes('reader dummy-project 7'));
  assert.deepEqual(r.log.slice(0, 3).map((line) => line.split(' ').slice(0, 2).join(' ')), ['POST call', 'GET scoped', 'reader dummy-project']);
});

test('readiness rejects foreign legacy status before reader or exit-trap DELETE', () => {
  for (const options of [{ foreign: true }, { httpCode: 403 }]) {
    const r = readiness(options);
    assertGenerationRefused(r, 'readiness-platform');
    assert.match(r.stdout, /PASS readiness-platform-start/);
    assert.deepEqual(r.log.map(l => l.trim().split(' ').slice(0, 2).join(' ')), ['POST call', 'GET scoped']);
  }
});

test('readiness does not stop a call when start was refused', () => {
  const r = readiness({ refused: true });
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /FAIL readiness-platform-start/);
  assert.equal(r.log.filter((line) => line.startsWith('DELETE call')).length, 0);
});

test('readiness does not retry a stop or start the next mode without stop confirmation', () => {
  const r = readiness({ markStopped: false, stopWait: 4 });
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /FAIL readiness-platform-stop/);
  assert.equal(r.log.filter((line) => line.startsWith('DELETE call')).length, 1);
  assert.equal(r.log.filter((line) => line.startsWith('POST call')).length, 1);
});

test('readiness waits for captions, checks answers and notices, and includes stop time in the switch', () => {
  const r = readiness({ live: true, deleteDelay: 1.1 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const mode of ['platform', 'audio']) {
    for (const check of ['hearing', 'limits', 'observer', 'answered', 'notice', 'spoken', 'stop']) {
      assert.ok(r.stdout.includes(`PASS readiness-${mode}-${check}`), r.stdout);
    }
  }
  assert.match(r.stdout, /captions join saying 'Factory \(AI\) is listening; say'/);
  assert.match(r.stdout, /audio join saying it 'transcribes this call on RFactory's own servers'/);
  assert.ok(Number(r.stdout.match(/readiness-switch-seconds (\d+)/)?.[1]) >= 1, r.stdout);
});

test('readiness checks liveness after each owner confirmation', () => {
  for (const step of ['notice', 'spoken']) {
    const r = readiness({ live: true, leftAfter: step });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.ok(r.stdout.includes(`FAIL readiness-platform-live: call state left after ${step} confirmation`), r.stdout);
    assert.ok(r.stdout.includes('PASS readiness-audio-stop'), r.stdout);
  }
});

test('readiness caps stop requests, rejects a late idle response and waits for the observer on failure', () => {
  const r = readiness({ live: true, deleteDelay: 1.1, statusDelay: 6, stopWait: 6 });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FAIL readiness-platform-stop/);
  const max = (kind) => Number(r.log.find((line) => line.startsWith(`${kind} max `))?.split(' ')[2]);
  assert.ok(max('delete') <= 6, r.log.join('\n'));
  assert.ok(max('status') > 0 && max('status') < max('delete'), r.log.join('\n')); // the stop request's time is taken off
  assert.equal(r.log.filter((line) => line.startsWith('DELETE call')).length, 1);
  assert.equal(r.log.filter((line) => line.startsWith('POST call')).length, 1);
  assert.equal(r.log.at(-1), 'observer-closed');
});

test('readiness reports absent lookup limits and rejects a settled failed answer', () => {
  const noLimits = readiness({ live: true, limits: null });
  assert.match(noLimits.stdout, /FAIL readiness-platform-limits: no limits event/);
  assert.doesNotMatch(noLimits.stdout, /PASS readiness-platform-observer/);
  const invalid = readiness({ live: true, invalidAnswer: true });
  assert.match(invalid.stdout, /FAIL readiness-platform-answered: first answer did not qualify/);
  assert.doesNotMatch(invalid.stdout, /PASS readiness-platform-notice/);
});

test('observer skips Chrome when already stopped and exits promptly after closing the browser', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'observer-'));
  try {
    const verify = path.join(dir, 'desktop/verify');
    const guest = path.join(dir, 'desktop/guest/agent');
    const calls = path.join(dir, 'bot/node_modules/@vibeconferencing/calls');
    for (const destination of [verify, guest, path.join(calls, 'hosts')]) fs.mkdirSync(destination, { recursive: true });
    const observer = path.join(verify, 'observer.js');
    fs.copyFileSync(path.join(__dirname, 'observer.js'), observer);
    fs.writeFileSync(path.join(guest, 'call.js'), "exports.MEET_GUEST = '';");
    fs.writeFileSync(path.join(calls, 'hosts/playwright.js'), `
      exports.playwrightHost = async () => {
        console.log('browser launched');
        return { context: { addInitScript() {} }, async close() { console.log('browser closed'); } };
      };
    `);
    fs.writeFileSync(path.join(calls, 'index.js'), `
      const fs = require('node:fs');
      const path = require('node:path');
      exports.join = async () => ({
        mic: { setMuted() {} },
        _inner: { page: { async screenshot({ path: screenshot }) {
          fs.writeFileSync(screenshot, '');
          fs.writeFileSync(path.join(path.dirname(screenshot), 'end'), '');
        } } },
      });
    `);
    const run = () => spawnSync(process.execPath, [observer, 'dummy-chrome', dir], {
      env: { ...process.env, VERIFY_MEET_LINK: 'dummy-link' }, encoding: 'utf8', timeout: 2500,
    });
    const end = path.join(dir, 'end');
    fs.writeFileSync(end, '');
    const alreadyStopped = run();
    assert.equal(alreadyStopped.status, 0, alreadyStopped.stderr);
    assert.equal(alreadyStopped.stdout, 'done\n');
    fs.unlinkSync(end);
    const active = run();
    assert.equal(active.status, 0, String(active.error || active.stderr));
    assert.equal(active.stdout, 'browser launched\nin-call\nbrowser closed\ndone\n');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('observer joins under VERIFY_OBSERVER_NAME and plays an ask whose name has digits and hyphens', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'observer-'));
  try {
    const verify = path.join(dir, 'desktop/verify');
    const guest = path.join(dir, 'desktop/guest/agent');
    const calls = path.join(dir, 'bot/node_modules/@vibeconferencing/calls');
    for (const destination of [verify, guest, path.join(calls, 'hosts')]) fs.mkdirSync(destination, { recursive: true });
    const observer = path.join(verify, 'observer.js');
    fs.copyFileSync(path.join(__dirname, 'observer.js'), observer);
    fs.writeFileSync(path.join(guest, 'call.js'), "exports.MEET_GUEST = '';");
    fs.writeFileSync(path.join(calls, 'hosts/playwright.js'), 'exports.playwrightHost = async () => ({ context: { addInitScript() {} }, async close() {} });');
    // the fake join, not the observer, prints the name; the guest ends once its ask was played
    fs.writeFileSync(path.join(calls, 'index.js'), `
      const fs = require('node:fs');
      exports.join = async (link, { name }) => {
        console.log('name ' + name);
        return { mic: { setMuted() {} }, _inner: { page: { async screenshot() {} } },
          async speak(wav) { console.log('played ' + wav.length); fs.writeFileSync(${JSON.stringify(path.join(dir, 'end'))}, ''); return { done: Promise.resolve() }; } };
      };
    `);
    const run = (env) => spawnSync(process.execPath, [observer, 'dummy-chrome', dir], {
      env: { ...process.env, VERIFY_MEET_LINK: 'dummy-link', ...env }, encoding: 'utf8', timeout: 5000,
    });
    fs.writeFileSync(path.join(dir, 'p1-update.wav'), 'abc');
    fs.writeFileSync(path.join(dir, 'ask-p1-update'), '');
    const named = run({ VERIFY_OBSERVER_NAME: 'Ana' });
    assert.equal(named.status, 0, String(named.error || named.stderr));
    assert.match(named.stdout, /^name Ana\nin-call\nasking p1-update\nplayed 3\n/); // 'asked' races the end file
    assert.doesNotMatch(named.stdout.replace(/^name Ana\n/, ''), /Ana/);
    assert.ok(!fs.existsSync(path.join(dir, 'ask-p1-update')));
    fs.unlinkSync(path.join(dir, 'end'));
    fs.writeFileSync(path.join(dir, 'ask-p1-update'), '');
    const unnamed = run({ VERIFY_OBSERVER_NAME: '' });
    assert.match(unnamed.stdout, /^name readiness check\n/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

const beats = (log) => log.split('\n').filter((l) => /\/heartbeat/.test(l) && l.includes('"desktop_id":"abc"')).length;

test('new_desktop keeps a server heartbeat running; NO_BEAT=1 withholds it', () => {
  const kept = bash(`
    BEAT_SECS=0.2
    new_desktop c s || exit 1
    deadline=$((SECONDS + 10))
    until [ "$(grep -c '/heartbeat$' "$CURL_LOG")" -ge 3 ] || [ "$SECONDS" -ge "$deadline" ]; do sleep 0.1; done
    stop_beat "$DID"
    echo "did=$DID"
  `);
  assert.equal(kept.status, 0, kept.err);
  assert.match(kept.out, /did=abc/);
  assert.ok(beats(kept.log) >= 3, kept.log);
  const withheld = bash('NO_BEAT=1 BEAT_SECS=0.2; new_desktop c s; sleep 1; echo "did=$DID"');
  assert.match(withheld.out, /did=abc/);
  assert.equal(beats(withheld.log), 0);
});

test('stop_beat ends the heartbeat', () => {
  const r = bash('BEAT_SECS=0.2; new_desktop c s; sleep 0.5; stop_beat "$DID"; sleep 1.5');
  assert.ok(beats(r.log) <= 4, r.log); // about 1.9 s at 0.2 s would be 9 beats
});

test('join_call fails unless the bot reports in-call', () => {
  const env = { VERIFY_MEET_LINK: 'https://meet.google.com/x', VERIFY_JOIN_WAIT: '6' };
  const refused = bash('join_call abc; echo "rc=$? err=$CALLERR"', { node: 'echo call-refused-404 >&2; exit 1', env });
  assert.match(refused.out, /rc=1 err=no in-call state.*call-refused-404/);
  const joined = bash('join_call abc; echo "rc=$?"; kill "${CALLPIDS[@]}"', { node: 'echo \'{"type":"state","state":"in-call"}\'; sleep 5', env });
  assert.match(joined.out, /rc=0/);
});

test('pod_env carries the desktop configuration and only the settings that are set', () => {
  const r = bash('pod_env "a@x,b@x"; printf "%s\\n" "${POD_ENV[@]}"', {
    env: { RUNNER_URL: 'https://127.0.0.1:8443', RFACTORY_APPROVERS: 'a@x', VERIFY_BRAIN_RECORD: '/tmp/rec' } });
  const lines = r.out.split('\n');
  for (const want of ['RFACTORY_ALLOWED_EMAILS=a@x,b@x', 'RFACTORY_DESKTOP=1', 'RFACTORY_RUNNER_URL=https://127.0.0.1:8443', 'RFACTORY_APPROVERS=a@x', 'RFACTORY_BRAIN_RECORD=/tmp/rec']) assert.ok(lines.includes(want), want);
  assert.ok(!lines.some((l) => l.startsWith('RFACTORY_ADMINS') || l.startsWith('RFACTORY_WRITES')));
});

test('the scripts use the current protocol and outcomes', () => {
  const handover = read('handover.sh');
  assert.match(handover, /type:"desktop_click",target:\$t,hosts:\[\$h\]/); // a click without hosts fails closed
  assert.match(handover, /trap_page redirect \/redirect '' refused/); // a redirect to B is refused, not loaded
  assert.ok(!/= not-found \]; then pass handover-revoked/.test(handover)); // a confirmed cancel keeps the VM
  assert.match(read('liveview.sh'), /"type":"desktop_screenshot","hosts":\[\]/);
  assert.match(read('liveview.sh'), /pod_up "\$new_list"/);
  assert.match(read('liveview.sh'), /pod_up "\$VERIFY_ALLOWED_EMAILS"/);
  const share = read('share.sh');
  assert.ok(share.indexOf('join_call "$D"') < share.indexOf('start_shared "$D"'));
  assert.equal((share.match(/new_desktop /g) || []).length, (share.match(/join_call "\$[ADE]"/g) || []).length); // every VM joins the call
  assert.ok(!/^NO_BEAT=/m.test(read('lifecycle.sh'))); // every desktop keeps its server heartbeat until its case disturbs it
  const secrets = read('secrets.sh');
  assert.match(secrets, /grant "\$D" 10 '\[[^']*\]' "\$VERIFY_LOGIN_PROFILE"/);
  assert.ok(secrets.indexOf('not filled') < secrets.indexOf('grep -qFf'));
});

// k12: the scripts' checks, from the plan's k10b list and k14 table. Each name must be printed by exactly one script.
const CHECKS = {
  'net.sh': ['net-startup-filtered', 'net-protected-blocked', 'net-samenode-pod-unreachable', 'net-antispoof-ip', 'net-antispoof-mac', 'net-media-reachable',
    'net-proxy-with-token', 'net-guard-killed-cuts-flow', 'net-share-cut-5s', 'net-guard-restart-keeps-deadline', 'net-proxy-protected-resolution',
    'net-proxy-sni-mismatch', 'net-proxy-missing-token', 'net-no-guest-marker-on-nodes'],
  'lifecycle.sh': ['lifecycle-call-end', 'lifecycle-worker-heartbeat', 'lifecycle-server-heartbeat', 'lifecycle-idle', 'lifecycle-runtime-limit',
    'lifecycle-runner-killed', 'lifecycle-runner-restart', 'lifecycle-reaper-alone', 'lifecycle-manual-vmi-delete', 'lifecycle-nothing-left'],
  'capacity.sh': ['capacity-fourth-create', 'capacity-quota-refuses', 'capacity-race', 'capacity-rate-20mbit', 'capacity-egress-quota', 'capacity-startup-time',
    'capacity-runner-quota-destroy', 'capacity-share-cutoff'],
  'profiles.sh': ['profiles-other-scope-refused', 'profiles-first-attach-formats', 'profiles-second-attach-refused', 'profiles-host-ciphertext',
    'profiles-wiped-header-fails-closed', 'profiles-delete-destroys-desktop', 'profiles-expire-destroys-desktop', 'profiles-rollback-keeps-data'],
  'liveview.sh': ['liveview-non-member-refused', 'liveview-other-scope-refused', 'liveview-novnc-frame', 'liveview-keyevent-closes', 'liveview-second-viewer-409',
    'liveview-revoke-5s'],
};

test('every k10b and k14 check name is printed by exactly one script, the one that owns it', () => {
  const scripts = fs.readdirSync(__dirname).filter((f) => f.endsWith('.sh') && f !== 'lib.sh');
  for (const [owner, names] of Object.entries(CHECKS)) {
    for (const name of names) {
      const printing = scripts.filter((f) => new RegExp(`\\b(pass|fail|case_hold|owner_confirm)\\s+"?${name}\\b`).test(read(f)));
      assert.deepEqual(printing, [owner], `${name} printed by ${printing.join(', ') || 'no script'}`);
    }
  }
});

test('no verification script still uses the host layer', () => {
  for (const f of fs.readdirSync(__dirname).filter((n) => n.endsWith('.sh'))) {
    assert.ok(!/vsock|wait_probe|probe_conn|unit_present|frame_b64|RUN_DIR|systemctl|microvm\.declaredRunner/.test(read(f).replace(/^\s*#.*$/gm, '')), f);
  }
  assert.ok(!fs.existsSync(path.join(__dirname, 'channel.sh'))); // its vsock-port checks have no cluster meaning
});

test('every kubectl call goes through kc, pinned to the factory context and rfactory-desktops', () => {
  const lib = read('lib.sh');
  assert.match(lib, /kc\(\) \{ kubectl --context "\$KCTX" --namespace "\$NS" "\$@"; \}/);
  for (const f of fs.readdirSync(__dirname).filter((n) => n.endsWith('.sh'))) {
    for (const line of read(f).replace(/^\s*#.*$/gm, '').split('\n')) {
      if (!/(?:^|[;|&(]|\$\()\s*kubectl\s/.test(line)) continue;
      assert.match(line, /--context "\$KCTX"/, `${f}: ${line}`);
      if (!line.startsWith('kc()')) assert.ok(!/\s(-n|--namespace)[ =]/.test(line), `${f}: ${line}`);
    }
  }
});

const probe = require('./probe');
const { parseHello } = require('../proxy/proxy');
const INPUT = { podName: 'rfverify-ab-a1', podUID: '11111111-2222-3333-4444-555555555555', podIP: '10.42.1.5', token: 'a'.repeat(64), runnerIP: '10.43.250.10',
  proxyIP: '10.43.250.11', proxyPort: 3128, names: ['meet.google.com'], alwaysProtected: ['192.168.1.0/24'], platform: 'meet', scope: 'verify-scope' };

test('probe manifests: owned by the pod, selected by its uid label, carrying the token', () => {
  const [policy, proxyEntry, guardEntry] = probe.manifests(INPUT).items;
  for (const item of [policy, proxyEntry, guardEntry]) assert.deepEqual(item.metadata.ownerReferences, [{ apiVersion: 'v1', kind: 'Pod', name: 'rfverify-ab-a1', uid: INPUT.podUID }]);
  assert.deepEqual(policy.spec.podSelector, { matchLabels: { 'rfactory.io/verify-uid': INPUT.podUID } });
  assert.equal(JSON.parse(proxyEntry.data.entry).token, 'a'.repeat(64));
  assert.equal(guardEntry.metadata.name, `rfdesk-${INPUT.podUID}-guard`);
  assert.throws(() => probe.manifests({ ...INPUT, token: '' }), /invalid token/);
});

test('probe clienthello carries the SNI the proxy parses, and media gives addresses inside the pinned ranges', () => {
  assert.equal(parseHello(probe.clienthello('meet.google.com')), 'meet.google.com');
  assert.equal(parseHello(probe.clienthello('evil.example')), 'evil.example');
  assert.deepEqual(probe.media('meet').slice(0, 2), ['74.125.250.1', '142.250.82.1']);
});

test('lib.sh desk_leftovers says unreadable when kubectl fails, so an unreachable cluster is never "gone"', () => {
  const r = bash('kubectl() { return 1; }; desk_leftovers abc; desk_gone abc; echo "gone=$?"');
  assert.match(r.out, /unreadable/);
  assert.match(r.out, /gone=1/);
});

test('mk_probe names a pod the way Kubernetes and the policy generator accept, whatever the tag case', () => {
  const f = path.join(os.tmpdir(), `mkprobe-${process.pid}.json`);
  const r = bash(`kubectl() { echo; }; kc() { cat > "${f}"; return 1; }; mk_probe A1 node-x '[]'`, { env: { VERIFY_PROBE_IMAGE: 'img' } });
  const name = JSON.parse(fs.readFileSync(f, 'utf8')).metadata.name;
  fs.rmSync(f);
  assert.match(name, /^rfverify-[0-9a-f]{8}-a1$/, r.err);
  assert.doesNotThrow(() => probe.manifests({ ...INPUT, podName: name }));
  assert.throws(() => probe.manifests({ ...INPUT, podName: 'rfverify-0a1b2c3d-A1' }), /invalid desktop identity/);
});

test('mk_probe refuses a node with the desktops taint, and passes an untainted one', () => {
  const run = keys => bash(`kubectl() { echo '${keys}'; }; KCTX=x; kc() { return 1; }; mk_probe A1 n '[]'`, { env: { VERIFY_PROBE_IMAGE: 'img' } });
  assert.match(run('foo rfactory.io/desktops').err, /has the rfactory.io\/desktops taint/);
  assert.doesNotMatch(run('foo').err, /taint/);
  assert.match(read('net.sh'), /probe_node_ok "\$1" \|\| die/);
});

test('net.sh: target pods are named by the whole node, probes run on the agent only, spoof checks read the node', () => {
  const net = read('net.sh').replace(/^\s*#.*$/gm, '');
  assert.match(net, /n=rfverify-\$RUNID-t-\$1 /); // not ${1##*-}, which is 0 on both nodes
  assert.ok(!/\bS1\b/.test(net)); // a role=desktop pod cannot be scheduled beside the runner and the proxy
  assert.match(net, /nf_conntrack/);
  assert.match(net, /bridge fdb show br cni0/);
});

test('lifecycle.sh keeps the runtime-limit desktop in use and passes only at the limit; heartbeats stop at the disturbance', () => {
  const life = read('lifecycle.sh').replace(/^\s*#.*$/gm, '');
  assert.match(life, /desktop_screenshot/);
  assert.match(life, /\$age" -ge "\$\{VERIFY_RUNTIME_MAX:-10800\}"/);
  assert.ok(life.indexOf('MAX_T0=$SECONDS; fresh max') >= 0);
  for (const at of ['kc delete pod "$runner"', 'kc rollout restart', 'node_exec "$rnode"']) {
    assert.match(life.slice(life.lastIndexOf('\n', life.indexOf(at) - 1) - 40, life.indexOf(at)), /stop_beat "\$id"/, at);
  }
});

test('profiles.sh keeps the expiring profile\'s desktop in use', () => {
  assert.match(read('profiles.sh'), /act "\$D4" '\{"type":"desktop_screenshot"/);
});

test('liveview.sh bounds the second-viewer check with a timeout', () => {
  assert.match(read('liveview.sh'), /second=\$\(timeout 6 node "\$LV" vnc/);
});

function fixtureDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-signin-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

for (const origin of ['', 'http://rfactory.example.test', 'https://example.test/./']) {
  test('callevents validates origin before fetch: ' + (origin || 'default'), (t) => {
    const dir = fixtureDir(t);
    const fake = path.join(dir, 'fetch.js');
    fs.writeFileSync(fake, "global.fetch = async url => { console.log(url); throw Error('recorded fetch'); };");
    const r = spawnSync(process.execPath, ['-r', fake, path.join(__dirname, 'callevents.js'), 'p1'], {
      env: { HOME: dir, VERIFY_APPROVER_COOKIE: 'c=1', ...(origin && { VERIFY_SERVER_URL: origin }) }, encoding: 'utf8',
    });
    assert.equal(r.status, 2);
    assert.equal(r.stdout.trim(), origin ? '' : 'https://rfactory.freundcloud.org.uk/api/call/events?project=p1');
  });
}

for (const [name, separator] of [['CR', '\r'], ['LF', '\n']]) {
  test('callevents rejects cookie ' + name + ' before fetch', t => {
    const dir = fixtureDir(t);
    const fake = path.join(dir, 'fetch.js');
    fs.writeFileSync(fake, "global.fetch = () => { console.log('fetch called'); throw Error('fake'); };");
    const r = spawnSync(process.execPath, ['-r', fake, path.join(__dirname, 'callevents.js'), 'p1'], {
      env: { HOME: dir, VERIFY_SERVER_URL: 'http://localhost:4180', VERIFY_APPROVER_COOKIE: 'c=dummy' + separator + 'x' },
      encoding: 'utf8',
    });
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /invalid approver cookie/);
    assert.doesNotMatch(r.stderr, /dummy/);
  });
}

test('liveview loads without CLI startup', () => {
  const r = spawnSync(process.execPath, ['-e', "require('./liveview')"], { cwd: __dirname });
  assert.equal(r.status, 0);
});

test('page installs each cookie chunk before navigation', (t) => {
  const dir = fixtureDir(t);
  const pkg = path.join(dir, 'node_modules/playwright-core');
  fs.mkdirSync(pkg, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'liveview.js'), path.join(dir, 'liveview.js'));
  if (fs.existsSync(path.join(__dirname, 'origin.js'))) fs.copyFileSync(path.join(__dirname, 'origin.js'), path.join(dir, 'origin.js'));
  fs.writeFileSync(path.join(pkg, 'index.js'), `exports.chromium = { launch: async () => ({
    close() {}, newContext: async () => ({
      route() {}, routeWebSocket() {}, addInitScript() {},
      addCookies(cookies) { console.log(JSON.stringify(cookies)); },
      newPage: async () => ({ goto() { console.log('goto'); }, waitForFunction() {} })
    })
  }) }`);
  const url = 'https://example.test/desktop.html?desktop_id=d1';
  const r = spawnSync(process.execPath, ['liveview.js', 'page', url], { cwd: dir,
    env: { HOME: dir, LV_COOKIE: '_oauth2_proxy_0=a==; _oauth2_proxy_1=b==' }, encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.deepEqual(r.stdout.trim().split('\n'), [JSON.stringify([
    { name: '_oauth2_proxy_0', value: 'a==', url }, { name: '_oauth2_proxy_1', value: 'b==', url },
  ]), 'goto', 'frame']);
});

function guardRun(t, script, vars) {
  const dir = fixtureDir(t);
  const verify = path.join(dir, 'desktop/verify');
  fs.mkdirSync(verify, { recursive: true });
  fs.mkdirSync(path.join(dir, 'deploy'));
  for (const file of [script + '.sh', 'origin.js', 'lib.sh']) fs.copyFileSync(path.join(__dirname, file), path.join(verify, file));
  for (const cmd of ['curl', 'kubectl', 'nix', 'nix-store', 'podman', 'docker', 'deploy/source-guard.sh']) {
    fs.writeFileSync(path.join(dir, cmd), '#!/bin/sh\nbasename "$0" >> "$HOME/calls"\nexit 97\n', { mode: 0o755 });
  }
  const env = { HOME: dir, TMPDIR: dir, PATH: dir + ':' + process.env.PATH };
  for (const key of ['CERT', 'KEY', 'CA', 'APPROVER_COOKIE', 'FIXTURE_URL', 'FIXTURE_CTL', 'OTHER_SCOPE', 'MEET_LINK']) env['VERIFY_' + key] = 'dummy';
  const r = spawnSync('bash', [path.join(verify, script + '.sh')], { env: { ...env, ...vars }, encoding: 'utf8', timeout: 3000 });
  assert.equal(r.status, 1, r.stderr);
  assert.equal(fs.existsSync(path.join(dir, 'calls')) ? fs.readFileSync(path.join(dir, 'calls'), 'utf8') : '', '');
  return r.stdout + r.stderr;
}

for (const script of ['liveview', 'secrets', 'e2e', 'handover', 'profiles', 'share']) {
  test(script + ' enforces loopback before side effects', t => {
    assert.match(guardRun(t, script, { VERIFY_SERVER_URL: 'https://rfactory.example.test' }), /VERIFY_SERVER_URL.*loopback/);
    assert.match(guardRun(t, script, {}), /set VERIFY_SERVER_URL/);
  });
}

for (const code of [200, 302, 401, 403, 404, 500]) {
  test('web returns HTTP status ' + code, t => {
    const dir = fixtureDir(t);
    fs.writeFileSync(path.join(dir, 'curl'), `#!/bin/sh
printf '%s\\n' "$@" > "$HOME/args"
cat > "$HOME/header"
echo ${code}
`, { mode: 0o755 });
    const r = spawnSync('bash', ['-c', '. "$1"; curl() { "$HOME/curl" "$@"; }; web GET /api/config', '_', LIB], {
      env: { HOME: dir, PATH: dir + ':' + process.env.PATH, VERIFY_SERVER_URL: 'http://localhost', WEB_COOKIE: 'c=dummy' },
    });
    assert.equal(r.status, code === 200 ? 0 : 22);
    const args = fs.readFileSync(path.join(dir, 'args'), 'utf8').trim().split('\n');
    assert.equal(args[0], '-q');
    assert.ok(args.includes('--globoff') && !args.includes('-L') && !args.join('').includes('dummy'));
    assert.equal(fs.readFileSync(path.join(dir, 'header'), 'utf8'), 'cookie: c=dummy\n');
  });
}

test('shell and Node agree on canonical and invalid origins', () => {
  const { parseOrigin, DEFAULT_CLUSTER_ORIGIN } = require('./origin');
  const bad = ['', ' https://host', 'https://ho st', 'https://host\r', 'https://host\n', 'https://ho\x01st',
    'https://host\\', 'https://host?', 'https://host#x', 'https://a@host', 'https://h{a,b}', 'https://[a-z]',
    'ftp://host', '//host', 'https://host/foo', 'https://host/./', 'https://host//', 'https://host:', 'https://host:65536',
    'https://host:0', 'https://host:abc', 'http://rfactory.freundcloud.org.uk'];
  for (const host of ['127.1', '0177.0.0.1', '0x7f000001', '2130706433', '[::ffff:127.0.0.1]', '127.0.0.2']) {
    for (const scheme of ['http', 'https']) bad.push(scheme + '://' + host + ':4180');
  }
  const good = [DEFAULT_CLUSTER_ORIGIN, DEFAULT_CLUSTER_ORIGIN + '/', 'http://127.0.0.1:4180', 'http://localhost:4180',
    'http://[::1]:4180', 'https://EXAMPLE.test:443/'];
  for (const raw of [...bad, ...good]) {
    const r = spawnSync('bash', ['-c', '. "$1"; verify_origin -- "$2"', '_', LIB, raw], { encoding: 'utf8' });
    if (bad.includes(raw)) {
      assert.throws(() => parseOrigin(raw), Error, raw);
      assert.equal(r.status, 2, raw);
    } else {
      assert.equal(r.status, 0, r.stderr);
      assert.equal(r.stdout.trim(), parseOrigin(raw));
      assert.equal(parseOrigin(raw), new URL(raw).origin);
    }
  }
  for (const value of [null, undefined, 42]) assert.throws(() => parseOrigin(value));
});

test('validates optional pod URL, explicit readiness URL and cookie before commands', t => {
  const local = 'http://127.0.0.1:4180';
  assert.match(guardRun(t, 'e2e', { VERIFY_SERVER_URL: local, VERIFY_POD_SERVER_URL: 'https://pod.example.test' }), /VERIFY_POD_SERVER_URL.*loopback/);
  assert.match(guardRun(t, 'readiness', {}), /set VERIFY_SERVER_URL/);
  assert.match(guardRun(t, 'readiness', { VERIFY_SERVER_URL: local + '/./' }), /invalid VERIFY_SERVER_URL/);
  for (const cookie of ['a=\rb', 'a=\nb']) {
    assert.match(guardRun(t, 'e2e', { VERIFY_SERVER_URL: local, VERIFY_APPROVER_COOKIE: cookie }), /invalid VERIFY_APPROVER_COOKIE/);
  }
});

test('page helper binds parsed chunks to the target before goto', async () => {
  const { parseCookies } = require('./origin');
  const { runPage } = require('./liveview');
  const url = 'https://rfactory.freundcloud.org.uk/desktop.html?desktop_id=d1';
  for (const bad of ['bad', '=v', 'a=b\rc', 'a=b\nc', 'a=b\0']) assert.throws(() => parseCookies(bad, url));
  const events = [];
  const chromium = { launch: async () => ({ close() {}, newContext: async () => ({
    route() {}, routeWebSocket() {}, addInitScript() {},
    addCookies: entries => events.push(entries),
    newPage: async () => ({ goto: target => events.push(target), waitForFunction() {} }),
  }) }) };
  await runPage(url, { cookie: '_oauth2_proxy_0=sentinel-chunk-0==; _oauth2_proxy_1=sentinel-chunk-1==', chromium });
  assert.deepEqual(events, [[0, 1].map(i => ({ name: '_oauth2_proxy_' + i, value: 'sentinel-chunk-' + i + '==', url })), url]);
});

test('page confines requests, redirect responses and sockets to the checked port', async () => {
  const { runPage } = require('./liveview');
  const origin = 'http://127.0.0.1:4180';
  const other = 'http://127.0.0.1:4181';
  const events = [];
  let requestHandler, socketHandler;
  const context = {
    addCookies() {},
    addInitScript() {},
    route(pattern, handler) { requestHandler = handler; },
    routeWebSocket(pattern, handler) { socketHandler = handler; },
    newPage: async () => ({
      async goto() {
        for (const [target, redirect] of [[origin, false], [other, false], [origin, true]]) {
          await requestHandler({
            request: () => ({ url: () => target + '/resource' }),
            async fetch(opts) {
              events.push(['fetch', target, opts.maxRedirects]);
              return { status: () => redirect ? 302 : 200, headers: () => redirect ? { location: other } : {}, dispose() {} };
            },
            fulfill: () => events.push('delivered'), abort: () => events.push('aborted'),
          });
        }
        for (const target of [origin, other]) {
          await socketHandler({ url: () => target.replace('http:', 'ws:') + '/ws',
            connectToServer: () => events.push('connected'), close: () => events.push('closed') });
        }
      },
      waitForFunction() {},
    }),
  };
  const chromium = { launch: async () => ({ close() {}, newContext: async options => {
    events.push(options?.serviceWorkers);
    return context;
  } }) };
  await runPage(origin + '/desktop.html', { cookie: 'c=dummy', chromium });
  assert.deepEqual(events, ['block', ['fetch', origin, 0], 'delivered', 'aborted', ['fetch', origin, 0], 'aborted', 'connected', 'closed']);
});

test('page prevents dedicated and shared workers from starting before navigation scripts', async () => {
  const vm = require('node:vm');
  const { runPage } = require('./liveview');
  const sockets = [];
  class FakeWorker { constructor() { sockets.push('ws://127.0.0.1:4181'); } }
  const realm = vm.createContext({ Worker: FakeWorker, SharedWorker: FakeWorker });
  const results = [];
  const context = {
    route() {}, routeWebSocket() {}, addCookies() {},
    addInitScript(script) { vm.runInContext('(' + script.toString() + ')()', realm); },
    newPage: async () => ({
      goto() {
        for (const name of ['Worker', 'SharedWorker']) {
          results.push(vm.runInContext(`try { new ${name}('worker.js'); 'started' } catch (err) { err.name }`, realm));
        }
      },
      waitForFunction() {},
    }),
  };
  const chromium = { launch: async () => ({ close() {}, newContext: async () => context }) };
  await runPage('http://127.0.0.1:4180/desktop.html', { cookie: 'c=dummy', chromium });
  assert.deepEqual(sockets, []);
  assert.deepEqual(results, ['TypeError', 'TypeError']);
});

async function localOrigin(t, handler) {
  const server = http.createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

for (const client of ['callevents', 'liveview']) {
  test(client + ' bypasses the recording proxy for loopback', async t => {
    let proxied = 0, received = 0;
    const proxy = require('node:net').createServer(socket => { proxied++; socket.destroy(); });
    await new Promise(resolve => proxy.listen(0, '127.0.0.1', resolve));
    t.after(() => new Promise(resolve => proxy.close(resolve)));
    const origin = await localOrigin(t, (req, res) => {
      if (req.headers.cookie === 'c=dummy') received++;
      res.writeHead(200, SSE);
      res.end('data: {"type":"idle"}\n\n');
    });
    const args = client === 'callevents' ? ['p1'] : ['key', origin.replace('http:', 'ws:') + '/socket'];
    const modes = [{ env: { NODE_USE_ENV_PROXY: '1' } }];
    if (process.allowedNodeEnvironmentFlags.has('--use-env-proxy')) {
      modes.push({ flags: ['--use-env-proxy'] }, { env: { NODE_OPTIONS: '--use-env-proxy' } });
    }
    const dir = fixtureDir(t);
    // Proxying can also come from a config file, which leaves no flag or variable to detect.
    const config = path.join(dir, 'node.config.json');
    fs.writeFileSync(config, JSON.stringify({ nodeOptions: { 'use-env-proxy': true } }));
    if (require('node:child_process').spawnSync(process.execPath, ['--experimental-config-file=' + config, '-e', '']).status === 0) {
      modes.push({ flags: ['--experimental-config-file=' + config] }, {});
    }
    const noDispatcher = path.join(dir, 'no-dispatcher.js');
    fs.writeFileSync(noDispatcher, "require('node:http').setGlobalProxyFromEnv = undefined;");
    const env = { HTTP_PROXY: 'http://127.0.0.1:' + proxy.address().port, HOME: dir,
      VERIFY_SERVER_URL: origin, VERIFY_APPROVER_COOKIE: 'c=dummy', LV_COOKIE: 'c=dummy' };
    for (const mode of modes) {
      const cli = [...(mode.flags || []), path.join(__dirname, client + '.js'), ...args];
      const run = flags => runCommand(process.execPath, [...flags, ...cli], { ...env, ...mode.env });
      if (typeof http.setGlobalProxyFromEnv === 'function') {
        const direct = await run([]);
        assert.equal(proxied, 0);
        assert.equal(received, 1);
        // The fake answers with idle SSE and declines WebSocket upgrades.
        assert.equal(direct.status, client === 'callevents' ? 3 : 1);
        received = 0;
      }
      const refused = await run(['--require', noDispatcher]);
      assert.equal(proxied, 0);
      assert.equal(received, 0);
      assert.equal(refused.status, 2);
      // Node prints its own ExperimentalWarning for the config-file flag; compare only our output.
      const ours = refused.err.split('\n').filter(line => line && !/^\((?:node:\d+|Use `node)/.test(line));
      assert.deepEqual(ours, ['loopback connection refused in env-proxy mode']);
    }
  });
}

const runShell = (args, env) => runCommand('bash', args, env);

async function runCommand(command, args, env) {
  const child = spawn(command, args, { env: { PATH: process.env.PATH, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = '';
  child.stdout.on('data', c => { out += c; });
  child.stderr.on('data', c => { err += c; });
  const status = await new Promise((resolve, reject) => { child.on('error', reject); child.on('close', resolve); });
  return { status, out, err };
}

test('signin defaults to the cluster through a recording curl', async t => {
  const dir = fixtureDir(t);
  // Bind the fake inside the shell so even an unexpected URL cannot reach a network client.
  const fake = path.join(dir, 'fake.sh');
  fs.writeFileSync(fake, `curl() {
    for arg in "$@"; do [ "$arg" != --noproxy ] || return 99; done
    printf '%s\\n' "\${!#}" > "$HOME/target"
    cat >/dev/null
    while [ "$1" != -o ]; do shift; done
    echo '{"commit":"abc","projects":false}' > "$2"
    printf 200
  }`);
  const r = await runShell([path.join(__dirname, 'signin.sh')], { HOME: dir, BASH_ENV: fake, VERIFY_APPROVER_COOKIE: 'dummy=1' });
  assert.equal(r.status, 0, r.out + r.err);
  assert.equal(fs.readFileSync(path.join(dir, 'target'), 'utf8').trim(), 'https://rfactory.freundcloud.org.uk/api/config');
});

test('signin validates status and a single config, grant uses the checked origin and JSON body', async t => {
  const dir = fixtureDir(t);
  const valid = '{"commit":"abc","projects":true}';
  const cookie = 'c=sentinel-cookie';
  fs.writeFileSync(path.join(dir, '.curlrc'), 'location\nverbose\n');
  let diverted = 0;
  const other = await localOrigin(t, (req, res) => { diverted++; res.end(); });
  const requests = [];
  let code, reply;
  const local = await localOrigin(t, async (req, res) => {
    let body = '';
    for await (const c of req) body += c;
    requests.push([req.method, req.url, req.headers.origin, req.headers.cookie, body]);
    res.writeHead(code, { location: other, 'x-secret-header': 'sentinel-response' });
    res.end(reply);
  });
  const env = { HOME: dir, CURL_HOME: dir, WEB_BASE: other, VERIFY_SERVER_URL: local + '/', VERIFY_APPROVER_COOKIE: cookie };
  for (const [status, body, projects] of [[200, valid, true], [200, valid.replace('true', 'false'), false],
    [200, valid + valid], [200, '{"projects":true}'], [200, '{"commit":"abc"}'], [200, valid.replace('"abc"', '0')],
    [200, valid.replace('true', '"true"')], [201, valid], [302, valid], [401, valid], [500, valid],
    [200, '{"error":"forbidden"}'], [200, valid.replace('{', '{"error":null,')], [200, ''], [200, 'not-json']]) {
    code = status; reply = body;
    const r = await runShell([path.join(__dirname, 'signin.sh')], env);
    assert.equal(r.status, projects === undefined ? 1 : 0, r.out);
    if (projects === undefined) assert.match(r.out, new RegExp('FAIL signin-config: HTTP ' + status));
    else assert.equal(r.out.trim(), 'PASS signin-config (HTTP 200; projects=' + projects + ')');
    assert.doesNotMatch(r.out + r.err, /sentinel|x-secret-header|< HTTP/i);
    assert.deepEqual(requests.pop(), ['GET', '/api/config', local, cookie, '']);
  }
  code = 200; reply = '{}';
  const grant = await runShell(['-c', '. "$1"; grant d1 5 \'["open"]\'', '_', LIB], { ...env, VERIFY_FIXTURE_URL: 'fixture' });
  assert.equal(grant.status, 0);
  assert.deepEqual(requests.pop(), ['POST', '/api/desktop/d1/handover', local, cookie, '{"minutes":5,"actions":["open"],"hosts":["fixture"]}']);
  for (const bad of ['', 'bad\rcookie', 'bad\ncookie']) {
    const r = await runShell(['-c', '. "$1"; web GET /api/config', '_', LIB], { ...env, WEB_COOKIE: bad });
    assert.equal(r.status, 2);
  }
  assert.equal(requests.length, 0);
  assert.equal(diverted, 0);
});

test('loopback web and both E2E streams bypass proxies and ignore redirect and verbose curlrc', async t => {
  const dir = fixtureDir(t);
  fs.writeFileSync(path.join(dir, '.curlrc'), 'location\nverbose\n');
  let proxied = 0;
  const proxy = await localOrigin(t, (req, res) => { proxied++; res.end(); });
  const proxies = { http_proxy: proxy, https_proxy: proxy, ALL_PROXY: proxy, no_proxy: '', NO_PROXY: '' };
  let redirected = 0, hits = 0;
  const other = await localOrigin(t, (req, res) => { redirected++; res.end(); });
  const local = await localOrigin(t, (req, res) => {
    hits++;
    if (req.url === '/web') { res.end(); return; }
    assert.equal(req.url, '/api/call/events');
    assert.equal(req.headers.cookie, 'c=sentinel-cookie');
    res.writeHead(302, { location: other }); res.end();
  });
  const web = await runShell(['-c', '. "$1"; web GET /web', '_', LIB], { ...proxies, HOME: dir,
    VERIFY_SERVER_URL: local, WEB_COOKIE: 'c=sentinel-cookie' });
  assert.equal(web.status, 0);
  // Execute each actual pipeline in isolation, recording stderr inside curl's caller redirection.
  const lines = read('e2e.sh').split('\n').filter(line => line.includes('| curl ') && line.includes('/api/call/events'));
  assert.equal(lines.length, 2);
  for (const line of lines) {
    const r = await runShell(['-c', `curl() {
      echo "$1" > "$HOME/first"
      command curl "$@" 2>"$HOME/diagnostics"
    }
    ${line}
    wait $!`], { ...proxies, HOME: dir, CURL_HOME: dir, VERIFY_SERVER_URL: local, base: local, EV: dir + '/out', ev: dir + '/out',
      VERIFY_APPROVER_COOKIE: 'c=sentinel-cookie' });
    assert.equal(r.status, 0);
    assert.equal(fs.readFileSync(path.join(dir, 'first'), 'utf8').trim(), '-q');
    assert.equal(fs.readFileSync(path.join(dir, 'diagnostics'), 'utf8'), '');
  }
  assert.equal(proxied, 0);
  assert.equal(hits, 3);
  assert.equal(redirected, 0);
});

// #57 demo scenario
const demoEnv = { VERIFY_SCENARIO: 'demo' };
const decisionsOf = result => result.log.filter(line => /^POST \/api\/(shares|actions)\//.test(line));
// #187: VERIFY_KEEP gets the share.png of each guest that was read
function keptShares(options) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'standup-keep-'));
  const keep = path.join(temp, 'keep');
  try {
    const result = standup({ ...options, env: { ...demoEnv, ...options?.env, VERIFY_KEEP: keep } });
    const shares = fs.existsSync(keep) ? fs.readdirSync(keep).filter(file => file.endsWith('-share.png')) : [];
    return { ...result, shares };
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}
const stopCall = 'POST /api/shares/stop?project=dummy-project {"id":"share-1"}';

test('standup demo fails share-visible when no screenshot shows the board', () => {
  const result = keptShares({ screen: 'You are presenting', env: { VERIFY_SHARE_WAIT: '0' } });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /^FAIL standup-share-visible: no guest screenshot showed the board$/m);
  assert.ok(result.shares.includes('p1-share.png'));
  assert.ok(decisionsOf(result).includes(stopCall));
});

test('standup demo without tesseract reports share-visible NOT CHECKED', () => {
  const result = standup({ env: demoEnv, noOcr: true });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^NOT CHECKED standup-share-visible: tesseract and magick are needed/m);
  assert.ok(decisionsOf(result).includes(stopCall));
});

test('standup demo approves and stops the share and rejects the card by default', () => {
  const result = keptShares();
  assert.deepEqual(result.shares, ['p1-share.png']);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.deepEqual(decisionsOf(result), [
    `POST /api/shares/share-1/approve?project=dummy-project {"hash":"${'a'.repeat(64)}"}`,
    'POST /api/shares/stop?project=dummy-project {"id":"share-1"}',
    `POST /api/shares/share-2/approve?project=dummy-project {"hash":"${'a'.repeat(64)}"}`,
    'POST /api/shares/stop?project=dummy-project {"id":"share-2"}',
    `POST /api/actions/act-1/reject?project=dummy-project {"hash":"${'b'.repeat(64)}"}`]);
  assert.ok(result.log.includes('GET /api/actions?project=dummy-project '));
  for (const line of ['PASS standup-share-started', 'PASS standup-share-stopped', 'PASS standup-issues-proposed',
    'PASS standup-issues-started', 'PASS standup-issues-stopped', 'PASS standup-card-decided', 'PASS standup-decision',
    'PASS standup-share-visible', 'PASS standup-unexpected', 'NOT CHECKED standup-card-created: card creation is off; set VERIFY_STANDUP_CREATE_CARD=1 on a disposable project']) {
    assert.match(result.stdout, new RegExp(`^${line.replace(/[.;=]/g, '\\$&')}$`, 'm'));
  }
  assert.ok(result.log.includes(standupDiscard));
  assert.equal(result.workLeft, false);
});

test('standup demo approves the card only behind the double key', () => {
  const gated = standup({ env: { ...demoEnv, VERIFY_STANDUP_CREATE_CARD: '1', VERIFY_STANDUP_DISPOSABLE_PROJECT: 'dummy-project' } });
  assert.equal(gated.status, 0, gated.stdout + gated.stderr);
  assert.ok(decisionsOf(gated).some(line => line.startsWith('POST /api/actions/act-1/approve?')));
  assert.match(gated.stdout, /^standup-card-key TST-9$/m);
  assert.ok(decisionsOf(gated).some(line => line.startsWith('POST /api/actions/act-2/approve?')), decisionsOf(gated).join('\n'));
  assert.match(gated.stdout, /^PASS standup-card-cleanup$/m);
  const stuck = standup({ env: { ...demoEnv, VERIFY_STANDUP_CREATE_CARD: '1', VERIFY_STANDUP_DISPOSABLE_PROJECT: 'dummy-project' },
    decisionFail: 'act-2/approve' });
  assert.equal(stuck.status, 1, stuck.stdout + stuck.stderr);
  assert.match(stuck.stdout, /^FAIL standup-card-cleanup: delete TST-9 in CFactory$/m);
  for (const env of [{ ...demoEnv, VERIFY_STANDUP_CREATE_CARD: '1' },
    { ...demoEnv, VERIFY_STANDUP_CREATE_CARD: '1', VERIFY_STANDUP_DISPOSABLE_PROJECT: 'real-project' },
    { VERIFY_STANDUP_CREATE_CARD: '1', VERIFY_STANDUP_DISPOSABLE_PROJECT: 'dummy-project' }]) {
    const refused = standup({ env });
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr + refused.stdout, /VERIFY_STANDUP_CREATE_CARD needs/);
    assert.ok(!refused.log.some(line => line.startsWith('POST ')), refused.log.join('\n'));
  }
});

test('standup refuses an unknown scenario and keeps the default scenario free of demo requests', () => {
  const bad = standup({ env: { VERIFY_SCENARIO: 'other' } });
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr + bad.stdout, /invalid VERIFY_SCENARIO/);
  assert.equal(bad.log.length, 0);
  const repo = standup({ env: { VERIFY_STANDUP_CARD_REPO: 'web\tapp' } });
  assert.notEqual(repo.status, 0);
  assert.match(repo.stderr + repo.stdout, /invalid VERIFY_STANDUP_CARD_REPO/);
  assert.equal(repo.log.length, 0);
  const plain = standup();
  assert.ok(!plain.log.some(line => /\/api\/(actions|shares)/.test(line)), plain.log.join('\n'));
});

test('standup demo with changes off sends no card decision and reports NOT CHECKED', () => {
  const result = standup({ env: demoEnv, actionsOff: true });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(!decisionsOf(result).some(line => line.startsWith('POST /api/actions/')));
  assert.match(result.stdout, /^NOT CHECKED standup-card-proposed: changes are turned off on this deployment$/m);
  assert.match(result.stdout, /^PASS standup-card-answered$/m);
});

test('standup demo stops at a failed decision call and still cleans up', () => {
  const result = standup({ env: demoEnv, decisionFail: '/approve' });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /^FAIL standup-share-started: decision call failed$/m);
  assert.ok(!result.log.some(line => line.startsWith('turn card ')));
  assert.ok(result.log.includes(standupDelete));
  assert.equal(result.workLeft, false);
});

test('standup demo lets late cleanup updates of its own proposals pass, but not a new proposal', () => {
  const late = [{ type: 'share-updated', share: { id: 'share-1', view: 'board', state: 'stopped' } },
    { type: 'action-updated', action: { id: 'act-1', action: 'create_card', state: 'expired' } }, { type: 'action-result', text: 'expired' }];
  const result = standup({ env: demoEnv, leaveExtra: late });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /^PASS standup-unexpected$/m);
  assert.match(result.stdout, /^PASS standup-leave$/m);
  const stray = standup({ env: demoEnv, leaveExtra: [{ type: 'share-pending', share: { id: 'share-3', view: 'board', hash: 'c'.repeat(64) } }] });
  assert.equal(stray.status, 1);
  assert.match(stray.stdout, /^FAIL standup-unexpected: unexpected call event$/m);
  assert.ok(!stray.log.some(line => line.startsWith('POST /api/shares/share-3/')));
});
