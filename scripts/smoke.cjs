'use strict';
// `npm run smoke`: start the app, let it say its page started, and quit. On Linux the copy of Electron in node_modules has
// no set-up sandbox helper, so it is started without the sandbox here. This is for tests only.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const args = [path.join(__dirname, '..'), '--smoke', ...(process.platform === 'linux' ? ['--no-sandbox'] : [])];
const run = spawnSync(require('electron'), args, { stdio: 'inherit', env, timeout: 120000 });
process.exit(run.status ?? 1);
