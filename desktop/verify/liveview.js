'use strict';
// Helper for liveview.sh: a minimal RFB-over-WebSocket client and a headless noVNC page check.
//   node liveview.js open <wsurl>        print "refused" (closed), "open" (bytes within 10 s) or "silent" (neither)
//   node liveview.js hold <wsurl>        print "open <epoch ms>" then "closed <epoch ms>" when the server closes
//   node liveview.js key <wsurl>         handshake, send a KeyEvent, print "closed" or "open" (3 s later)
//   node liveview.js vnc <runner-url>   the runner's own /vnc/<id> upgrade over mTLS ($VERIFY_CERT, $VERIFY_KEY, $VERIFY_CA are file paths): print the status
//                                        code, then, on 101, hold the stream until killed and print "closed" when the runner ends it
//   node liveview.js page <pageurl>      load the noVNC page in headless Chrome ($VERIFY_CHROME); print "frame" or "noframe: <why>"
// The session cookie (name=value) is read from $LV_COOKIE (not argv), goes in a cookie header and is never printed.
const { parseCookies, parseOrigin, useDirectLoopbackTransport } = require('./origin.js');
const out = (s) => process.stdout.write(`${s}\n`);

function connect(url, headers) {
  useDirectLoopbackTransport(url);
  const ws = new WebSocket(url, { headers });
  ws.binaryType = 'arraybuffer';
  return ws;
}

// RFB 3.8 client handshake up to and including ClientInit; resolves once the server's ServerInit has arrived.
function handshake(ws) {
  return new Promise((resolve, reject) => {
    let buf = Buffer.alloc(0);
    let step = 0;
    ws.onmessage = (e) => {
      buf = Buffer.concat([buf, Buffer.from(e.data)]);
      for (;;) {
        if (step === 0 && buf.length >= 12) { buf = buf.subarray(12); ws.send(Buffer.from('RFB 003.008\n')); step = 1; continue; }
        if (step === 1 && buf.length >= 1) { const n = buf[0]; if (!n || buf.length < 1 + n) break; buf = buf.subarray(1 + n); ws.send(Buffer.from([1])); step = 2; continue; } // security: None
        if (step === 2 && buf.length >= 4) { buf = buf.subarray(4); ws.send(Buffer.from([1])); step = 3; continue; } // SecurityResult, ClientInit (shared)
        if (step === 3 && buf.length >= 24) { const len = buf.readUInt32BE(20); if (buf.length < 24 + len) break; resolve(); return; }
        break;
      }
    };
    ws.onerror = () => reject(new Error('socket error'));
    ws.onclose = () => reject(new Error('closed during handshake'));
  });
}

async function runPage(url, { cookie, chromium, executablePath }) {
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
  try {
    const origin = parseOrigin(url.match(/^https?:\/\/[^/?#]+/)?.[0]);
    const context = await browser.newContext({ serviceWorkers: 'block' });
    // WebSocket routing covers frames. Disable worker constructors in each frame before page code runs.
    await context.addInitScript(() => {
      for (const name of ['Worker', 'SharedWorker']) {
        Object.defineProperty(globalThis, name, { value: undefined, writable: false, configurable: false });
      }
    });
    await context.route('**/*', async route => {
      if (new URL(route.request().url()).origin !== origin) return route.abort();
      // Playwright does not route subsequent redirect hops. This page check needs a direct response.
      let response;
      try {
        response = await route.fetch({ maxRedirects: 0 });
        if ([301, 302, 303, 307, 308].includes(response.status())) await route.abort();
        else await route.fulfill({ response });
      } catch {
        await route.abort();
      } finally {
        await response?.dispose();
      }
    });
    await context.routeWebSocket('**/*', socket => {
      const destination = new URL(socket.url().replace(/^ws:/, 'http:').replace(/^wss:/, 'https:'));
      if (destination.origin === origin) socket.connectToServer();
      else return socket.close();
    });
    if (cookie) {
      const cookies = parseCookies(cookie, url);
      try { await context.addCookies(cookies); } catch { throw new Error('could not install session cookies'); }
    }
    const page = await context.newPage();
    await page.goto(url, { timeout: 30000 });
    // noVNC draws into a canvas; a frame is a canvas with at least one non-black pixel
    await page.waitForFunction(() => [...document.querySelectorAll('canvas')].some((c) => {
      if (!c.width || !c.height) return false;
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2]) return true;
      return false;
    }), null, { timeout: 30000 });
    out('frame');
  } catch (e) { out(`noframe: ${e.message.split('\n')[0]}`); } finally { await browser.close(); }
}

async function main() {
  const [mode, url] = process.argv.slice(2);
  const cookie = process.env.LV_COOKIE;
  if (!mode || !url) { console.error('usage: liveview.js open|hold|key|vnc|page <url>'); process.exit(2); }

  const headers = cookie ? { cookie } : {};
  if (mode === 'page') return runPage(url, { cookie, chromium: require('playwright-core').chromium, executablePath: process.env.VERIFY_CHROME });
  if (mode === 'vnc') {
    const { request } = require('node:https');
    const { readFileSync } = require('node:fs');
    const u = new URL(url);
    const req = request({ host: u.hostname, port: u.port, path: u.pathname, method: 'GET', headers: { Connection: 'Upgrade', Upgrade: 'rfactory-vnc' },
      cert: readFileSync(process.env.VERIFY_CERT), key: readFileSync(process.env.VERIFY_KEY), ca: readFileSync(process.env.VERIFY_CA) });
    req.on('upgrade', (res, socket) => { out(String(res.statusCode)); socket.on('data', () => {}); socket.on('close', () => { out('closed'); process.exit(0); }); socket.on('error', () => {}); });
    req.on('response', (res) => { out(String(res.statusCode)); process.exit(0); });
    req.on('error', (e) => { out(`error: ${e.message}`); process.exit(1); });
    req.end();
    return;
  }
  const ws = connect(url, headers);
  if (mode === 'open') {
    const t = setTimeout(() => { out('silent'); process.exit(0); }, 10000); // accepted but no bytes: not a refusal
    ws.onmessage = () => { clearTimeout(t); out('open'); process.exit(0); };
    ws.onclose = () => { clearTimeout(t); out('refused'); process.exit(0); };
    ws.onerror = () => {};
  } else if (mode === 'hold') {
    ws.onopen = () => out(`open ${Date.now()}`);
    ws.onclose = () => { out(`closed ${Date.now()}`); process.exit(0); };
    ws.onerror = () => {};
    ws.onmessage = () => {};
  } else if (mode === 'key') {
    await handshake(ws);
    let closed = false;
    ws.onclose = () => { closed = true; };
    ws.send(Buffer.from([4, 1, 0, 0, 0, 0, 0, 0x61])); // KeyEvent: down, key 'a'
    await new Promise((r) => setTimeout(r, 3000));
    out(closed ? 'closed' : 'open');
    process.exit(0);
  } else { console.error('unknown mode'); process.exit(2); }
}
module.exports = { runPage };
if (require.main === module) main().catch((e) => {
  if (e.exitCode === 2) console.error(e.message);
  else out(`error: ${e.message}`);
  process.exit(e.exitCode || 1);
});
