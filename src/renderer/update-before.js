'use strict';
// The shared update notice (src/renderer/core/update-notice/, copied unchanged from recon-core) is written as a Node module
// and ends with `module.exports = …`. This page has no modules, so the next two scripts give it somewhere to put them
// and take them back: update-before.js makes `module`, the notice runs, update-after.js keeps what it exported and removes
// `module` again (the maths library on this page would take a global `module` for a sign that it is in Node).
window.module = { exports: {} };
