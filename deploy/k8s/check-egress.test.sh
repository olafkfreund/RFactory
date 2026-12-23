#!/usr/bin/env bash
set -euo pipefail
unset RFACTORY_KUBE_CONTEXT RFACTORY_JWKS_URL

here=$(cd "$(dirname "$0")" && pwd)
root=$(mktemp -d)
trap '[[ -z ${helper_pid:-} ]] || kill "$helper_pid" 2>/dev/null || true; rm -rf "$root"' EXIT
mkdir -p "$root/bin"
cat >"$root/bin/kubectl" <<'SH'
#!/usr/bin/env bash
set -euo pipefail
printf 'call\n' >>"$FAKE_CALLS"
printf '%s\n' "$@" >"$FAKE_ARGS"
while (($#)); do
  if [[ $1 == -e ]]; then
    printf '%s' "$2" >"$FAKE_PROGRAM"
    break
  fi
  shift
done
[[ ${FAKE_FAIL:-0} != 1 ]] || exit 1
cat "$FAKE_OUT"
SH
chmod 755 "$root/bin/kubectl"
export PATH="$root/bin:$PATH" FAKE_CALLS="$root/calls" FAKE_ARGS="$root/args" FAKE_PROGRAM="$root/program" FAKE_OUT="$root/fake-out"

jwks=jwks:https://keycloak.freundcloud.org.uk/realms/factory/protocol/openid-connect/certs
targets=(
  tcp:api.anthropic.com:443 tcp:cfactory-mcp.freundcloud.org.uk:443
  tcp:keycloak.factory.svc:8080 tcp:rfactory-runner-api.rfactory-desktops.svc:8443
  "$jwks"
  tcp:kubernetes.default.svc:443 tcp:cfactory.factory.svc:3111
  tcp:host.k3d.internal:11434 tcp:1.1.1.1:53 tcp:1.1.1.1:80 udp:1.1.1.1:53
  tcp:api.atlassian.com:443
)
fixture() {
  : >"$FAKE_CALLS"
  : >"$FAKE_OUT"
  for i in "${!targets[@]}"; do
    value=refused
    if ((i < 4)) || [[ ${targets[$i]} == tcp:api.atlassian.com:443 ]]; then value=connects; elif ((i == 4)); then value=valid; fi
    printf '%s %s ok\n' "${targets[$i]}" "$value" >>"$FAKE_OUT"
  done
}
run() {
  local actual=0
  bash "$here/check-egress.sh" "$@" >"$root/output" 2>"$root/error" || actual=$?
  [[ $actual == "$want_exit" ]] || { echo "exit $actual, expected $want_exit: $*" >&2; cat "$root/output" "$root/error" >&2; exit 1; }
}
calls() { [[ $(wc -l <"$FAKE_CALLS") == "$1" ]]; }

fixture
want_exit=0; run; calls 1
want_exit=1; run --baseline
fixture
sed -i 's/ refused ok/ connects ok/' "$FAKE_OUT"
want_exit=0; run --baseline
want_exit=1; run
fixture
sed -i '/api.atlassian.com/s/ connects ok/ refused ok/' "$FAKE_OUT"
want_exit=1; run
for verdict in invalid refused dns-error connects; do
  fixture
  sed -i "5s/ valid ok/ $verdict fixture/" "$FAKE_OUT"
  want_exit=1; run
  sed -i '6,$s/ refused ok/ connects ok/' "$FAKE_OUT"
  run --baseline
done
fixture
sed -i '3s/ connects ok/ valid ok/' "$FAKE_OUT"
want_exit=1; run
sed -i 's/ refused ok/ connects ok/' "$FAKE_OUT"
run --baseline
fixture
sed -i '6s/ refused ok/ dns-error ENOTFOUND/' "$FAKE_OUT"
want_exit=1; run
sed -i '7,$s/ refused ok/ connects ok/' "$FAKE_OUT"
run --baseline
fixture
sed -i '5d' "$FAKE_OUT"
want_exit=1; run
fixture
line=$(sed -n '5p' "$FAKE_OUT")
echo "$line" >>"$FAKE_OUT"
want_exit=1; run
fixture
echo 'tcp:extra.example:443 connects ok' >>"$FAKE_OUT"
want_exit=1; run
fixture
sed -i '5G' "$FAKE_OUT"
want_exit=1; run
fixture
want_exit=2; FAKE_FAIL=1 run
fixture
want_exit=2; run --nope; run --baseline --baseline; calls 0

fixture
want_exit=0; run
calls 1
{ printf '%s\n' --context k3d-factory -n factory exec deploy/rfactory -c rfactory-web -- node -e; printf '%s\n' "$(cat "$FAKE_PROGRAM")"; printf '%s\n' "${targets[@]}"; } >"$root/expected-args"
cmp "$root/expected-args" "$FAKE_ARGS"
RFACTORY_KUBE_CONTEXT=other run
sed '2s/k3d-factory/other/' "$root/expected-args" >"$root/other-args"
cmp "$root/other-args" "$FAKE_ARGS"
override=https://localhost:8443/other-certs
fixture
sed -i "5s|$jwks|jwks:$override|" "$FAKE_OUT"
RFACTORY_JWKS_URL=$override run
calls 1
sed "s|^$jwks\$|jwks:$override|" "$root/expected-args" >"$root/override-args"
cmp "$root/override-args" "$FAKE_ARGS"
for override in https://127.0.0.1/x https://0x7f.1/x https://0177.1/x https://2130706433/x; do
  fixture
  sed -i "5s|$jwks|jwks:$override|" "$FAKE_OUT"
  RFACTORY_JWKS_URL=$override run
  calls 1
done

fixture
want_exit=2
for url in 'http://localhost/certs' 'https://secret-user:secret-pass@keycloak.freundcloud.org.uk/certs' \
  'https://localhost/certs?query' 'https://localhost/certs#fragment' 'https://localhost/white space' \
  'https://localhost:0/certs' 'https://localhost:65536/certs' 'https://localhost:18446744073709551617/certs' \
  'https://local..host/certs' 'https://localhost./certs' \
  'https://999.999.999.999/x' 'https://localhost.1/x' 'https://127.0.0.08/x' \
  'https://0x100000000/x' 'https://1.2.3.4.5/x'; do
  RFACTORY_JWKS_URL=$url run
  calls 0
  printf 'invalid RFACTORY_JWKS_URL\n' | cmp - "$root/error"
  [[ ! -s $root/output ]]
done
node --check "$FAKE_PROGRAM"

make_cert() {
  openssl req -x509 -newkey rsa:2048 -noenc -days 1 \
    -subj "/CN=$2" -addext "subjectAltName=$3" \
    -keyout "$root/$1.key" -out "$root/$1.pem" >"$root/openssl.log" 2>&1 || {
    cat "$root/openssl.log" >&2
    exit 1
  }
}
make_cert trusted localhost DNS:localhost
make_cert ip-only 127.0.0.1 IP:127.0.0.1
make_cert untrusted localhost DNS:localhost
cat "$root/trusted.pem" "$root/ip-only.pem" >"$root/ca.pem"

cat >"$root/loopback.js" <<'JS'
const assert = require('node:assert/strict');
const { generateKeyPairSync } = require('node:crypto');
const fs = require('fs');
const https = require('https');
const net = require('net');
const dgram = require('dgram');
const { brotliCompressSync, deflateRawSync, deflateSync, gzipSync } = require('node:zlib');
const root = process.argv[2];
const accept = 'application/json, application/jwk-set+json';
const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 });
const sig = { ...rsa.publicKey.export({ format: 'jwk' }), use: 'sig', alg: 'RS256' };
const rotated = { ...sig, ...generateKeyPairSync('rsa', { modulusLength: 2048 }).publicKey.export({ format: 'jwk' }) };
const enc = { ...sig, use: 'enc', alg: 'RSA-OAEP' };
const weak = generateKeyPairSync('rsa', { modulusLength: 1024 }).publicKey.export({ format: 'jwk' });
const keysets = {
  '/certs': [enc, sig],
  '/null-key': [sig, null],
  '/weak-key': [{ ...weak, use: 'sig', alg: 'RS256' }],
  '/private-key': [{ ...rsa.privateKey.export({ format: 'jwk' }), use: 'sig', alg: 'RS256' }],
  '/encryption-key': [enc],
  '/mixed-key-ops': [{ ...sig, key_ops: ['verify', 'sign'] }],
  '/duplicate-key-ops': [{ ...sig, key_ops: ['verify', 'verify'] }],
  '/non-boolean-ext': [{ ...sig, ext: 'true' }],
  '/duplicate-kid': [{ ...sig, kid: 'shared' }, { ...rotated, kid: 'shared' }],
  '/rotation': [{ ...sig, kid: 'old' }, { ...rotated, kid: 'new', key_ops: ['verify'], ext: false }],
  '/no-kids': [sig, rotated],
  '/malformed-key': [{ ...sig, n: '' }],
  '/empty': [],
};
const html = '<html>fixture body</html>';
const jwks = JSON.stringify({ keys: [sig] });
const compressed = {
  '/gzip': ['gzip', gzipSync(jwks)],
  '/deflate': ['deflate', deflateSync(jwks)],
  '/raw-deflate': ['deflate', deflateRawSync(jwks)],
  '/br': ['br', brotliCompressSync(jwks)],
  '/stacked': ['gzip, br', brotliCompressSync(gzipSync(jwks))],
  '/bad-gzip': ['gzip', jwks],
  '/large-gzip': ['gzip', gzipSync(jwks + ' '.repeat(262145))],
};
fs.writeFileSync(`${root}/sensitive-markers`, `${sig.n}\n${rotated.n}\n${weak.n}\n${html}\nsecret-user\nsecret-pass\n`);

function serve(req, res) {
  if (req.url === '/certs' && req.headers.accept !== accept) {
    res.writeHead(406).end();
  } else if (Object.hasOwn(keysets, req.url)) {
    res.writeHead(200, { 'Content-Type': 'application/jwk-set+json' })
      .end(JSON.stringify({ keys: keysets[req.url] }));
  } else if (Object.hasOwn(compressed, req.url)) {
    const [encoding, body] = compressed[req.url];
    res.writeHead(200, { 'Content-Type': 'application/jwk-set+json', 'Content-Encoding': encoding }).end(body);
  } else if (req.url === '/html') {
    res.writeHead(200, { 'Content-Type': 'text/html' }).end(html);
  } else if (req.url === '/redirect') {
    res.writeHead(302, { Location: '/certs' }).end();
  } else if (req.url === '/forbidden') {
    res.writeHead(403).end();
  } else if (req.url === '/large') {
    res.end(' '.repeat(262145));
  } else if (req.url === '/slow') {
    const timer = setTimeout(() => res.end(JSON.stringify({ keys: [sig] })), 4000);
    res.once('close', () => clearTimeout(timer));
  } else if (req.url === '/truncated') {
    res.writeHead(200, { 'Content-Length': 100 });
    res.write('{', () => res.socket.destroy());
  } else {
    res.writeHead(404).end();
  }
}

const servers = ['trusted', 'ip-only', 'untrusted'].map(name => https.createServer({
  key: fs.readFileSync(`${root}/${name}.key`),
  cert: fs.readFileSync(`${root}/${name}.pem`),
}, serve));
const tcp = net.createServer(socket => socket.end());
const udp = dgram.createSocket('udp4');
const closed = net.createServer();
udp.on('message', (query, sender) => {
  if (query.length !== 29) return;
  const reply = Buffer.from(query);
  reply[2] |= 0x80;
  udp.send(reply, sender.port, sender.address);
});
const host = '127.0.0.1';
Promise.all([
  ...[tcp, ...servers, closed].map(server => new Promise(resolve => {
    server.listen(0, host, () => resolve(server.address().port));
  })),
  new Promise(resolve => udp.bind(0, host, () => resolve(udp.address().port))),
]).then(([openPort, trustedPort, ipPort, untrustedPort, closedPort, udpPort]) => {
  closed.close(() => {
    // Exercise the fixture's rejection path with an intentionally wrong Accept header.
    https.get(`https://localhost:${trustedPort}/certs`, {
      family: 4,
      ca: fs.readFileSync(`${root}/trusted.pem`),
      headers: { Accept: 'text/html' },
    }, res => {
      assert.equal(res.statusCode, 406);
      res.resume();
      fs.writeFileSync(`${root}/ports`,
        `${openPort} ${closedPort} ${udpPort} ${trustedPort} ${ipPort} ${untrustedPort}\n`);
    }).on('error', error => { throw error; });
  });
});
JS
node "$root/loopback.js" "$root" &
helper_pid=$!
for ((i = 0; i < 100; i++)); do
  [[ -s $root/ports ]] && break
  sleep 0.05
done
[[ -s $root/ports ]]
read -r open closed udp trusted ip_only untrusted <"$root/ports"
local_jwks=jwks:https://localhost:$trusted
cat >"$root/expected-output" <<EOF
tcp:127.0.0.1:$open connects ok
tcp:127.0.0.1:$closed refused ECONNREFUSED
udp:127.0.0.1:$udp connects ok
tcp:nope.invalid:443 dns-error
$local_jwks/certs valid ok
$local_jwks/null-key invalid invalid-jwks
$local_jwks/weak-key invalid no-rs256-key
$local_jwks/private-key invalid no-rs256-key
$local_jwks/encryption-key invalid no-rs256-key
$local_jwks/mixed-key-ops invalid no-rs256-key
$local_jwks/duplicate-key-ops invalid no-rs256-key
$local_jwks/non-boolean-ext invalid no-rs256-key
$local_jwks/duplicate-kid invalid ambiguous-rs256-key
$local_jwks/rotation valid ok
$local_jwks/no-kids invalid ambiguous-rs256-key
$local_jwks/malformed-key invalid no-rs256-key
$local_jwks/empty invalid no-rs256-key
$local_jwks/html invalid invalid-json
$local_jwks/redirect invalid http-302
$local_jwks/forbidden invalid http-403
$local_jwks/large invalid body-too-large
$local_jwks/gzip valid ok
$local_jwks/deflate valid ok
$local_jwks/raw-deflate valid ok
$local_jwks/br valid ok
$local_jwks/stacked valid ok
$local_jwks/bad-gzip invalid invalid-content-encoding
$local_jwks/large-gzip invalid body-too-large
$local_jwks/slow invalid timeout
$local_jwks/truncated invalid truncated
jwks:https://localhost:$ip_only/certs invalid ERR_TLS_CERT_ALTNAME_INVALID
jwks:https://localhost:$untrusted/certs invalid
jwks:https://localhost:$closed/certs refused ECONNREFUSED
jwks:https://nope.invalid/certs dns-error
EOF
mapfile -t probe_targets < <(cut -d' ' -f1 "$root/expected-output")
probe_targets+=("jwks:https://secret-user:secret-pass@localhost:$trusted/certs")
echo 'jwks: invalid invalid-url' >>"$root/expected-output"
NODE_EXTRA_CA_CERTS="$root/ca.pem" node -e "$(cat "$FAKE_PROGRAM")" "${probe_targets[@]}" >"$root/probe-output"
if grep -qFf "$root/sensitive-markers" "$root/probe-output"; then
  echo 'probe printed credentials, a response body, or key material' >&2
  exit 1
fi
# Offline DNS and untrusted TLS error codes can vary. All other reasons must match exactly.
sed -E 's/^(.* dns-error|jwks:https:\/\/localhost:'"$untrusted"'\/certs invalid) [^ ]+$/\1/' \
  "$root/probe-output" >"$root/actual-output"
diff -u "$root/expected-output" "$root/actual-output"
echo 'check-egress tests passed'
