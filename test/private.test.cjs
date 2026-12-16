'use strict';
// The promise that matters most: nothing you type is sent anywhere. These are cheap checks that fail the day someone
// adds a way out by accident. (The real guard is main.js refusing every web request; this keeps the code honest.)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const own = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })
  .filter((e) => e.isFile() && /\.(js|cjs|mjs|html|css)$/.test(e.name))
  .map((e) => ({ file: `${dir}/${e.name}`, text: fs.readFileSync(path.join(ROOT, dir, e.name), 'utf8') }));
const code = [...own('src/main'), ...own('src/renderer')];   // not src/renderer/shared or core: those are the shared copies, unchanged
// The one file that may reach the network is the update check, and only through Node's https (plain http only for a
// server on this computer, in the tests). Everything else, including this file's other ways out, is as banned as ever.
const CHECK = 'src/main/update-check.js';
const WAYS_OUT = ['fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'require(\'node:http', 'require(\'node:https', 'require(\'node:net', 'net.request', 'autoUpdater'];
const strip = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

test('the app’s own code has no way to the network, except the update check', () => {
  for (const { file, text } of code) {
    const stripped = strip(text);
    const allowed = file === CHECK ? ['require(\'node:http', 'require(\'node:https'] : [];
    for (const word of WAYS_OUT.filter((w) => !allowed.includes(w))) assert.ok(!stripped.includes(word), `${file} uses ${word}`);
    assert.ok(!/(?:src|href)=["']https?:/i.test(stripped), `${file} loads something from the web`);
  }
});

test('the update check asks one address, sends no cookie or login, and does not install anything', () => {
  const text = strip(code.find((c) => c.file === CHECK).text);
  const hosts = [...new Set([...text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1]))].sort();
  assert.deepEqual(hosts, ['api.github.com', 'github.com'], 'api.github.com for the list, github.com for the page the person opens');
  for (const word of ['cookie', 'Authorization', 'token', 'process.env', 'os.', 'app.getVersion', 'writeFile', 'spawn', 'exec(']) assert.ok(!text.includes(word), `update-check.js mentions ${word}`);
  // Only the page opens a download page, and only the person asks it to; nothing else in the app calls openExternal.
  const uses = code.filter((c) => strip(c.text).includes('openExternal')).map((c) => c.file);
  assert.deepEqual(uses, ['src/main/main.js']);
  assert.ok(!/channel|allowPrerelease/.test(code.map((c) => strip(c.text)).join('\n')), 'no autoUpdater channel (recon-core docs/update-notice.md)');
});

test('the window page refuses everything but its own files, in its policy and in the app', () => {
  const html = fs.readFileSync(path.join(ROOT, 'src/renderer/index.html'), 'utf8');
  assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
  assert.ok(!/connect-src/.test(html), 'the page may not connect anywhere');
  const main = fs.readFileSync(path.join(ROOT, 'src/main/main.js'), 'utf8');
  assert.match(main, /onBeforeRequest/);
  assert.match(main, /contextIsolation: true/);
  assert.match(main, /nodeIntegration: false/);
  assert.match(main, /sandbox: true/);
});
