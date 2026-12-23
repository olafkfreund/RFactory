'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRedactor } = require('../src/redact.js');

const secret = 'planted-secret-value';
const { toModel, logSafe } = makeRedactor([secret]);

test('Zoom invite passcodes are redacted without swallowing neighboring parameters', () => {
  const { logSafeWindow } = makeRedactor([]);
  const invite = 'https://zoom.us/j/123456789';
  for (const query of ['?pwd=dummy%2Bcode&other=1', '?other=1&pwd=dummy%2Bcode']) {
    const text = `open "${invite}${query}"`;
    for (const redact of [toModel, logSafe, logSafeWindow]) {
      assert.equal(redact(text), text.replace('dummy%2Bcode', '[redacted]'));
    }
  }
  assert.equal(logSafeWindow(`${invite}?pwd=dummy-pass\n  code&other=1`),
    `${invite}?pwd=[redacted]\n  [redacted]&other=1`);
});

test('Zoom passcodes redact in rewritten URLs, mixed-case keys, and encoded redirects', () => {
  const redactor = makeRedactor([]);
  for (const [prefix, passcode, suffix] of [
    ['https://app.zoom.us/wc/join/123456789?pwd=', "'dummy'code%26tail", '&other=1'],
    ['https://zoom.us/j/123456789?PWD=', 'dummy', '#fragment'],
    ['https://zoom.us/signin?from=https%3A%2F%2Fzoom.us%2Fj%2F123456789%3fPwd%3d', 'dummy%2526code', '%26other%3D1&next=2'],
    ['https://zoom.us/signin?from=https%3A%2F%2Fzoom.us%2Fj%2F123456789%3Fother%3D1%26pwd%3D', 'dummy', '&next=2'],
  ]) {
    for (const redact of [redactor.toModel, redactor.logSafe, redactor.logSafeWindow]) {
      assert.equal(redact(prefix + passcode + suffix), prefix + '[redacted]' + suffix);
    }
  }
});

test('configured secrets and overlapping Zoom passcodes are both fully redacted', () => {
  const secret = 'private-prefix?pwd=value';
  const redactor = makeRedactor([secret]);
  for (const redact of [redactor.toModel, redactor.logSafe, redactor.logSafeWindow]) {
    assert.equal(redact(secret), '[redacted]');
    assert.equal(redact(secret + '-tail&other=1'), '[redacted]&other=1');
  }
});

test('log window redacts credentials split across lines and keeps ordinary output', () => {
  const { logSafeWindow } = makeRedactor([]);
  const lines = ['1 test passed', 'AKIA12345678', '90ABCDEF', '-----BEGIN RSA PRIVATE KEY-----',
    'private data', '-----END RSA PRIVATE KEY-----', `eyJhbGciOiJIUzI1NiJ9.${'a'.repeat(40)}.${'b'.repeat(40)}`,
    'a'.repeat(44), 'f'.repeat(40)];
  const result = logSafeWindow(lines).join('\n');
  assert.match(result, /1 test passed/);
  for (const value of ['AKIA', '90ABCDEF', 'PRIVATE KEY', 'eyJhbGci', 'a'.repeat(44), 'f'.repeat(40)]) assert.ok(!result.includes(value), value);
  assert.deepEqual(logSafeWindow({ findings: 'a'.repeat(44), tests: [{ command: 'npm test', passed: 1 }] }),
    { findings: '[redacted]', tests: [{ command: 'npm test', passed: 1 }] });
});

test('nested values, errors, multiline text and JSON text are redacted', () => {
  assert.equal(toModel, logSafe);
  const error = new Error(`failed: ${secret}`);
  error.stack = `Error: ${secret}\n at ${secret}`;
  error.cause = new Error(secret);
  const output = toModel({ nested: [{ value: secret }], error, multiline: `a\n${secret}\nb`, json: JSON.stringify({ token: secret }) });
  assert.deepEqual(output.nested, [{ value: '[redacted]' }]);
  assert.equal(output.error.message, 'failed: [redacted]');
  assert.equal(output.error.stack, 'Error: [redacted]\n at [redacted]');
  assert.equal(output.error.cause.message, '[redacted]');
  assert.equal(output.multiline, 'a\n[redacted]\nb');
  assert.equal(output.json, '{"token":"[redacted]"}');
});

test('each credential pattern is redacted', () => {
  const patterns = [
    `ghp_${'A'.repeat(36)}`,
    `github_pat_${'A_'.repeat(11)}`,
    `sk-proj-${'A'.repeat(20)}`,
    `xoxb-${'a'.repeat(10)}`,
    `AKIA${'A'.repeat(16)}`,
    '-----BEGIN RSA PRIVATE KEY-----\nprivate\nkey\n-----END RSA PRIVATE KEY-----',
    'authorization: credential',
    `Bearer ${'a'.repeat(16)}`,
  ];
  for (const value of patterns) assert.equal(toModel(value), value.startsWith('authorization') ? 'authorization: [redacted]' : '[redacted]', value);
  assert.equal(toModel(`before ${patterns[5]} after`), 'before [redacted] after');
  assert.equal(toModel('x-api-key="value" api_key: other token=thing password: top'),
    'x-api-key=[redacted] api_key: [redacted] token=[redacted] password: [redacted]');
});

test('short configured secret is rejected', () => {
  assert.throws(() => makeRedactor(['1234567']), /secret-too-short/);
});

test('ordinary text and common references are unchanged', () => {
  const text = 'The standup for #123 was finished on 2026-11-17 at 11:00. SHA-1: 0123456789abcdef0123456789abcdef01234567.';
  assert.equal(toModel(text), text);
});

test('authorization: Bearer <token> hides the token (plan D7)', () => {
  const { toModel } = require('../src/redact.js').makeRedactor([]);
  const out = toModel('authorization: Bearer samplevalue1234567890');
  assert.ok(!out.includes('samplevalue1234567890'), out);
});

test('CFactory credential patterns redact standalone and embedded keys', () => {
  for (const prefix of ['acw', 'cfk']) {
    const key = `${prefix}_${'A'.repeat(16)}`;
    assert.equal(toModel(key), '[redacted]');
    assert.equal(toModel(`title contains ${key} now`), 'title contains [redacted] now');
  }
});

test('logSafeWindow removes a PEM block cut by the window at either end', () => {
  const r = makeRedactor([]);
  assert.deepEqual(r.logSafeWindow(['ok', '-----BEGIN OPENSSH PRIVATE KEY-----', 'b3BlbnNzaC1rZXk', 'tail']), ['ok', '[redacted]', '[redacted]', '[redacted]']);
  assert.deepEqual(r.logSafeWindow(['b3BlbnNzaC1rZXk', 'short', '-----END OPENSSH PRIVATE KEY-----', 'after']), ['[redacted]', '[redacted]', '[redacted]', 'after']);
  assert.deepEqual(r.logSafeWindow(['1 passing', '2 failing']), ['1 passing', '2 failing']);
  assert.deepEqual(r.logSafeWindow({ tests: [], refs: [] }), { tests: [], refs: [] });
});

test('window PEM spans keep lines and match the opening label', () => {
  const r = makeRedactor([]);
  const check = (input, expected, options) => {
    assert.deepEqual(r.logSafeWindow(input, options), expected);
    assert.equal(r.logSafeWindow(input.join('\n'), options), expected.join('\n'));
  };
  check(['before', '-----BEGIN RSA PRIVATE KEY-----', 'data', '-----END RSA PRIVATE KEY-----', 'after'],
    ['before', '[redacted]', '[redacted]', '[redacted]', 'after']);
  check(['before', '-----BEGIN RSA PRIVATE KEY-----', 'data'], ['before', '[redacted]', '[redacted]']);
  check(['data', '-----END RSA PRIVATE KEY-----', 'after'], ['[redacted]', '[redacted]', 'after']);
  check(['-----BEGIN RSA PRIVATE KEY-----', 'data', '-----END CERTIFICATE-----', 'more', '-----END RSA PRIVATE KEY-----', 'after'],
    ['[redacted]', '[redacted]', '[redacted]', '[redacted]', '[redacted]', 'after']);
  check(['-----BEGIN RSA PRIVATE KEY-----', 'data', '-----BEGIN OPENSSH PRIVATE KEY-----', '-----END OPENSSH PRIVATE KEY-----', 'more'],
    ['[redacted]', '[redacted]', '[redacted]', '[redacted]', '[redacted]']);
  check(['data', '-----END RSA PRIVATE KEY-----', 'after'], ['[redacted]', '[redacted]', 'after'], { pemOpen: 'RSA PRIVATE KEY' });
  assert.deepEqual(r.pemSpans('-----BEGIN RSA PRIVATE KEY-----\ndata'),
    { spans: [[0, '-----BEGIN RSA PRIVATE KEY-----\ndata'.length]], openLabel: 'RSA PRIVATE KEY' });
});

test('window rules redact exact spans and preserve line endings', () => {
  const r = makeRedactor([]);
  const check = (input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'));
  };
  check(['AKIA12345678', '90ABCDEF', 'after'], ['[redacted]', '[redacted]', 'after']);
  check(['AKIA12345678', '', '90ABCDEF'], ['AKIA12345678', '', '90ABCDEF']);
  check(['Bearer', '  abcdefghijklmnop', 'after'], ['[redacted]', '  [redacted]', 'after']);
  check(['Bearer', '', 'abcdefghijklmnop'], ['Bearer', '', 'abcdefghijklmnop']);
  check(['token:', '  credential', 'after'], ['token:', '  [redacted]', 'after']);
  check(['token:', '', 'credential'], ['token:', '', 'credential']);
  check(['x-api-key: "one', 'two"'], ['x-api-key: [redacted]', 'two"']);
  check(['  ' + 'a'.repeat(40) + '==\r', 'next'], ['  [redacted]\r', '[redacted]']);
  check(['Bearer ' + 'a'.repeat(16), 'token: value'], ['[redacted]', 'token: [redacted]']);
  check(['1 passing', '✓ notes api returns 200', '/home/user/project', 'a'.repeat(32) + ' ' + 'b'.repeat(32), 'abc1234', 'Done'],
    ['1 passing', '✓ notes api returns 200', '/home/user/project', 'a'.repeat(32) + ' ' + 'b'.repeat(32), 'abc1234', 'Done']);
});

test('toModel keeps legacy multiline quoted values and private-key-only PEM handling', () => {
  const r = makeRedactor([]);
  assert.equal(r.toModel('token="first\nsecond"'), 'token=[redacted]');
  assert.equal(r.toModel('-----BEGIN CERTIFICATE-----\npublic\n-----END CERTIFICATE-----'),
    '-----BEGIN CERTIFICATE-----\npublic\n-----END CERTIFICATE-----');
  assert.equal(r.toModel('-----BEGIN RSA PRIVATE KEY-----\nprivate'), '-----BEGIN RSA PRIVATE KEY-----\nprivate');
});

test('hostile windows finish within 200 ms', () => {
  const r = makeRedactor(['scopeSecretValue123']); // production always has scope secrets
  const windows = [
    Array(400).fill('a-'.repeat(2000)),
    Array(400).fill('a'.repeat(4000)),
    Array(400).fill('-----BEGIN RSA PRIVATE KEY-----'.padEnd(4000, 'x')),
    Array(400).fill('token="a '.repeat(444).slice(0, 4000)),
    Array(400).fill('-a'.repeat(2000)),
    Array(400).fill(' a'.repeat(2000)),
    Array(400).fill('x '.repeat(1999) + 'ab'),
    Array(400).fill('a'.repeat(3999) + '!'),
    Array(400).fill('a.'.repeat(2000)),
    Array(400).fill('-----BEGIN A----------END A-----'.repeat(120)),
  ];
  for (const [index, lines] of windows.entries()) {
    // best of five: the suite runs files in parallel processes, so one run can include their load
    // (CPU time is no better: it counts the garbage collector's other threads)
    let best = Infinity;
    for (let run = 0; run < 5; run++) {
      const start = performance.now();
      assert.equal(r.logSafeWindow(lines).length, 400);
      best = Math.min(best, performance.now() - start);
    }
    assert.ok(best < 200, `hostile window ${index} took ${Math.round(best)} ms`);
  }
});

test('wrapped credentials redact exact fragments in arrays and strings', () => {
  const scoped = 's~'.repeat(60);
  const r = makeRedactor([scoped]);
  const check = (name, input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const lead = 'context '.repeat(7);
  const credentials = {
    hex: 'f'.repeat(120),
    base64_padding: 'g'.repeat(120) + '==',
    base64_plus: 'g'.repeat(120) + '+',
    base64_slash: 'g'.repeat(120) + '/',
    jwt: `${'g'.repeat(45)}.${'h'.repeat(45)}.${'j'.repeat(45)}`,
    ghp: 'ghp_' + 'G'.repeat(120),
    github_pat: 'github_pat_' + 'G_'.repeat(60),
    sk: 'sk-' + 'G'.repeat(120),
    xoxb: 'xoxb-' + 'G'.repeat(120),
    acw: 'acw_' + 'G'.repeat(120),
    cfk: 'cfk_' + 'G'.repeat(120),
    scope: scoped,
  };
  for (const [name, token] of Object.entries(credentials)) {
    for (const indent of ['', '  ']) {
      for (const cuts of [[8], [50], [8, 60], [50, 100]]) {
        const pieces = [token.slice(0, cuts[0]), ...(cuts.length === 2 ? [token.slice(cuts[0], cuts[1]), token.slice(cuts[1])] : [token.slice(cuts[0])])];
        const input = [lead + pieces[0], ...pieces.slice(1).map((piece) => indent + piece)];
        const expected = [lead + '[redacted]', ...pieces.slice(1).map(() => indent + '[redacted]')];
        check(`${name} ${cuts.length + 1} parts indent=${indent.length}`, input, expected);
      }
    }
  }
});

test('wrapped AWS, Bearer, and named values redact exact fragments', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const lead = 'context '.repeat(7);
  const aws = 'AKIA' + 'A'.repeat(16);
  const token = 'g'.repeat(120);
  for (const indent of ['', '  ']) {
    check('AWS two', [lead + aws.slice(0, 10), indent + aws.slice(10)], [lead + '[redacted]', indent + '[redacted]']);
    // three parts of a 20-character AWS key need a line under 40 in the middle: not joined (one break at most)
    check('AWS three', [lead + aws.slice(0, 8), indent + aws.slice(8, 15), indent + aws.slice(15)],
      [lead + aws.slice(0, 8), indent + aws.slice(8, 15), indent + aws.slice(15)]);
    check('Bearer keyword two', [lead + 'Bearer', indent + token], [lead + '[redacted]', indent + '[redacted]']);
    check('Bearer keyword three', [lead + 'Bearer', indent + token.slice(0, 50), indent + token.slice(50)],
      [lead + '[redacted]', indent + '[redacted]', indent + '[redacted]']);
    check('Bearer short token', [lead + 'Bearer abc', indent + token], [lead + '[redacted]', indent + '[redacted]']);
    check('Bearer token two', [lead + 'Bearer ' + token.slice(0, 50), indent + token.slice(50)],
      [lead + '[redacted]', indent + '[redacted]']);
    check('Bearer token three', [lead + 'Bearer ' + token.slice(0, 50), indent + token.slice(50, 100), indent + token.slice(100)],
      [lead + '[redacted]', indent + '[redacted]', indent + '[redacted]']);
    check('value two', [lead + 'token: ' + token.slice(0, 50), indent + token.slice(50)],
      [lead + 'token: [redacted]', indent + '[redacted]']);
    check('value three', [lead + 'token: ' + token.slice(0, 50), indent + token.slice(50, 100), indent + token.slice(100)],
      [lead + 'token: [redacted]', indent + '[redacted]', indent + '[redacted]']);
  }
});

test('wrap boundaries, CRLF, and ordinary prose stay precise', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const token = 'ghp_' + 'G'.repeat(120);
  const first = 'export TOKEN=' + token.slice(0, 67);
  assert.equal(first.length, 80);
  check('80 column export', [first, token.slice(67)], ['export TOKEN=[redacted]', '[redacted]']);
  check('Done before key', ['Done', 'context '.repeat(7) + 'cfk_' + 'G'.repeat(48), 'G'.repeat(40)],
    ['Done', 'context '.repeat(7) + '[redacted]', '[redacted]']);
  check('CRLF', ['context '.repeat(7) + token.slice(0, 50) + '\r', '  ' + token.slice(50) + '\r'],
    ['context '.repeat(7) + '[redacted]\r', '  [redacted]\r']);
  check('blank', ['context '.repeat(7) + token.slice(0, 20), '', token.slice(20)],
    ['context '.repeat(7) + token.slice(0, 20), '', '[redacted]']);
  check('prose', ['ordinary words describe a useful passing result', 'another ordinary word follows'],
    ['ordinary words describe a useful passing result', 'another ordinary word follows']);
  check('short hex', ['f'.repeat(30), 'f'.repeat(30)], ['f'.repeat(30), 'f'.repeat(30)]);
  check('match stops before prose', ['context '.repeat(7) + token.slice(0, 8), token.slice(8) + ' Done'],
    ['context '.repeat(7) + '[redacted]', '[redacted] Done']);
  const scope = 's~'.repeat(22) + 's';
  const scoped = makeRedactor([scope]);
  const nine = Array(9).fill(' '.repeat(35)).map((indent, i) => indent + scope.slice(i * 5, i * 5 + 5));
  const hidden = nine.map(() => ' '.repeat(35) + '[redacted]');
  assert.deepEqual(scoped.logSafeWindow(nine), hidden, 'a scope secret is found across any number of joined lines');
  assert.equal(scoped.logSafeWindow(nine.join('\n')), hidden.join('\n'));
});

test('review round 1: wrapped keywords, scope secrets, PEM edges and ordinary dotted names', () => {
  const lead = 'context '.repeat(7);
  const secret = 'P@ssw0rd!2024-xyzabcQ';
  const r = makeRedactor([secret]);
  const check = (name, input, expected, options) => {
    assert.deepEqual(r.logSafeWindow(input, options), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n'), options), expected.join('\n'), name);
  };
  check('scope secret with symbols', [lead + 'P@ssw', '0rd!2024-xyzabcQ more'], [lead + '[redacted]', '[redacted] more']);
  check('key split mid-word', [lead + 'tok', 'en=hunter2secretvalue done'], [lead + 'tok', 'en=[redacted] done']);
  check('password split', [lead + 'pass', 'word: hunter2secretvalue done'], [lead + 'pass', 'word: [redacted] done']);
  check('quoted after a split key', [lead + 'api_', 'key="my long passphrase" done'], [lead + 'api_', 'key=[redacted] done']);
  check('Bearer split mid-word', [lead + '"B', 'earer SAJJASAJJAJSSJSJJS ok'], [lead + '"[redacted]', '[redacted] ok']);
  check('Bearer split Bear/er', [lead + 'Bear', 'er abcdefghijklmnop'], [lead + '[redacted]', '[redacted]']);
  check('no quote pairing across lines', ['INFO 2026-11-25 building project module alpha', 'step 1: checking config with token="hello world',
    'step 2: another message with a "quote" inside it', 'done'],
  ['INFO 2026-11-25 building project module alpha', 'step 1: checking config with token=[redacted] world',
    'step 2: another message with a "quote" inside it', 'done']);
  check('AWS across two breaks', ['ASIAAAAAA', 'AAAAA', 'AAAAAA'], ['ASIAAAAAA', 'AAAAA', 'AAAAAA']);
  check('word after a long END line', ['-----BEGIN RSA PRIVATE KEY-----', 'secret', 'log prefix: -----END RSA PRIVATE KEY-----', 'Done next word'],
    ['[redacted]', '[redacted]', '[redacted]', 'Done next word']);
  check('indented END', ['-----BEGIN RSA PRIVATE KEY-----', 'x', '            -----END RSA PRIVATE KEY-----', 'next line here'],
    ['[redacted]', '[redacted]', '            [redacted]', 'next line here']);
  for (const line of ['\tat org.springframework.boot.SpringApplication.run(SpringApplication.java:315)',
    'connecting to ip-10-0-12-123.eu-west-1.compute.internal:5432',
    'resolved @babel/plugin-transform-modules-commonjs.7.24.1.tgz']) check('dotted name kept', [line], [line]);
  const jwt = `${'g'.repeat(30)}.${'h'.repeat(30)}.${'j'.repeat(30)}`;
  check('JWT over three lines', [lead + jwt.slice(0, 30), '  ' + jwt.slice(30, 75).padEnd(45, ''), '  ' + jwt.slice(75)],
    [lead + '[redacted]', '  [redacted]', '  [redacted]']);
});

test('toModel PEM matches main when BEGIN and END share dashes', () => {
  const r = makeRedactor([]);
  assert.equal(r.toModel('-----BEGIN PRIVATE KEY-----END PRIVATE KEY-----\nprivate payload\n-----END PRIVATE KEY-----'), '[redacted]');
  assert.equal(r.toModel('-----BEGIN RSA PRIVATE KEY-----END RSA PRIVATE KEY-----'), '-----BEGIN RSA PRIVATE KEY-----END RSA PRIVATE KEY-----');
});

test('review round 2: splits over three lines, glued dots, overlapping secrets and long values', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected, redactor = r) => {
    assert.deepEqual(redactor.logSafeWindow(input), expected, name);
    assert.equal(redactor.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const L = 'context '.repeat(5);
  const lead = 'context '.repeat(7);
  const pad = ' '.repeat(38);
  check('sk- over three lines', [L + 'sk-abcdefgh', ' '.repeat(32) + 'ijklmnop', 'qrstuvwx'],
    [L + '[redacted]', ' '.repeat(32) + '[redacted]', '[redacted]']);
  check('JWT after a glued x.', [L + 'x.', ' '.repeat(18) + 'gggggggggg.hhhhhhhhhh.', 'jjjjjjjjjjjjjjjjjjjj ok'],
    [L + 'x.', ' '.repeat(18) + '[redacted]', '[redacted] ok']);
  check('overlapping secret', [L + '!ab!a', 'b!ab!a tail'], [L + '[redacted]', '[redacted] tail'], makeRedactor(['!ab!ab!a']));
  check('long value after a split key', [lead + 'tok', 'en=' + '!'.repeat(520) + ' done'], [lead + 'tok', 'en=[redacted] done']);
  check('no boundary made by a cut', ['_cfk_' + 'G'.repeat(508), 'HIJKLM ok'], ['_cfk_[redacted]', '[redacted] ok']);
  check('JWT-like needs word characters at its ends', ['-'.repeat(45) + '.a.b'], ['-'.repeat(45) + '.a.b']);
  for (const [name, parts] of [['AWS', ['AKIA12345678', '9012', '3456']], ['ghp_', ['ghp_' + 'G'.repeat(20), 'GGGG', 'G'.repeat(20)]],
    ['Bearer', ['Bearer abcdefgh', 'ijkl', 'mnopqrst']], ['hex', ['f'.repeat(30), 'ffff', 'f'.repeat(40)]]]) {
    check(`${name} through an indented short middle`, [lead + parts[0], pad + parts[1], parts[2] + ' ok'],
      [lead + '[redacted]', pad + '[redacted]', '[redacted] ok']);
  }
  const start = performance.now();
  assert.equal(r.logSafeWindow('token="a" '.repeat(100000)), 'token=[redacted] '.repeat(100000));
  assert.ok(performance.now() - start < 400, 'one 1 MB line of quoted values stays linear');
});

test('review round 3: glued token edges, the Bearer separator, blank lines, overlapping long secrets, Unicode spaces', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected, redactor = r) => {
    assert.deepEqual(redactor.logSafeWindow(input), expected, name);
    assert.equal(redactor.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const L = 'context '.repeat(5);
  const I = ' '.repeat(36);
  check('word glued before cfk_', [L + 'note', I + 'cfk_abc', 'defghijklmnop'], [L + 'note', I + '[redacted]', '[redacted]']);
  // the word after a credential that ends a wrap-length line is the accepted span-extension limit
  check('word glued after AWS', [L + 'ASIA12345678', I + '9012', I + '3456', 'done'], [L + '[redacted]', I + '[redacted]', I + '[redacted]', '[redacted]']);
  // glued neighbours that are base64 characters join the base64 run: over-redaction, the safe direction
  check('hex glued to words', [L + 'doing', I + 'f'.repeat(20), 'f'.repeat(20) + 'zz ok'], [L + '[redacted]', I + '[redacted]', '[redacted] ok']);
  check('Bearer at a line end', [L + 'Bearer', I + 'abcd', 'efghijklmnopqrst'], [L + '[redacted]', I + '[redacted]', '[redacted]']);
  check('Bearer across a blank line', ['Bearer', '', ' '.repeat(39) + 'a', 'bcdefghijklmnop'], ['Bearer', '', ' '.repeat(39) + 'a', 'bcdefghijklmnop']);
  assert.equal(r.logSafeWindow('token=demo status=ok'), 'token=[redacted] status=ok');
  const long = makeRedactor(['!'.repeat(32000)]);
  const start = performance.now();
  assert.equal(long.logSafeWindow('!'.repeat(64000)), '[redacted]');
  assert.ok(performance.now() - start < 200, 'overlapping matches of a long secret stay linear');
});

test('review round 3 (agy): Bear/er before a wrapped token, base64 glued to a word, split key with spaced separator', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const L = 'context '.repeat(5);
  check('Bearer with no trailing space', [L + 'Bearer', ' '.repeat(34) + 'abcdef', 'ghijklmnop ok'],
    [L + '[redacted]', ' '.repeat(34) + '[redacted]', '[redacted] ok']);
  check('Bear/er then a token', [L + 'Bear', ' '.repeat(38) + 'er', '0123456789abcdef ok'],
    [L + '[redacted]', ' '.repeat(38) + '[redacted]', '[redacted] ok']);
  check('base64 padding glued to a word', [L + 'G'.repeat(20), ' '.repeat(18) + 'H'.repeat(20) + '==', 'done'],
    [L + '[redacted]', ' '.repeat(18) + '[redacted]', '[redacted]']);
  check('word before cfk_', [L + 'mykey', ' '.repeat(30) + 'cfk_123456', '7890123456 ok'], [L + 'mykey', ' '.repeat(30) + '[redacted]', '[redacted] ok']);
  check('word before ASIA', [L + 'label', ' '.repeat(35) + 'ASIA1', ' '.repeat(35) + '23456', '7890123456 ok'],
    [L + 'label', ' '.repeat(35) + '[redacted]', ' '.repeat(35) + '[redacted]', '[redacted] ok']);
  check('Bear/er then blank lines', [L + 'Bear', 'er', '', '', 'package-lock.json'], [L + 'Bear', 'er', '', '', 'package-lock.json']);
  check('split key, spaced separator', ['context '.repeat(7) + 'tok', 'en:' + ' '.repeat(80) + 'hunter2secretvalue done'],
    ['context '.repeat(7) + 'tok', 'en:' + ' '.repeat(80) + '[redacted] done']);
});

test('review round 4: keys over several joins, no inserted Bearer space, base64 after =, short Bearer line, overlapping AWS, 39-character runs', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected, redactor = r) => {
    assert.deepEqual(redactor.logSafeWindow(input), expected, name);
    assert.equal(redactor.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const L = 'context '.repeat(5);
  const lead = 'context '.repeat(7);
  const I = (n) => ' '.repeat(n);
  check('key after an earlier join', [L + 'note', L + 'tok', 'en=sample-value'], [L + 'note', L + 'tok', 'en=[redacted]']);
  check('key over two joins', [L + 'tok', I(38) + 'en', '=sample-value'], [L + 'tok', I(38) + 'en', '=[redacted]']);
  check('value over two joins', [L + 'token=abcd', I(36) + 'efgh', 'ijkl:mnop'], [L + 'token=[redacted]', I(36) + '[redacted]', '[redacted]']);
  check('padded separator over a join', [lead + 'password', I(42) + '=', 'hunter2secretvalue done'], [lead + 'password', I(42) + '=', '[redacted] done']);
  check('key in three parts', [lead + 'pa', I(38) + 'ss', 'word=hunter2secretvalue done'], [lead + 'pa', I(38) + 'ss', 'word=[redacted] done']);
  check('secret containing bearer', [L + 'fake!bearer', '-tail?'], [L + '[redacted]', '[redacted]'], makeRedactor(['fake!bearer-tail?']));
  check('base64 after =', [L + 'blob=' + 'G'.repeat(20), 'H'.repeat(20) + '=='], [L + 'blob=[redacted]', '[redacted]']);
  check('Bearer on a short line', ['Bearer', I(36) + 'abcd', 'efghijklmnop'], ['[redacted]', I(36) + '[redacted]', '[redacted]']);
  check('AWS after a false start', [L + 'ASIA12', I(34) + 'ASIA12', I(36) + '3456', '7890123456'],
    [L + 'ASIA12', I(34) + '[redacted]', I(36) + '[redacted]', '[redacted]']);
  check('base64 run split after beaRer', [L + 'Q'.repeat(30) + 'xbeaRer', 'Z'.repeat(30)], [L + '[redacted]', '[redacted]']);
  const slow = makeRedactor(['scopeSecretValue123']);
  for (const piece of ['a'.repeat(39) + '=', 'a'.repeat(39) + ' ', 'f'.repeat(39) + '-', 'a'.repeat(39) + '===']) {
    const lines = Array(400).fill(piece.repeat(Math.ceil(4000 / piece.length)).slice(0, 4000));
    let best = Infinity;
    for (let run = 0; run < 5; run++) {
      const start = performance.now();
      slow.logSafeWindow(lines);
      best = Math.min(best, performance.now() - start);
    }
    assert.ok(best < 200, `39-character runs of ${JSON.stringify(piece.slice(-3))} took ${Math.round(best)} ms`);
  }
});

test('review round 5: a key after a swallowing value, AWS retries, one scan per Bearer run', () => {
  const r = makeRedactor([]);
  const check = (name, input, expected) => {
    assert.deepEqual(r.logSafeWindow(input), expected, name);
    assert.equal(r.logSafeWindow(input.join('\n')), expected.join('\n'), name);
  };
  const P = 'context '.repeat(5);
  check('key after a value that runs over its join', [P + 'token=x', ' '.repeat(37) + 'tok', 'en: "my secret" tail'],
    [P + 'token=[redacted]', ' '.repeat(37) + '[redacted]', '[redacted] [redacted] tail']);
  check('AWS after a rejected join try', [P + 'note', ' '.repeat(34) + 'ASIA12', ' '.repeat(34) + 'ASIA12', ' '.repeat(36) + '3456', '7890123456'],
    [P + 'note', ' '.repeat(34) + 'ASIA12', ' '.repeat(34) + '[redacted]', ' '.repeat(36) + '[redacted]', '[redacted]']);
  check('AWS after a rejected two-break candidate', ['ASIA12', 'ASIA123456', '7890 123456'], ['ASIA12', '[redacted]', '[redacted]']);
  const lines = Array(400).fill('-'.repeat(3994) + 'bearer');
  let best = Infinity;
  for (let run = 0; run < 5; run++) {
    const start = performance.now();
    r.logSafeWindow(lines);
    best = Math.min(best, performance.now() - start);
  }
  assert.ok(best < 200, `Bearer runs took ${Math.round(best)} ms`);
});

test('an rfk_ agent key that is not in secrets is redacted, also wrapped over two lines', () => {
  const k = 'rfk_' + 'a1B2'.repeat(8);
  const r = makeRedactor([]);
  assert.equal(r.toModel(`key ${k} end`), 'key [redacted] end');
  const out = r.logSafeWindow(['context '.repeat(5) + k.slice(0, 20), k.slice(20) + ' tail'.repeat(10)]).join('\n');
  assert.ok(!out.includes(k.slice(5, 20)) && !out.includes(k.slice(20)), out);
});

test('GitLab tokens are redacted in model text, logs and wrapped log windows', () => {
  const r = makeRedactor([]);
  const token = 'glpat-' + 'a.B_-'.repeat(4);
  for (const redact of [r.toModel, r.logSafe]) assert.equal(redact(token), '[redacted]');
  const lead = 'context '.repeat(5);
  assert.deepEqual(r.logSafeWindow([lead + token.slice(0, 15), token.slice(15) + ' end']),
    [lead + '[redacted]', '[redacted] end']);
});

test('credential views: every redaction output masks a temporary AWS key id', () => {
  const redactor = makeRedactor([]);
  for (const redact of [redactor.toModel, redactor.logSafe, redactor.logSafeWindow])
    assert.equal(redact('example ASIA1234567890123456 here'), 'example [redacted] here');
});

test('log windows redact PEM markers wrapped mid-label with indentation', () => {
  const r = makeRedactor([]);
  const begin = ['-----BEGIN RSA PRIV', '\t  ATE KEY-----'];
  const end = ['-----END RSA PRIV', '  ATE KEY-----'];
  assert.deepEqual(r.logSafeWindow(['before', ...begin, 'payload']),
    ['before', '[redacted]', '\t  [redacted]', '[redacted]']);
  assert.deepEqual(r.logSafeWindow(['payload', ...end, 'after']),
    ['[redacted]', '[redacted]', '  [redacted]', 'after']);
  assert.deepEqual(r.logSafeWindow(['before', '-----BEGIN RSA PRIVATE KEY-----', 'payload', ...end, 'after']),
    ['before', '[redacted]', '[redacted]', '[redacted]', '  [redacted]', 'after']);
  assert.deepEqual(r.logSafeWindow(['before', ...begin, 'payload', ...end, 'after']),
    ['before', '[redacted]', '\t  [redacted]', '[redacted]', '[redacted]', '  [redacted]', 'after']);
  const { openLabel } = r.pemSpans(begin.join('\r\n'));
  assert.equal(openLabel, 'RSA PRIVATE KEY');
  assert.equal(r.logSafeWindow(['payload', ...end, 'after'].join('\r\n'), { pemOpen: openLabel }),
    '[redacted]\r\n[redacted]\r\n  [redacted]\r\nafter');
});

test('PEM wrap positions keep only surrounding log text visible', () => {
  const r = makeRedactor([]);
  for (const [left, right] of [['', 'PRIVATE KEY'], [' PRIVA', 'TE KEY'], [' PRIVATE', 'KEY'], [' PRIVATE KEY', '']]) {
    for (const indent of ['', ' \t']) {
      const open = ['-----BEGIN' + left, indent + right + '-----'];
      const close = ['-----END' + left, indent + right + '-----'];
      assert.deepEqual(r.logSafeWindow(['before', ...open, 'short payload', ...close, 'after']),
        ['before', '[redacted]', indent + '[redacted]', '[redacted]', '[redacted]', indent + '[redacted]', 'after']);
    }
  }
  assert.deepEqual(r.logSafeWindow(['-----BEGIN PRIVATE KEY-----', 'payload', '-----END PRIVATE', 'KEY-----', 'visible']),
    ['[redacted]', '[redacted]', '[redacted]', '[redacted]', 'visible']);
});

// web/shares.js: the lines beyond the last `keep` are evicted, carrying only the PEM state into the retained window
function evicted(r, lines, keep) {
  const state = r.pemSpans(lines.slice(0, -keep).join('\n'), null, '', true);
  return r.logSafeWindow(lines.slice(-keep), { pemOpen: state.openLabel, partialMarker: state.partialMarker, pemExact: state.exact });
}

test('PEM markers split at any column across the eviction boundary, LF or CRLF', () => {
  const r = makeRedactor([]);
  for (const eol of ['', '\r']) {
    for (const marker of ['-----BEGIN PRIVATE KEY-----', '-----END PRIVATE KEY-----']) {
      for (let i = 1; i < marker.length; i++) {
        const name = JSON.stringify([marker.slice(0, i), marker.slice(i), eol]);
        const split = [marker.slice(0, i) + eol, marker.slice(i) + eol];
        if (marker.includes('BEGIN')) {
          const out = evicted(r, [...split, 'short payload' + eol, 'short payload' + eol], 3);
          assert.ok(out.every((line) => line.trim() === '[redacted]'), name + ' ' + JSON.stringify(out));
        } else {
          const out = evicted(r, ['-----BEGIN PRIVATE KEY-----' + eol, 'payload' + eol, ...split, 'visible' + eol], 2);
          assert.deepEqual([out[0].trim(), out[1]], ['[redacted]', 'visible' + eol], name);
        }
      }
    }
  }
});

test('an unfinished PEM BEGIN carries bounded state and stops being a marker past the limit', () => {
  const r = makeRedactor([]);
  let state = r.pemSpans('before\n-----BEGIN', null, '', true);
  for (let refresh = 0; refresh < 50; refresh++) {
    state = r.pemSpans(Array(10).fill('ABC 123').join('\n'), state.openLabel, state.partialMarker, true);
    assert.ok(state.partialMarker.length <= 100, 'carry grew to ' + state.partialMarker.length);
  }
  const options = { pemOpen: state.openLabel, partialMarker: state.partialMarker };
  assert.deepEqual(options, { pemOpen: null, partialMarker: '' });
  assert.deepEqual(r.logSafeWindow(['ABC 123', '-----', 'short payload'], options), ['ABC 123', '-----', 'short payload']);
  assert.deepEqual(r.logSafeWindow(['short payload', '-----END PRIVATE KEY-----', 'visible'], options), ['[redacted]', '[redacted]', 'visible']);
  // blank, whitespace-only, CRLF and indented continuation lines cannot grow the carry past the marker plus the label limit
  for (const filler of ['', '   ', '\t', '\r', '  \r', 'RSA   ', '  RSA']) {
    let carry = r.pemSpans('x\n-----BEGIN', null, '', true);
    for (let refresh = 0; refresh < 50; refresh++) {
      carry = r.pemSpans(Array(7).fill(filler).join('\n'), carry.openLabel, carry.partialMarker, true);
      assert.ok(carry.partialMarker.length <= '-----BEGIN'.length + 64, JSON.stringify(filler) + ' carry ' + carry.partialMarker.length);
    }
  }
  // within the limit an unfinished label still carries
  const short = r.pemSpans('-----BEGIN RSA\nPRIVATE', null, '', true);
  assert.deepEqual(r.logSafeWindow([' KEY-----', 'short payload'], { pemOpen: short.openLabel, partialMarker: short.partialMarker }), [' [redacted]', '[redacted]']);
});

test('a PEM label within the limit carries across eviction like a whole window', () => {
  const r = makeRedactor([]);
  const label = 'A'.repeat(60);
  // an opener completed by the first retained line accepts only its own END
  assert.deepEqual(evicted(r, ['-----BEGIN ' + label, '-----', 'dummy', '-----END OTHER-----', 'short payload'], 4),
    ['[redacted]', '[redacted]', '[redacted]', '[redacted]']);
  // a matching END completed by the first retained line closes the block
  assert.deepEqual(evicted(r, ['-----BEGIN ' + label + '-----', 'short payload', '-----END ' + label, '-----', 'visible'], 2),
    ['[redacted]', 'visible']);
  // ordinary text after an unfinished candidate stays visible
  assert.deepEqual(evicted(r, ['-----BEGIN', 'ALPHA BRAVO', 'ordinary note', 'visible'], 2), ['ordinary note', 'visible']);
});

// Beyond the label limit a candidate is no PEM marker, so the evicted view must match the whole window.
function agreesWithWindow(r, lines, keep) {
  const out = evicted(r, lines, keep);
  assert.deepEqual(out, r.logSafeWindow(lines).slice(-keep), JSON.stringify(lines));
  return out;
}
const longLabel = 'A'.repeat(70);

test('a long PEM BEGIN completed after eviction does not accept another END', () => {
  const r = makeRedactor([]);
  agreesWithWindow(r, ['-----BEGIN ' + longLabel, '-----', 'dummy', '-----END OTHER-----', 'short payload'], 4);
});

test('a long PEM BEGIN candidate does not hide ordinary text after eviction', () => {
  const r = makeRedactor([]);
  assert.deepEqual(agreesWithWindow(r, ['-----BEGIN', 'ALPHA BRAVO '.repeat(6), 'ordinary note', 'visible'], 2), ['ordinary note', 'visible']);
});

test('a long PEM END split at eviction does not hide the lines after it', () => {
  const r = makeRedactor([]);
  assert.deepEqual(evicted(r, ['-----BEGIN ' + longLabel + '-----', 'short payload', '-----END ' + longLabel, '-----', 'visible'], 2),
    ['-----', 'visible']);
  // spaced, so the generic base64 wrap rule (which joins a run of 40+ with the next line) does not hide the window side
  const spaced = 'KEY '.repeat(18);
  assert.deepEqual(agreesWithWindow(r, ['-----BEGIN ' + spaced + '-----', 'short payload', '-----END ' + spaced, '-----', 'visible'], 2),
    ['-----', 'visible']);
});

test('Linear PATs are redacted inline and wrapped', () => {
  const r = makeRedactor([]);
  const token = 'lin_api_' + 'a1B2'.repeat(8);
  const lead = 'context '.repeat(6);
  assert.equal(r.toModel(token.slice(0, 4) + '\n' + token.slice(4)), '[redacted]');
  assert.equal(r.logSafe(token), '[redacted]');
  assert.deepEqual(r.logSafeWindow([lead + token.slice(0, 16), token.slice(16) + ' end']),
    [lead + '[redacted]', '[redacted] end']);
});

for (const split of [4, 8, 23]) test('registered Linear PAT split across short lines at ' + split, () => {
  const key = 'lin_api_' + 'a1B2'.repeat(8);
  const r = makeRedactor([key]);
  const lines = ['key ' + key.slice(0, split), '  ' + key.slice(split) + ' end'];
  assert.deepEqual(r.logSafeWindow(lines), ['key [redacted]', '  [redacted] end']);
});

for (const registered of [true, false]) {
  test('adjacent wrapped Linear keys are both redacted, registered=' + registered, () => {
    const first = 'lin_api_' + 'a1B2'.repeat(8);
    const next = 'lin_api_' + 'z9Y8'.repeat(10);
    const r = makeRedactor(registered ? [first, next] : []);
    const lines = [first, 'lin_', next.slice(4)];
    assert.deepEqual(r.logSafeWindow(lines), lines.map(() => '[redacted]'));
    assert.match(r.logSafe(lines.join('\n')), /^(?:\[redacted\]\n?)+$/);
  });

  test('a wrapped Linear key is masked on both lines, registered=' + registered, () => {
    const diagnostics = ['ERROR', 'retrying', 'connected'];
    for (const size of registered ? [25, 40, 55] : [40]) {
      const key = 'lin_api_' + 'a'.repeat(size);
      const r = makeRedactor(registered ? [key] : []);
      for (const split of [4, 18]) {
        const lines = [key.slice(0, split), key.slice(split), ...diagnostics];
        const out = r.logSafeWindow(lines); // the line after may be masked too, as on main
        assert.deepEqual(out.slice(0, 2), ['[redacted]', '[redacted]']);
        assert.ok(!out.join('\n').includes('a'.repeat(4)) && !r.logSafe(lines.join('\n')).includes('a'.repeat(4)));
      }
    }
  });
}

for (const [name, credential] of Object.entries({
  github: 'ghp_' + 'G'.repeat(36),
  aws: 'AKIA' + 'A'.repeat(16),
  bearer: 'Bearer ' + 'b'.repeat(24),
  jwt: ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiJmaXh0dXJlIn0', 'SyntheticSignature'].join('.'),
})) test('model and log redact the full ' + name + ' credential after a Linear PAT', () => {
  const r = makeRedactor([]);
  const lines = ['lin_api_' + 'L'.repeat(32), credential];
  for (const redact of [r.toModel, r.logSafe]) assert.match(redact(lines.join('\n')), /^(?:\[redacted\]\n?)+$/);
});

for (const [lead, diagnostic] of [['', 'api.linear.app timed out'], ['context '.repeat(5) + 'Authorization: ', 'ERROR']]) {
  test('joined log scans mask a wrapped Linear key and later credentials: ' + diagnostic, () => {
    const lines = [lead + 'lin_', 'api_' + 'a'.repeat(40), diagnostic, 'password=fixture'];
    const out = makeRedactor([]).logSafeWindow(lines);
    assert.deepEqual([out[0], out[1], out[3]], [lead + '[redacted]', '[redacted]', 'password=[redacted]']);
    assert.ok(!out.join('\n').includes('a'.repeat(12))); // the line after may be masked too, as on main
  });
}

test('joined credential scans resume after a completed Linear key', () => {
  const r = makeRedactor([]);
  const context = 'context '.repeat(6);
  const next = ['g'.repeat(16), 'h'.repeat(16), 'j'.repeat(16)].join('.');
  const lines = ['lin_', 'api_' + 'L'.repeat(40), context + next.slice(0, 18), next.slice(18),
    context + 'Authoriza', 'tion: fixture-value'];
  const out = r.logSafeWindow(lines);
  assert.deepEqual([out[0], out[1], out[3], out[5]], ['[redacted]', '[redacted]', '[redacted]', 'tion: [redacted]']);
  assert.ok(!out.join('\n').includes('g'.repeat(8)) && !out.join('\n').includes('L'.repeat(8)));
});

test('a wrapped Bearer Linear key masks the next token run, as on main', () => {
  const key = 'lin_api_' + 'a'.repeat(40);
  const { logSafeWindow } = makeRedactor([]);
  assert.deepEqual(logSafeWindow(['Bearer ' + key, 'syntheticTail']), ['[redacted]', '[redacted]']);
  assert.deepEqual(logSafeWindow(['context '.repeat(5) + 'Authorization: Bearer ' + key, 'ERROR: failed'])[0].includes('lin_api_'), false);
});

test('model text keeps dotted diagnostics that do not overlap a Linear key', () => {
  const key = 'lin_api_' + 'a'.repeat(40);
  const diagnostic = 'Connection to customer-integration-gateway.production.example timed out';
  assert.equal(makeRedactor([]).toModel(key + '\n' + diagnostic), '[redacted]\n' + diagnostic);
});

test('short log lines survive a complete GitLab token', () => {
  const lines = ['glpat-' + 'g'.repeat(20), 'ERROR', 'request failed'];
  assert.deepEqual(makeRedactor([]).logSafeWindow(lines), ['[redacted]', 'ERROR', 'request failed']);
});

test('a GitLab token split across short log lines stays masked', () => {
  assert.deepEqual(makeRedactor([]).logSafeWindow(['glpat-abcdefghij', 'klmnopqrst']), ['[redacted]', '[redacted]']);
});

test('a wrapped Bearer value with a Linear-shaped substring stays masked', () => {
  const lines = ['Bearer prefix-lin_api_' + 'a'.repeat(40), '.synthetic-tail'];
  assert.deepEqual(makeRedactor([]).logSafeWindow(lines), ['[redacted]', '[redacted]']);
});

test('a wrapped Bearer suffix after a Linear-shaped prefix stays masked', () => {
  const key = 'lin_api_' + 'a'.repeat(40);
  const { logSafeWindow } = makeRedactor([]);
  assert.deepEqual(logSafeWindow(['Bearer ' + key, '.synthetic-tail']), ['[redacted]', '[redacted]']);
  assert.deepEqual(logSafeWindow(['Bearer', key, '.synthetic-tail']).slice(1), ['[redacted]', '[redacted]']);
  assert.deepEqual(logSafeWindow(['Bearer ' + key, 'xyz.synthetic-tail']), ['[redacted]', '[redacted]']);
});

test('joined credential scans cross a complete Linear key, as on main', () => {
  const key = 'lin_api_' + 'a'.repeat(40);
  const { logSafeWindow } = makeRedactor([]);
  assert.deepEqual(logSafeWindow(['password=prefix' + key, 'SecretTail'])[1], '[redacted]');
  assert.deepEqual(logSafeWindow([key, '.part.signature'])[1], '[redacted]');
});

test('a Linear key never weakens other log-window masking, as on main', () => {
  assert.equal(makeRedactor([]).logSafeWindow(['lin_api_' + 'g'.repeat(32), '+secretTail'])[1], '[redacted]');
  const secret = 'prefix-lin_api_' + 'g'.repeat(24);
  assert.equal(makeRedactor([secret]).logSafeWindow([' ' + secret, '.secretTail'])[1], '[redacted]');
});

test('model and log text keep main order: no credential suffix escapes (Codex b252c45e)', () => {
  assert.equal(makeRedactor([]).toModel('authorization: Bearer abcdefghijklmnop:private-tail'), 'authorization: [redacted]');
  assert.equal(makeRedactor(['abcdefghijklmnoX']).logSafe('Bearer abcdefghijklmnoXBearer secondCredentialValue'),
    'Bearer [redacted][redacted]');
  const end = '-----END PRIVATE KEY-----';
  const out = makeRedactor([end + 'abcdefgh']).toModel(`-----BEGIN PRIVATE KEY-----\n${end}abcdefgh\nsensitive\n${end}`);
  assert.ok(!out.includes('sensitive'), out);
});

test('error windows scan the text main scans, then find Linear keys (Codex 7ab7a3a8)', () => {
  const out = makeRedactor([]).logSafeWindow(new Error('lin_api_' + 'A'.repeat(40) + '+privateTail'));
  assert.ok(!JSON.stringify(out).includes('privateTail') && !JSON.stringify(out).includes('A'.repeat(8)), JSON.stringify(out));
  const pem = '-----BEGIN PRIVATE KEY-----x-----END PRIVATE KEY-----';
  assert.equal(makeRedactor([]).toModel(pem + pem), '[redacted][redacted]');
});

test('#132: a spoken request with a credential, also split by line breaks or spaces, is found; ordinary speech is not', () => {
  const { containsSpokenCredential } = require('../src/redact.js');
  const registered = 'synthetic-Registered-0042';
  const redactor = makeRedactor([registered]);
  const found = text => containsSpokenCredential(text, redactor);
  const body = 'Ab1'.repeat(12);
  const pieces = `${body.slice(0, 12)} ${body.slice(12, 24)} ${body.slice(24)}`;
  for (const request of [
    // registered secret: line breaks, spaces, and half of it behind a rule that masks the other half
    'what is synthetic-Regis\ntered-0042 for', 'what is synthetic- Registered- 0042 for', 'the password: synthetic-Regis\ntered-0042',
    // named credentials wrapped across lines: token prefix, key and value, bearer
    `use ghp_${body.slice(0, 18)}\n${body.slice(18)} please`, `use sk-${body.slice(0, 9)}\n  ${body.slice(9)} please`,
    'the password\n: synthetic-pass', `send bearer\n${body}`,
    // named credentials split by spaces: after punctuation, behind a key, with speech after them, far apart
    `use ghp_${pieces} please`, `use (ghp_${pieces}) please`, `use "ghp_${pieces}"`, `token:ghp_${pieces}`,
    `token: glpat-${body.slice(0, 8)} ${body.slice(8, 30)}`, `use glpat-${body.slice(0, 21)} ${body.slice(21)} please`,
    `use lin_api_${pieces} please`, `send bearer ${pieces} please`, `send Bearer ${body.slice(0, 9)} ${body.slice(9, 18)}`,
    'use AKIA ABCD EFGH IJKL MNOP now', 'use ASIA ABCD EFGH IJKL MNOP please', 'the password: synthetic remainder',
    `use ghp_${body.slice(0, 18)}${' '.repeat(600)}${body.slice(18)} please`,
    // read out one character at a time, and a JWT broken after a dot
    `use ghp_${body.split('').join(' ')} please`, `use eyJ${body.slice(0, 15)}. ${body.slice(0, 15)}.${body.slice(0, 15)} please`,
    `use eyJ${'Ab12 '.repeat(22).trim()}.abc.def please`, 'the api key: xy123 is old', 'my API key = xy123',
    `use gh\np_${pieces} please`, 'the api ke\ny: xy123 is old', 'is https://zoom.us/j/123456789?pwd= Ab12 Cd34 still valid?',
    'is https://zoom.us/j/123456789? pwd=Ab12Cd34 still valid?', 'is https://zoom.us/j/123456789?pwd = Ab12Cd34 still valid?', `what about myghp_${pieces}?`, `what about myglpat-${body.slice(0, 10)} ${body.slice(10, 24)}?`,
    // what toModel finds on one line is refused too: the words after it may belong to it
    `what is ghp_${body} for`, 'the password: synthetic-pass is old']) {
    assert.equal(found(request), true, request);
  }
  for (const speech of ['what is blocked today?', 'what is blocked today?\nAnd who owns FCT-12?',
    'a risk-based plan for the ask-me-anything desk - please skip the task', 'ask Asia about the sk- prefix and ghp_ tokens please',
    'please check the sk- prefix in the documentation today', 'what does the sk- prefix mean in our redaction rules?',
    'we need to support xoxb- tokens in Slack', 'what is the cfk_ prefix used for in this project',
    'who is the bearer of the message about the release', 'who is the bearer of the message about FCT-12?',
    'is the bearer token in PR 42 expired?', 'which api key do we use for staging?', 'is https://zoom.us/j/123456789 still the right room?', 'task-1 is done and task-2 is waiting for the risk-based review of 3 cards', 'did FCT-12 and FCT-340 move to done on the 4th?']) {
    assert.equal(found(speech), false, speech);
  }
  // a 64 KiB line stays linear: 16 KiB takes a quarter of the time, not a sixteenth
  for (const unit of ['sk- ab ', 'sk-!', 'sk- ']) {
    const time = (length) => {
      const line = unit.repeat(Math.ceil(length / unit.length)).slice(0, length);
      let best = Infinity;
      for (let run = 0; run < 3; run++) {
        const started = process.hrtime.bigint();
        assert.equal(found(line), false);
        best = Math.min(best, Number(process.hrtime.bigint() - started) / 1e6);
      }
      return best;
    };
    const [small, large] = [time(16384), time(65536)];
    assert.ok(large < Math.max(small, 5) * 10 && large < 2000, `${unit}: ${small} ms then ${large} ms`);
  }
});

// #128: doubled carriage returns inside a marker split at the eviction
test('a doubled carriage return before a blank evicted line does not complete a false PEM END', () => {
  const r = makeRedactor([]);
  agreesWithWindow(r, ['-----BEGIN KEY-----', '-----EN\r\r', '', 'D KEY-----', 'short payload'], 2);
});

test('a carried carriage return does not let a 65-character PEM END label fit the limit', () => {
  const r = makeRedactor([]);
  const x = 'A '.repeat(31);
  agreesWithWindow(r, ['-----BEGIN ' + x + 'Y-----', '-----END ' + x + '\r\r', 'Y-----', 'short payload'], 2);
});

// web/shares.js over several refreshes. Without `exact` this is the eager carry alone, which is what main rendered.
function evictedInBatches(r, batches, kept, union = true) {
  let state = { openLabel: null, partialMarker: '' };
  for (const dropped of batches) state = r.pemSpans(dropped.join('\n'), state.openLabel, state.partialMarker, true, union ? state.exact : undefined);
  return r.logSafeWindow(kept, { pemOpen: state.openLabel, partialMarker: state.partialMarker, pemExact: union ? state.exact : undefined });
}

test('a false PEM opener from one eviction does not unmask a payload after the next', () => {
  const r = makeRedactor([]);
  const out = evictedInBatches(r, [['-----BEG\r\r', ''], ['IN A-----', '-----EN\r\r', '']],
    ['D A-----', '-----BEGIN B-----', '-----END A-----', 'short payload']);
  assert.equal(out[3], '[redacted]');
});

test('the evicted view never shows a line that the eager carry alone masks (fixed seed)', () => {
  const r = makeRedactor([]);
  let seed = 128;
  const rnd = (n) => { // mulberry32
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
  const long = 'A '.repeat(31) + 'Y-----';
  const markers = ['-----BEGIN KEY-----', '-----END KEY-----', '-----BEGIN ' + long, '-----END ' + long];
  const eols = ['', '\r', '\r\r'];
  const plain = ['short payload', 'short payload token=abcdef', '', '  ', '\r', 'dummy\r', 'IN X-----END KEY-----', 'f'.repeat(80), 'ab~'.repeat(14)];
  for (let round = 0; round < 3000; round++) {
    const lines = [];
    for (let i = 2 + rnd(5); i > 0; i--) {
      if (rnd(2)) {
        const marker = markers[rnd(4)];
        const at = rnd(marker.length + 1);
        lines.push(marker.slice(0, at) + eols[rnd(3)]);
        if (rnd(3) === 0) lines.push(['', ' ', '\r', ' \r'][rnd(4)]);
        lines.push(marker.slice(at) + eols[rnd(3)]);
      } else lines.push(plain[rnd(plain.length)]);
    }
    const keep = 1 + rnd(lines.length - 1);
    const batches = [];
    for (let at = 0; at < lines.length - keep;) {
      const size = 1 + rnd(3);
      batches.push(lines.slice(at, Math.min(at + size, lines.length - keep)));
      at += size;
    }
    const kept = lines.slice(-keep);
    const eager = evictedInBatches(r, batches, kept, false);
    // every piece still visible in the evicted view is visible in the eager view too
    evictedInBatches(r, batches, kept).forEach((line, i) => {
      for (const piece of line.split('[redacted]')) assert.ok(eager[i].includes(piece), JSON.stringify([batches, kept, i]));
    });
  }
});

function rollingLog(r, keep) {
  let held = [];
  let sticky;
  let pem = {};
  return (batch) => {
    held.push(...batch);
    if (held.length > keep) {
      const spansOut = [];
      r.logSafeWindow(held, { ...pem, sticky, spansOut });
      const dropped = held.splice(0, held.length - keep);
      const state = r.pemSpans(dropped.join('\n'), pem.pemOpen, pem.partialMarker, true, pem.pemExact);
      pem = { pemOpen: state.openLabel, partialMarker: state.partialMarker, pemExact: state.exact };
      sticky = spansOut.slice(-keep);
    }
    const spansOut = [];
    const render = r.logSafeWindow(held, sticky ? { ...pem, sticky, spansOut } : pem);
    if (sticky) sticky = spansOut;
    return { render, spansOut, held, pem };
  };
}

test('#139 (a) the first oversized batch keeps the entire recognised chain masked', () => {
  const push = rollingLog(makeRedactor([]), 400);
  const { render } = push(['f'.repeat(80), ...Array(200).fill('ab~'.repeat(14)),
    'shortpayload', ...Array(199).fill('')]);
  assert.equal(render.length, 400);
  for (const line of render.slice(0, 201)) assert.equal(line, '[redacted]');
});

test('#139 (b) a chain masks a continuation arriving after seed eviction', () => {
  for (const cr of ['', '\r']) {
    const push = rollingLog(makeRedactor([]), 400);
    const chain = 'ab~'.repeat(14) + cr;
    push(['f'.repeat(80) + cr, ...Array(399).fill(chain)]);
    push([chain]);
    assert.equal(push(['shortpayload' + cr]).render.at(-1), '[redacted]' + cr);
  }
});

test('#139 (c) a split token retains its exact mask after losing its prefix', () => {
  for (const cr of ['', '\r']) {
    for (const [prefix, suffix] of [['f'.repeat(41), 'a'.repeat(39)], ['Bearer', 'z'.repeat(20)]]) {
      const push = rollingLog(makeRedactor([]), 1);
      const { render } = push([prefix + cr, '  ' + suffix + ' trailing prose' + cr]);
      assert.deepEqual(render, ['  [redacted] trailing prose' + cr]);
    }
  }
});

test('#139 (d) spans follow provider items across embedded newlines and evictions', () => {
  const push = rollingLog(makeRedactor([]), 2);
  const chain = 'ab~'.repeat(14);
  const item = chain + ' visible\n😀 ' + 'f'.repeat(80);
  const first = push(['f'.repeat(80), item, chain]);
  assert.deepEqual(first.spansOut[0], [[0, 42], [54, 134]]);
  assert.deepEqual(first.render, ['[redacted] visible', '😀 [redacted]', '[redacted]']);
  const next = push(['shortpayload']);
  assert.deepEqual(next.spansOut, [[[0, 42]], [[0, 12]]]);
  assert.deepEqual(next.render, ['[redacted]', '[redacted]']);
});

test('#139 (e) a retained long PEM end marker cannot extend a mask into harmless text', () => {
  const push = rollingLog(makeRedactor([]), 1);
  const label = 'LONG '.repeat(6) + 'KEY';
  assert.deepEqual(push(['-----BEGIN ' + label + '-----', '-----END ' + label + '-----']).render, ['[redacted]']);
  assert.deepEqual(push(['harmless']).render, ['harmless']);
});

test('#139 (f) sticky masks contain every retained-window non-PEM range (fixed seed)', () => {
  const r = makeRedactor([]);
  let seed = 139;
  const rnd = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * n);
  };
  const long = 'A '.repeat(31) + 'Y-----';
  const markers = ['-----BEGIN KEY-----', '-----END KEY-----', '-----BEGIN ' + long, '-----END ' + long];
  const plain = ['short payload', 'short payload token=abcdef', '', '  ', '\r', 'dummy\r',
    'IN X-----END KEY-----', 'f'.repeat(80), 'ab~'.repeat(14)];
  const cr = () => ['', '\r', '\r\r'][rnd(3)];
  for (let round = 0; round < 3000; round++) {
    const keep = 1 + rnd(6);
    const push = rollingLog(r, keep);
    for (let batch = 0; batch < 3; batch++) {
      const lines = [];
      const size = batch === 0 ? keep + 1 + rnd(3) : 1 + rnd(4);
      while (lines.length < size) {
        if (rnd(2)) lines.push(plain[rnd(plain.length)] + cr());
        else {
          const marker = markers[rnd(markers.length)];
          const at = rnd(marker.length + 1);
          lines.push(marker.slice(0, at) + cr());
          if (rnd(3) === 0) lines.push(['', ' ', '\r', ' \r'][rnd(4)]);
          lines.push(marker.slice(at) + cr());
        }
      }
      const { held, pem, spansOut } = push(lines);
      const fresh = [];
      r.logSafeWindow(held, { ...pem, spansOut: fresh });
      fresh.forEach((ranges, i) => {
        for (const [start, end] of ranges) {
          assert.ok(spansOut[i].some(([a, b]) => a <= start && end <= b), JSON.stringify({ round, batch, i, start, end }));
        }
      });
    }
  }
});
