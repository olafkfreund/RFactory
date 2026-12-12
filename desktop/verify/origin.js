'use strict';

const { isIPv4 } = require('node:net');
const DEFAULT_CLUSTER_ORIGIN = 'https://rfactory.freundcloud.org.uk';

function parseOrigin(raw, { defaultOrigin = null, loopbackOnly = false } = {}) {
  if (raw === '' && defaultOrigin !== null) raw = defaultOrigin;
  const invalid = () => new Error('invalid server origin');
  if (typeof raw !== 'string' || /[\x00-\x1f\x7f\s\\?#@{}]/u.test(raw)) throw invalid();
  const parts = /^(https?):\/\/(\[::1\]|[^\[\]:/]+)(?::([0-9]+))?\/?$/.exec(raw);
  if (!parts) throw invalid();
  const [, scheme, host, port] = parts;
  if (port && (+port < 1 || +port > 65535)) throw invalid();
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(host.toLowerCase());
  if (!local && (scheme === 'http' || loopbackOnly)) throw new Error('loopback origin required');
  // Reject alternate IPv4 spellings before the URL parser expands octal, hex or shortened literals.
  const numericHost = /^(?:0x[0-9a-f]*|[0-9]+)(?:\.(?:0x[0-9a-f]*|[0-9]+))*\.?$/i.test(host);
  if (!local && numericHost && (!isIPv4(host) || host.startsWith('127.'))) throw invalid();
  let url;
  try { url = new URL(raw); } catch { throw invalid(); }
  if (!local && (url.hostname === 'localhost' || url.hostname === 'localhost.' || (isIPv4(url.hostname) && url.hostname.startsWith('127.')))) throw invalid();
  if (url.pathname !== '/' || url.username || url.password || url.search || url.hash) throw invalid();
  return url.origin;
}

// These CLI processes each open one target. Replace Node's startup proxy dispatcher
// before opening a loopback connection, including native WebSocket handshakes.
function useDirectLoopbackTransport(url) {
  const hostname = new URL(url).hostname.replace(/\.$/, '');
  const local = hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '[::1]'
    || (isIPv4(hostname) && hostname.startsWith('127.')) || /^\[::ffff:7f[0-9a-f]{2}:/.test(hostname);
  if (!local) return;
  const proxyFlag = /(?:^|\s)--use[-_]env[-_]proxy(?:=\S*)?(?=\s|$)/;
  const options = (process.env.NODE_OPTIONS || '').replace(/["\\]/g, '');
  if (process.env.NODE_USE_ENV_PROXY !== '1' && !process.execArgv.some(arg => proxyFlag.test(arg)) && !proxyFlag.test(options)) return;
  const { setGlobalProxyFromEnv } = require('node:http');
  if (typeof setGlobalProxyFromEnv !== 'function') {
    throw Object.assign(new Error('loopback connection refused in env-proxy mode'), { exitCode: 2 });
  }
  setGlobalProxyFromEnv({ ...process.env, no_proxy: '*', NO_PROXY: '*' });
}

function parseCookies(cookieHeader, url) {
  if (/[\r\n\0]/.test(cookieHeader)) throw new Error('invalid cookie');
  return cookieHeader.split(';').map(pair => pair.trim()).filter(Boolean).map(pair => {
    const equals = pair.indexOf('=');
    if (equals < 1) throw new Error('invalid cookie');
    return { name: pair.slice(0, equals), value: pair.slice(equals + 1), url };
  });
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const raw = args.pop();
  try {
    if (args.pop() !== '--' || args.some(flag => !['--default', '--loopback'].includes(flag))) throw new Error('invalid origin arguments');
    console.log(parseOrigin(raw, { defaultOrigin: args.includes('--default') ? DEFAULT_CLUSTER_ORIGIN : null, loopbackOnly: args.includes('--loopback') }));
  } catch (err) { console.error(err.message); process.exitCode = 2; }
}

module.exports = { DEFAULT_CLUSTER_ORIGIN, parseOrigin, parseCookies, useDirectLoopbackTransport };
