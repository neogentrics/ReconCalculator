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
const code = [...own('src/main'), ...own('src/renderer')];   // not src/renderer/shared: that is the shared theme, unchanged

test('the app’s own code has no way to the network', () => {
  for (const { file, text } of code) {
    const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const word of ['fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'require(\'node:http', 'require(\'node:https', 'require(\'node:net', 'net.request', 'autoUpdater']) {
      assert.ok(!stripped.includes(word), `${file} uses ${word}`);
    }
    assert.ok(!/(?:src|href)=["']https?:/i.test(stripped), `${file} loads something from the web`);
  }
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
