// Build the harness, serve it, and screenshot every state with the locally
// installed Chrome at 400×600 plus a 2× variant. No new dependency.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATE_NAMES } from './state-names.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POPUP_ROOT = path.resolve(__dirname, '..');
const DIST = path.join(__dirname, 'dist');
const OUT = path.join(__dirname, 'shots');


const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The harness and the debugger both need a port that is actually free; a
// stale Chrome or a TIME_WAIT socket otherwise turns into a silent timeout.
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function pngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const chromePath = findChrome();
if (!chromePath) {
  fail('Chrome not found. Set CHROME_PATH to the Chrome binary.');
}

console.log('Building harness…');
// Run Vite's own binary through Node: `.cmd` shims need a shell on Windows,
// and a shell would re-quote the arguments.
const viteBin = path.join(POPUP_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const build = spawnSync(
  process.execPath,
  [viteBin, 'build', '--config', 'dev/vite.dev.config.js'],
  { cwd: POPUP_ROOT, stdio: 'inherit' }
);
if (build.status !== 0) {
  fail(`harness build failed (exit ${build.status}${build.error ? `: ${build.error.message}` : ''})`);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const PORT = await freePort();
const DEBUG_PORT = await freePort();

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  const filePath = path.join(DIST, pathname === '/' ? 'index.html' : pathname);
  if (!filePath.startsWith(DIST) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    response.writeHead(404);
    response.end('not found');
    return;
  }
  response.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(response);
});
await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'coderesmark-shots-'));
let chromeStderr = '';
const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
);
chrome.stderr.on('data', (chunk) => {
  chromeStderr += chunk.toString();
});

async function readJson(url, tries = 80) {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {
      // Chrome is still starting.
    }
    await sleep(250);
  }
  const detail = chromeStderr.trim().split('\n').slice(-4).join(' | ');
  throw new Error(`timed out waiting for ${url}${detail ? ` — chrome: ${detail}` : ''}`);
}

let socket = null;
let failures = 0;

try {
  const version = await readJson(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
  socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let nextId = 0;
  const pending = new Map();
  const consoleErrors = new Map();

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      const list = consoleErrors.get(message.sessionId) ?? [];
      list.push(message.params.args.map((arg) => arg.value ?? arg.description).join(' '));
      consoleErrors.set(message.sessionId, list);
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      const list = consoleErrors.get(message.sessionId) ?? [];
      list.push(`${message.params.entry.text} ${message.params.entry.url ?? ''}`.trim());
      consoleErrors.set(message.sessionId, list);
    }
  };

  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });

  const evaluate = async (sessionId, expression) => {
    const result = await send(
      'Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise: true },
      sessionId
    );
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };

  async function shoot(state, scale) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    try {
      await send('Runtime.enable', {}, sessionId);
      await send('Log.enable', {}, sessionId);
      await send('Page.enable', {}, sessionId);
      await send(
        'Emulation.setDeviceMetricsOverride',
        { width: 400, height: 600, deviceScaleFactor: scale, mobile: false },
        sessionId
      );
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?state=${state}` }, sessionId);

      let ready = null;
      for (let attempt = 0; attempt < 60; attempt += 1) {
        try {
          ready = await evaluate(
            sessionId,
            `(() => ({
              mounted: !!document.querySelector('[data-harness-state]'),
              state: document.querySelector('[data-harness-state]')?.getAttribute('data-harness-state') || null,
              error: document.querySelector('[data-harness-error]')?.textContent?.trim() || null,
              fonts: document.fonts?.status || 'loading',
              bodyWidth: document.body ? document.body.getBoundingClientRect().width : 0,
            }))()`
          );
        } catch {
          // The new document may not have an execution context yet.
          await sleep(150);
          continue;
        }
        if (ready.error) throw new Error(ready.error);
        if (ready.mounted && ready.fonts === 'loaded' && ready.bodyWidth > 0) break;
        await sleep(150);
      }
      if (!ready?.mounted) throw new Error('state did not mount');
      if (ready.state !== state) throw new Error(`mounted ${ready.state} instead of ${state}`);
      if (ready.fonts !== 'loaded') throw new Error(`fonts not loaded (${ready.fonts})`);
      if (Math.round(ready.bodyWidth) !== 400) throw new Error(`body is ${ready.bodyWidth}px wide, expected 400`);

      const errors = consoleErrors.get(sessionId) ?? [];
      if (errors.length) throw new Error(`console errors: ${errors.join(' | ')}`);

      const shot = await send(
        'Page.captureScreenshot',
        { format: 'png', captureBeyondViewport: false },
        sessionId
      );
      const buffer = Buffer.from(shot.data, 'base64');
      const suffix = scale === 1 ? '' : '@2x';
      const file = path.join(OUT, `${state}${suffix}.png`);
      fs.writeFileSync(file, buffer);

      const size = pngSize(buffer);
      const expected = { width: 400 * scale, height: 600 * scale };
      if (size.width !== expected.width || size.height !== expected.height) {
        throw new Error(`screenshot is ${size.width}×${size.height}, expected ${expected.width}×${expected.height}`);
      }
      console.log(`  ✓ ${path.relative(POPUP_ROOT, file)} (${size.width}×${size.height})`);
    } finally {
      await send('Target.closeTarget', { targetId });
    }
  }

  for (const state of STATE_NAMES) {
    for (const scale of [1, 2]) {
      try {
        await shoot(state, scale);
      } catch (error) {
        failures += 1;
        console.error(`  ✗ ${state} at ${scale}×: ${error.message}`);
      }
    }
  }

} finally {
  socket?.close();
  chrome.kill();
  server.close();
  // Windows keeps the profile locked for a moment after the process dies.
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch {
    // A leftover temp directory is harmless.
  }
}

if (failures > 0) {
  fail(`${failures} screenshot(s) failed`);
}
console.log(`\n✓ ${STATE_NAMES.length} states shot at 400×600 and 2× in ${path.relative(POPUP_ROOT, OUT)}`);
