'use strict';
// Recon Calculator: the window, and nothing else yet. The rules this file keeps from the first day:
//  - the page is a local file and cannot reach the network (every web request is refused below);
//  - no page script can use Node, and the window cannot open another window or go to another page.
// When currency rates arrive (a later version, off until the person turns them on), the one address they come from is
// allowed here, by name, and nowhere else. docs/design-note.md has the reasons.
const { app, BrowserWindow, ipcMain, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const SHARED = path.join(__dirname, '..', 'renderer', 'shared', 'theme');
const SMOKE = process.argv.includes('--smoke') || Boolean(process.env.RCALC_SMOKE);

/** The list of themes the shared theme ships. The picker is drawn from it; no theme id is written in this app. */
function themeList() {
  return JSON.parse(fs.readFileSync(path.join(SHARED, 'themes.json'), 'utf8'));
}

function open() {
  // Only the app's own files load. Anything else (http, https, ws, a remote font) is cancelled.
  session.defaultSession.webRequest.onBeforeRequest((details, done) => {
    done({ cancel: !/^(file|devtools|chrome-extension):/i.test(details.url) });
  });
  ipcMain.handle('themes', () => themeList());

  const win = new BrowserWindow({
    width: 420,
    height: 680,
    minWidth: 340,
    minHeight: 480,
    title: 'Recon Calculator',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  if (SMOKE) {
    win.webContents.once('did-finish-load', async () => {
      // The page says it drew the picker from the list before the app reports that it started.
      const ok = await win.webContents.executeJavaScript('document.documentElement.dataset.ready === "1"');
      console.log(ok ? 'rcalc: window loaded' : 'rcalc: window loaded but the page did not start');
      app.exit(ok ? 0 : 1);
    });
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(open);
  app.on('window-all-closed', () => app.quit());
}
