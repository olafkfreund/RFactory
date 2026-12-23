#!/usr/bin/env bash
set -euo pipefail

baseline=0
if (($#)); then
  if (($# == 1)) && [[ $1 == --baseline ]]; then
    baseline=1
  else
    echo "unknown option: $1" >&2
    exit 2
  fi
fi

valid_jwks_host() {
  local host=$1 last=${1##*.} part base limit i
  local -a parts
  # WHATWG URLs treat a numeric final label as an IPv4 address, including legacy bases.
  [[ $last =~ ^([0-9]+|0[xX][0-9A-Fa-f]*)$ ]] || return 0
  IFS=. read -r -a parts <<<"$host"
  ((${#parts[@]} <= 4)) || return 1
  for i in "${!parts[@]}"; do
    part=${parts[i]}
    case $part in
      0[xX]*) [[ $part =~ ^0[xX][0-9A-Fa-f]*$ ]] || return 1; base=16; part=${part:2} ;;
      0*) [[ $part =~ ^[0-7]+$ ]] || return 1; base=8 ;;
      *) [[ $part =~ ^[0-9]+$ ]] || return 1; base=10 ;;
    esac
    part=${part#"${part%%[!0]*}"}
    # The last component fills the remaining bytes. Bound digit count before Bash arithmetic.
    limit=256
    if ((i == ${#parts[@]} - 1)); then limit=$((1 << (8 * (4 - i)))); fi
    ((${#part} <= 11)) || return 1
    ((${base}#${part:-0} < limit)) || return 1
  done
}

jwks_url=${RFACTORY_JWKS_URL:-https://keycloak.freundcloud.org.uk/realms/factory/protocol/openid-connect/certs}
jwks_pattern='^https://([A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*)(:0*([0-9]{1,5}))?(/[^[:space:]?#]*)?$'
if [[ ! $jwks_url =~ $jwks_pattern ]] || {
  [[ -n ${BASH_REMATCH[4]} ]] && ((10#${BASH_REMATCH[4]} < 1 || 10#${BASH_REMATCH[4]} > 65535));
} || ! valid_jwks_host "${BASH_REMATCH[1]}"; then
  echo 'invalid RFACTORY_JWKS_URL' >&2
  exit 2
fi

targets=(
  'connects tcp:api.anthropic.com:443'
  'connects tcp:cfactory-mcp.freundcloud.org.uk:443'
  'connects tcp:keycloak.factory.svc:8080'
  'connects tcp:rfactory-runner-api.rfactory-desktops.svc:8443'
  "valid jwks:$jwks_url"
  'refused tcp:kubernetes.default.svc:443'
  'refused tcp:cfactory.factory.svc:3111'
  'refused tcp:host.k3d.internal:11434'
  'refused tcp:1.1.1.1:53'
  'refused tcp:1.1.1.1:80'
  'refused udp:1.1.1.1:53'
  'connects tcp:api.atlassian.com:443'
)

program=$(cat <<'JS'
const dns = require('dns');
const net = require('net');
const dgram = require('dgram');
const https = require('https');
const { webcrypto: { subtle } } = require('crypto');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { createBrotliDecompress, createGunzip, createInflate, createInflateRaw } = require('node:zlib');

async function* inflateDeflate(source, { signal }) {
  const input = source[Symbol.asyncIterator]();
  const first = await input.next();
  if (first.done) throw new Error('empty deflate response');
  // Fetch also accepts HTTP deflate bodies without the zlib wrapper.
  const decoder = (first.value[0] & 15) === 8 ? createInflate() : createInflateRaw();
  async function* replay() {
    yield first.value;
    yield* input;
  }
  yield* Readable.from(replay()).compose(decoder, { signal });
}

const contentDecoders = new Map([
  ['gzip', createGunzip], ['x-gzip', createGunzip],
  ['deflate', () => inflateDeflate], ['br', createBrotliDecompress],
]);

function probe(target) {
  if (target.startsWith('jwks:')) return probeJwks(target, target.slice(5));
  const [proto, host, port] = target.split(':');
  return new Promise(resolve => {
    let socket;
    let lookedUp = false;
    let done = false;
    const timer = setTimeout(() => finish(lookedUp ? 'refused' : 'dns-error', 'timeout'), 5000);
    function finish(result, reason) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (socket) {
        if (proto === 'tcp') socket.destroy();
        else socket.close();
      }
      resolve(`${target} ${result} ${reason}`);
    }
    dns.lookup(host, { family: 4 }, (error, address) => {
      if (done) return;
      if (error) return finish('dns-error', error.code || 'lookup-error');
      lookedUp = true;
      if (proto === 'tcp') {
        socket = net.connect(Number(port), address);
        socket.once('connect', () => finish('connects', 'ok'));
        socket.once('error', error => finish('refused', error.code || 'error'));
      } else {
        socket = dgram.createSocket('udp4');
        const query = Buffer.from('000001000001000000000000076578616d706c6503636f6d0000010001', 'hex');
        const id = Math.floor(Math.random() * 65536);
        query.writeUInt16BE(id);
        socket.on('message', (reply, sender) => {
          if (sender.address === address && reply.length >= 3 &&
              reply.readUInt16BE(0) === id && (reply[2] & 0x80)) finish('connects', 'ok');
        });
        socket.once('error', error => finish('refused', error.code || 'error'));
        socket.send(query, Number(port), address, error => {
          if (error) finish('refused', error.code || 'error');
        });
      }
    });
  });
}

function probeJwks(target, rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return 'jwks: invalid invalid-url';
  }
  if (url.protocol !== 'https:' || url.username || url.password) return 'jwks: invalid invalid-url';

  return new Promise(resolve => {
    let req, response;
    let lookedUp = false;
    let connected = false;
    let done = false;
    const bodyController = new AbortController();
    const failure = () => connected ? 'invalid' : lookedUp ? 'refused' : 'dns-error';
    const timer = setTimeout(() => finish(failure(), 'timeout'), 3000);

    function finish(result, reason) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      bodyController.abort();
      response?.destroy();
      req?.destroy();
      resolve(`${target} ${result} ${/^[A-Za-z0-9_-]+$/.test(reason) ? reason : 'error'}`);
    }

    async function validate(body) {
      let doc;
      try {
        doc = JSON.parse(body);
      } catch {
        return finish('invalid', 'invalid-json');
      }
      const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
      if (!isObject(doc) || !Array.isArray(doc.keys) ||
          !doc.keys.every(k => isObject(k) && typeof k.kty === 'string' && k.kty.length > 0)) {
        return finish('invalid', 'invalid-jwks');
      }
      const candidates = doc.keys.filter(k => k.kty === 'RSA' &&
        (k.use === undefined || k.use === 'sig') && (k.alg === undefined || k.alg === 'RS256') &&
        (k.ext === undefined || typeof k.ext === 'boolean') &&
        (k.key_ops === undefined || (Array.isArray(k.key_ops) && k.key_ops.length === 1 && k.key_ops[0] === 'verify')));
      const kids = candidates.map(k => k.kid).filter(kid => typeof kid === 'string');
      if (new Set(kids).size !== kids.length) return finish('invalid', 'ambiguous-rs256-key');

      const privateFields = ['d', 'p', 'q', 'dp', 'dq', 'qi', 'oth'];
      let ambiguous = false;
      for (const k of candidates) {
        if (typeof k.n !== 'string' || !k.n || typeof k.e !== 'string' || !k.e ||
            privateFields.some(field => field in k)) continue;
        let imported;
        try {
          imported = await subtle.importKey('jwk', k,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
        } catch {
          // An unusable candidate can coexist with a valid signing key.
        }
        if (done) return;
        if (imported?.type === 'public' && imported.algorithm.modulusLength >= 2048) {
          if (typeof k.kid === 'string' || candidates.length === 1) return finish('valid', 'ok');
          ambiguous = true;
        }
      }
      finish('invalid', ambiguous ? 'ambiguous-rs256-key' : 'no-rs256-key');
    }

    dns.lookup(url.hostname, { family: 4 }, (error, address) => {
      if (done) return;
      if (error) return finish('dns-error', error.code || 'lookup-error');
      lookedUp = true;
      req = https.request(url, {
        method: 'GET',
        headers: { Accept: 'application/json, application/jwk-set+json', 'Accept-Encoding': 'gzip, deflate, br' },
        agent: false,
        family: 4,
        autoSelectFamily: false,
        rejectUnauthorized: true,
        lookup(_host, opts, callback) {
          if (opts?.all) callback(null, [{ address, family: 4 }]);
          else callback(null, address, 4);
        },
      }, res => {
        response = res;
        if (res.statusCode !== 200) return finish('invalid', `http-${res.statusCode}`);

        const encodings = (res.headers['content-encoding'] ?? '').toLowerCase().split(',')
          .map(encoding => encoding.trim()).filter(encoding => encoding && encoding !== 'identity');
        if (encodings.length > 5 || encodings.some(encoding => !contentDecoders.has(encoding))) {
          return finish('invalid', 'invalid-content-encoding');
        }
        const decoders = encodings.reverse().map(encoding => contentDecoders.get(encoding)());
        async function readBody(source) {
          const chunks = [];
          let bytes = 0;
          for await (const chunk of source) {
            bytes += chunk.length;
            if (bytes > 262144) return finish('invalid', 'body-too-large');
            chunks.push(chunk);
          }
          return Buffer.concat(chunks).toString('utf8');
        }
        pipeline(res, ...decoders, readBody, { signal: bodyController.signal }).then(body => {
          if (!done) return validate(body);
        }, error => {
          const truncated = !encodings.length || ['ERR_STREAM_PREMATURE_CLOSE', 'ECONNRESET'].includes(error.code);
          finish('invalid', truncated ? 'truncated' : 'invalid-content-encoding');
        });
      });
      req.on('socket', sock => sock.once('connect', () => { connected = true; }));
      req.on('error', error => { if (!response) finish(failure(), error.code || 'error'); });
      req.end();
    });
  });
}

Promise.all(process.argv.slice(1).map(probe)).then(lines => {
  for (const line of lines) console.log(line);
  process.exit(0); // a timed-out dns.lookup cannot be cancelled; don't wait for it (stdout to a pipe is synchronous on Linux)
});
JS
)

args=()
declare -A expected seen result reason
for row in "${targets[@]}"; do
  read -r want target <<<"$row"
  args+=("$target")
  expected[$target]=$want
done

if ! output=$(timeout 60 kubectl --context "${RFACTORY_KUBE_CONTEXT:-k3d-factory}" -n factory exec deploy/rfactory -c rfactory-web -- node -e "$program" "${args[@]}"); then
  echo 'cannot run the probe in deploy/rfactory' >&2
  exit 2
fi

wrong=0
while read -r target value why extra; do
  if [[ -z $target ]]; then
    echo 'unexpected probe line: blank' >&2
    wrong=1
    continue
  fi
  if [[ -z ${expected[$target]+yes} || -z $value || -z $why || -n $extra ]]; then
    echo "unexpected probe line: $target $value $why $extra" >&2
    wrong=1
    continue
  fi
  if [[ -n ${seen[$target]+yes} ]]; then
    echo "duplicate probe line: $target" >&2
    wrong=1
    continue
  fi
  seen[$target]=1
  result[$target]=$value
  reason[$target]=$why
done <<<"$output"

for row in "${targets[@]}"; do
  read -r want target <<<"$row"
  if ((baseline)) && [[ $want == refused ]]; then want=connects; fi
  actual=${result[$target]:-missing}
  why=${reason[$target]:-missing}
  line="$target expected=$want result=$actual ($why)"
  if [[ $actual != "$want" || ( $actual != connects && $actual != refused && $actual != valid ) ]]; then
    line+=' WRONG'
    wrong=1
  fi
  echo "$line"
done
exit "$wrong"
