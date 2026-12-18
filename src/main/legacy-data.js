'use strict';
// One time, on the first start after the rename (1.1.0): RT Calculator was called Recon Calculator, and Electron keeps a
// program's files in a folder named after it, so the new name has a new, empty folder. This copies the three files the
// old one kept (settings, history and where the window was) into the new folder, once, from the old folder beside it.
//
// Small and safe on purpose: it works on this computer only (no network), copies only those three names, only ordinary
// files up to a size limit, never over a file that is already there, and never changes or removes anything in the old
// folder, so the old app still works if it is kept. A failure is ignored and the app starts fresh, as it would have.
const fs = require('node:fs');
const path = require('node:path');

const OLD_NAME = 'Recon Calculator';
const FILES = ['settings.json', 'history.json', 'window.json'];
const MARKER = 'copied-from-recon-calculator.txt';     // says it has been done (or was not needed), so it is never tried again
const MAX_BYTES = 2 * 1024 * 1024;

/** Where the old folder is, or null. Next to the new folder, but only when the new one is at its usual place (a test or
 *  someone running with --user-data-dir has chosen where its files go, and the old ones are not theirs to take). */
function oldFolder({ appData, userData, name, packaged, env }) {
  if (!packaged && env.RTCALC_OLD_DATA) return env.RTCALC_OLD_DATA;       // the tests' own folder
  return path.resolve(userData) === path.resolve(appData, name) ? path.join(appData, OLD_NAME) : null;
}

/** Copy what can be copied. Returns the names copied (empty when nothing was, or when it was done before). */
function copyOnce({ from, to }) {
  const copied = [];
  try {
    if (!from || path.resolve(from) === path.resolve(to)) return copied;
    if (fs.existsSync(path.join(to, MARKER))) return copied;
    fs.mkdirSync(to, { recursive: true });
    const present = FILES.some((name) => fs.existsSync(path.join(to, name)));       // already used: not a first start
    if (!present && fs.existsSync(from)) {
      for (const name of FILES) {
        const source = path.join(from, name);
        try {
          const info = fs.lstatSync(source);
          if (!info.isFile() || info.size > MAX_BYTES) continue;
          fs.copyFileSync(source, path.join(to, name), fs.constants.COPYFILE_EXCL);
          copied.push(name);
        } catch { /* not there, or not readable: the app starts without it */ }
      }
    }
    fs.writeFileSync(path.join(to, MARKER), copied.length ? `Copied ${copied.join(', ')} from the Recon Calculator folder.\n` : 'Nothing to copy from the Recon Calculator folder.\n');
  } catch { /* the app starts fresh */ }
  return copied;
}

module.exports = { copyOnce, oldFolder, FILES, MARKER, OLD_NAME };
