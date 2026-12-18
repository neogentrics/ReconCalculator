'use strict';
// The one-time copy from the Recon Calculator folder (src/main/legacy-data.js): what it takes, what it leaves, and when it stops.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { copyOnce, oldFolder, MARKER } = require('../src/main/legacy-data');

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rtcalc-legacy-'));
const write = (dir, name, text) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), text); };

test('settings, history and the window place are copied once, and the old folder is left as it was', () => {
  const root = temp();
  const [from, to] = [path.join(root, 'Recon Calculator'), path.join(root, 'RT Calculator')];
  write(from, 'settings.json', '{"theme":"dark"}');
  write(from, 'history.json', '{"sums":["1+1"]}');
  write(from, 'window.json', '{"maximized":true}');
  write(from, 'settings.json.unreadable', 'x');                 // anything else in the folder stays where it is
  write(from, 'Cache', 'not ours');
  assert.deepEqual(copyOnce({ from, to }).sort(), ['history.json', 'settings.json', 'window.json']);
  assert.equal(fs.readFileSync(path.join(to, 'history.json'), 'utf8'), '{"sums":["1+1"]}');
  assert.deepEqual(fs.readdirSync(to).sort(), ['history.json', 'settings.json', 'window.json', MARKER].sort());
  assert.deepEqual(fs.readdirSync(from).sort(), ['Cache', 'history.json', 'settings.json', 'settings.json.unreadable', 'window.json']);
  // later: the person changes things, and nothing is copied over them, even if the files are deleted
  write(to, 'settings.json', '{"theme":"light"}');
  assert.deepEqual(copyOnce({ from, to }), []);
  fs.rmSync(path.join(to, 'history.json'));
  assert.deepEqual(copyOnce({ from, to }), []);
  assert.equal(fs.readFileSync(path.join(to, 'settings.json'), 'utf8'), '{"theme":"light"}');
});

test('a folder that already has the app’s files, no old folder, and a copy of the folder onto itself, copy nothing', () => {
  const root = temp();
  const from = path.join(root, 'Recon Calculator');
  write(from, 'settings.json', '{"theme":"dark"}');
  const used = path.join(root, 'used');
  write(used, 'history.json', '{"sums":[]}');
  assert.deepEqual(copyOnce({ from, to: used }), []);
  assert.equal(fs.existsSync(path.join(used, 'settings.json')), false);
  assert.deepEqual(copyOnce({ from: path.join(root, 'nothing here'), to: path.join(root, 'fresh') }), []);
  assert.deepEqual(copyOnce({ from, to: from }), []);
  assert.deepEqual(copyOnce({ from: null, to: path.join(root, 'fresh2') }), []);
});

test('only ordinary files of a sensible size are taken, and a failure is not an error', () => {
  const root = temp();
  const [from, to] = [path.join(root, 'old'), path.join(root, 'new')];
  write(from, 'settings.json', 'x'.repeat(3 * 1024 * 1024));    // too big to be ours
  fs.mkdirSync(path.join(from, 'history.json'));                // a folder with that name
  write(from, 'window.json', '{}');
  assert.deepEqual(copyOnce({ from, to }), ['window.json']);
  if (process.platform !== 'win32') {
    const link = path.join(root, 'old2');
    fs.mkdirSync(link);
    fs.symlinkSync('/etc/hostname', path.join(link, 'settings.json'));
    assert.deepEqual(copyOnce({ from: link, to: path.join(root, 'new2') }), []);
  }
  const afile = path.join(root, 'a file, not a folder');       // a place that cannot be made: its parent is a file
  fs.writeFileSync(afile, 'x');
  assert.doesNotThrow(() => copyOnce({ from, to: path.join(afile, 'inside') }));
});

test('the old folder is the one beside the new one, and only when the new one is where it usually is', () => {
  const appData = path.join(os.tmpdir(), 'appdata');
  const base = { appData, name: 'RT Calculator', packaged: true, env: {} };
  assert.equal(oldFolder({ ...base, userData: path.join(appData, 'RT Calculator') }), path.join(appData, 'Recon Calculator'));
  assert.equal(oldFolder({ ...base, userData: path.join(os.tmpdir(), 'chosen with --user-data-dir') }), null);
  const test = { RTCALC_OLD_DATA: '/somewhere/old' };
  assert.equal(oldFolder({ ...base, userData: '/x', packaged: false, env: test }), '/somewhere/old');
  assert.equal(oldFolder({ ...base, userData: '/x', packaged: true, env: test }), null, 'a packaged app ignores the test folder');
});
