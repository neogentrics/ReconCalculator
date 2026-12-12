'use strict';
// The shared update notice here is exactly what core.lock says (no copied file edited, removed or added to), and it is
// taken in at a tag. Works offline: nothing is fetched.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');

test('the shared update notice is the copy core.lock describes', async () => {
  const { verify } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'core-sync.mjs')));
  assert.deepStrictEqual(verify(ROOT), []);
});

test('it is taken in at a tag, v0.2.0 or later (the first with the update notice)', () => {
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'core.lock'), 'utf8'));
  assert.match(lock.tag, /^v\d+\.\d+\.\d+$/);
  const [major, minor] = lock.tag.slice(1).split('.').map(Number);
  assert.ok(major > 0 || minor >= 2, `core.lock is at ${lock.tag}`);
  assert.deepStrictEqual(Object.keys(lock.pieces), ['update-notice']);
  assert.ok(lock.pieces['update-notice'].files['update-notice.js'], 'the notice is copied');
});
