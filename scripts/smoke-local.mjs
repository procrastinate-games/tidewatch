// The platform's browser check, repeated with the Chrome already on this computer: dist/ at
// 960 x 600 without a graphics card, no unhandled page error, no failed request, a visible
// canvas. No window and no sound. Set CHROME to use another binary.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve('dist');
const binary = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png' };
// As the platform's server: a missing file is an error, not the start page.
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://local').pathname);
  const file = resolve(root, `.${path.endsWith('/') ? `${path}index.html` : path}`);
  if (!file.startsWith(root + sep) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
    .end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const profile = mkdtempSync(join(tmpdir(), 'smoke-'));
const chrome = spawn(binary, [`--user-data-dir=${profile}`, '--remote-debugging-port=0',
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--mute-audio',
  '--no-first-run', '--use-mock-keychain', 'about:blank'], { stdio: 'ignore' });
const errors = [];
try {
  const note = join(profile, 'DevToolsActivePort');
  while (!existsSync(note)) await sleep(200);
  await sleep(300);
  const port = readFileSync(note, 'utf8').split('\n')[0];
  const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  const socket = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  const waiting = new Map();
  let last = 0;
  let busy = Date.now();
  socket.onmessage = ({ data }) => {
    const { id, result, method, params } = JSON.parse(data);
    if (id) return waiting.get(id)(result);
    if (method?.startsWith('Network.')) busy = Date.now();
    if (method === 'Runtime.exceptionThrown') {
      errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    }
    if (method === 'Network.responseReceived' && params.response.status >= 400) {
      errors.push(`HTTP ${params.response.status}: ${params.response.url}`);
    }
  };
  const send = (method, params = {}) => new Promise((done) => {
    waiting.set(++last, done);
    socket.send(JSON.stringify({ id: last, method, params }));
  });
  for (const domain of ['Page', 'Runtime', 'Network']) await send(`${domain}.enable`);
  await send('Emulation.setDeviceMetricsOverride',
    { width: 960, height: 600, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
  do await sleep(250); while (Date.now() - busy < 1000);
  await sleep(4000);
  const { result } = await send('Runtime.evaluate', { returnByValue: true, expression:
    `[...document.querySelectorAll('canvas')].some((c) => c.width > 0 && c.height > 0
      && c.getBoundingClientRect().width > 0)` });
  if (!result.value) errors.push('No visible canvas');
  socket.close();
} finally {
  const gone = new Promise((done) => chrome.once('exit', done));
  chrome.kill();
  await Promise.race([gone, sleep(10_000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  server.closeAllConnections();
  server.close();
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('✓ the game starts, with a visible canvas, no page errors and no failed requests');
