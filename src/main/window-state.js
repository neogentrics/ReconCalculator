'use strict';
// Where the window was: its size, its place and its monitor, and whether it was maximised. The one rule: it always
// opens where it can be reached. If the monitor it was on is gone, it opens in the middle of the main one.

const SIZE = { width: 820, height: 700 };
const MIN = { width: 340, height: 560 };
const BAR = 30;          // the strip a person drags the window by
const GRIP = 100;        // how much of that strip must be on a screen

const number = (n) => Number.isFinite(n) && Math.abs(n) < 100000;
const rect = (r) => Boolean(r) && number(r.x) && number(r.y) && number(r.width) && number(r.height) && r.width > 0 && r.height > 0;
const overlap = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
  * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const same = (a, b) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

/** The monitor the window belongs to now: the one it was on, else the one it covers most, else the main one. */
function home(saved, displays, primary) {
  const was = saved.display || {};
  const known = displays.find((d) => d.id === was.id) || (rect(was.bounds) && displays.find((d) => same(d.bounds, was.bounds)));
  if (known) return known;
  const most = displays.map((d) => [overlap(saved.bounds, d.bounds), d]).sort((a, b) => b[0] - a[0])[0];
  return most && most[0] > 0 ? most[1] : primary;
}

const reachable = (bounds, displays) => displays.some(({ workArea: area }) => bounds.y >= area.y && bounds.y + BAR <= area.y + area.height
  && Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x) >= GRIP);

/**
 * What to open with, from what was saved and the monitors there are now (as Electron's `screen` lists them).
 * Returns { width, height, x?, y?, maximized }; without x and y the system centres the window.
 */
function place(saved, displays, primary) {
  if (!saved || !rect(saved.bounds)) return { ...SIZE, maximized: false };
  const on = home(saved, displays, primary);
  const area = on.workArea;
  const fit = (wanted, least, most) => Math.round(Math.max(least, Math.min(wanted, most)));
  const width = fit(saved.bounds.width, MIN.width, area.width);
  const height = fit(saved.bounds.height, MIN.height, area.height);
  let { x, y } = saved.bounds;
  // The same monitor, moved to the other side or above: the window moves with it.
  const was = saved.display;
  if (was && was.id === on.id && rect(was.bounds)) { x += on.bounds.x - was.bounds.x; y += on.bounds.y - was.bounds.y; }
  if (!reachable({ x, y, width, height }, displays)) {
    x = area.x + (area.width - width) / 2;
    y = area.y + Math.max(0, (area.height - height) / 2);
  }
  return { x: Math.round(x), y: Math.round(y), width, height, maximized: saved.maximized === true };
}

module.exports = { place, MIN, SIZE };
